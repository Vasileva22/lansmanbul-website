// «Yakın çevre»: ближайшие места из OpenStreetMap (Overpass) + реальное время пешком/на машине (openrouteservice).
// Правило: показываем только хорошее. Далёкое не показываем вовсе (никаких «далеко» на сайте).
// Результат кэшируется в properties.nearby и пересчитывается, только если точка проекта сдвинулась.

const ORS_ROOT = 'https://api.heigit.org/openrouteservice';
const ORS_BASE = `${ORS_ROOT}/v2`;
const UA = 'LansmanBul/1.0 (+https://www.lansmanbul.com; info@lansmanbul.com)';
const OVERPASS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
export const NEARBY_VERSION = 2;
// Категории openpoiservice (OSM): школа, больница, парк, супермаркет, магазин у дома
const POI_CATS = { 156: 'school', 206: 'hospital', 280: 'park', 518: 'market', 451: 'market' };

// Пороги «хорошего»
const METRO_WALK_MAX = 20; // минут пешком до станции
const WALK_MAX = 15; // остальное — пешком, если не дальше
const DRIVE_MAX = 15; // иначе — на машине, если не дальше
const LANDMARKS = [
  { id: 'kizilay', name: 'Kızılay', lat: 39.9208, lng: 32.8541, max: 35 },
  { id: 'esenboga', name: 'Esenboğa', lat: 40.1281, lng: 32.9951, max: 50 },
];

// Порядок строк = важность для покупателя
export const NEARBY_ORDER = ['school', 'market', 'hospital', 'park'];

function haversine(a, b) {
  const R = 6371000, toR = (x) => (x * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

async function fetchJson(url, opts, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { ...opts, signal: ctrl.signal });
    const host = url.split('/').slice(0, 3).join('/');
    if (!r.ok) throw new Error(`${host} ${r.status}`);
    const text = await r.text();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`${host} not JSON: ${text.replace(/\s+/g, ' ').slice(0, 160)}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

function classify(tags) {
  const st = tags.station || '';
  if (tags.railway === 'station' || tags.public_transport === 'station') {
    if (st === 'subway' || st === 'light_rail' || tags.subway === 'yes' || tags.light_rail === 'yes') return 'metro';
    if (tags.train === 'yes' || st === 'train' || tags.railway === 'station') return 'rail';
  }
  if (tags.amenity === 'school') return 'school';
  if (tags.amenity === 'hospital') return 'hospital';
  if (tags.shop === 'supermarket' || tags.shop === 'convenience') return 'market';
  if (tags.leisure === 'park') return 'park';
  return null;
}

// Станции (метро/Ankaray/Başkentray) — из Overpass: только там видно, метро это или пригородный поезд
async function overpassStations(p) {
  const a = `(around:2200,${p.lat},${p.lng})`;
  const q = `[out:json][timeout:10];(nwr${a}[railway=station][name];nwr${a}[public_transport=station][name];);out center tags;`;
  const errs = [];
  for (const url of OVERPASS) {
    try {
      const j = await fetchJson(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA, Accept: 'application/json' } }, 8000);
      return (j.elements || [])
        .map((e) => {
          const lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
          const type = classify(e.tags || {});
          if ((type !== 'metro' && type !== 'rail') || !Number.isFinite(lat)) return null;
          return { type, name: e.tags.name || '', lat, lng, d: haversine(p, { lat, lng }) };
        })
        .filter(Boolean);
    } catch (e) {
      errs.push(`${url.split('/')[2]}: ${e.cause?.code || e.message || e}`);
    }
  }
  throw new Error('overpass: ' + errs.join(' | '));
}

// Школы, рынки, больницы, парки — из POI-сервиса openrouteservice (радиус до 2 км)
async function orsPlaces(p) {
  const key = process.env.ORS_API_KEY;
  if (!key) throw new Error('ORS_API_KEY missing');
  const body = {
    request: 'pois',
    geometry: { geojson: { type: 'Point', coordinates: [p.lng, p.lat] }, buffer: 2000 },
    filters: { category_ids: Object.keys(POI_CATS).map(Number) },
    limit: 500,
  };
  // Адрес POI после переезда HeiGIT (старый api.openrouteservice.org выключен в сентябре 2026)
  const urls = ['https://api.heigit.org/openpoiservice/v0/pois'];
  let j = null;
  const errs = [];
  for (const url of urls) {
    try {
      j = await fetchJson(url, { method: 'POST', body: JSON.stringify(body), headers: { Authorization: key, 'Content-Type': 'application/json', 'User-Agent': UA } }, 9000);
      break;
    } catch (e) {
      errs.push(e.message || String(e));
    }
  }
  if (!j) throw new Error('pois: ' + errs.join(' | '));
  const feats = j.features || (Array.isArray(j) ? j.flatMap((x) => x.features || []) : []);
  return feats
    .map((f) => {
      const [lng, lat] = f.geometry?.coordinates || [];
      const cid = Object.keys(f.properties?.category_ids || {})[0];
      const type = POI_CATS[cid];
      if (!type || !Number.isFinite(lat)) return null;
      const tags = f.properties?.osm_tags || {};
      return { type, name: tags.name || '', brand: tags.brand || '', lat, lng, d: f.properties?.distance ?? haversine(p, { lat, lng }) };
    })
    // Больница и парк без названия — скорее всего мусор в данных
    .filter((x) => x && (x.name || (x.type !== 'hospital' && x.type !== 'park')));
}

async function matrix(profile, origin, dests) {
  if (!dests.length) return [];
  const key = process.env.ORS_API_KEY;
  if (!key) throw new Error('ORS_API_KEY missing');
  const body = {
    locations: [[origin.lng, origin.lat], ...dests.map((d) => [d.lng, d.lat])],
    sources: [0],
    destinations: dests.map((_, i) => i + 1),
    metrics: ['duration'],
  };
  const j = await fetchJson(`${ORS_BASE}/matrix/${profile}`, { method: 'POST', body: JSON.stringify(body), headers: { Authorization: key, 'Content-Type': 'application/json' } }, 9000);
  return (j.durations?.[0] || []).map((s) => (s == null ? null : Math.max(1, Math.round(s / 60))));
}

// Главная функция: точка → { hero, rows, landmarks }
export async function computeNearby(point) {
  const [st, po] = await Promise.allSettled([overpassStations(point), orsPlaces(point)]);
  if (po.status === 'rejected') throw po.reason; // без основных мест блок не строим
  if (st.status === 'rejected') console.error('[nearby] stations', st.reason?.message || st.reason);
  const places = [...(st.status === 'fulfilled' ? st.value : []), ...po.value];

  // До 3 ближайших (по прямой) кандидатов на тип — время считаем только для них
  const byType = {};
  for (const pl of places.sort((x, y) => x.d - y.d)) {
    (byType[pl.type] ||= []);
    if (byType[pl.type].length < 3 && !byType[pl.type].some((o) => o.name && o.name === pl.name)) byType[pl.type].push(pl);
  }
  const cands = Object.values(byType).flat();
  const walk = await matrix('foot-walking', point, cands);
  cands.forEach((c, i) => (c.walk = walk[i]));

  // Кому не хватило «пешком» — пробуем на машине (больница чаще всего)
  const needDrive = cands.filter((c) => c.type !== 'metro' && c.type !== 'rail' && !(c.walk <= WALK_MAX));
  const drive = await matrix('driving-car', point, [...needDrive, ...LANDMARKS]);
  needDrive.forEach((c, i) => (c.drive = drive[i]));
  const lm = LANDMARKS.map((l, i) => ({ id: l.id, name: l.name, drive: drive[needDrive.length + i], max: l.max }))
    .filter((l) => l.drive != null && l.drive <= l.max)
    .map(({ id, name, drive: dr }) => ({ id, name, drive: dr }));

  const best = (type, pick) => (byType[type] || []).filter(pick).sort((x, y) => (x.walk ?? x.drive * 10) - (y.walk ?? y.drive * 10))[0];

  // Плашка сверху: метро/Ankaray, иначе Başkentray/поезд — только если дойти пешком
  const station = best('metro', (c) => c.walk != null && c.walk <= METRO_WALK_MAX) || best('rail', (c) => c.walk != null && c.walk <= METRO_WALK_MAX);
  const hero = station ? { type: station.type, name: station.name, walk: station.walk } : null;

  const rows = [];
  for (const type of NEARBY_ORDER) {
    const c = best(type, (x) => (x.walk != null && x.walk <= WALK_MAX) || (x.drive != null && x.drive <= DRIVE_MAX));
    if (!c) continue;
    const mode = c.walk != null && c.walk <= WALK_MAX ? 'walk' : 'car';
    rows.push({ type, name: c.name || c.brand || '', mode, min: mode === 'walk' ? c.walk : c.drive });
  }

  return {
    v: NEARBY_VERSION,
    lat: point.lat,
    lng: point.lng,
    at: new Date().toISOString(),
    hero,
    rows: rows.slice(0, hero ? 4 : 5),
    landmarks: lm,
    // Станции не удалось получить — пересчитаем позже
    partial: st.status === 'rejected',
  };
}

// Нужно ли пересчитать сохранённый результат
export function nearbyIsFresh(nearby, lat, lng) {
  if (!nearby || nearby.v !== NEARBY_VERSION || Math.abs(nearby.lat - lat) > 1e-6 || Math.abs(nearby.lng - lng) > 1e-6) return false;
  // Неполный результат (не было станций) живёт сутки, потом пробуем снова
  if (nearby.partial && Date.now() - Date.parse(nearby.at) > 24 * 3600 * 1000) return false;
  return true;
}
