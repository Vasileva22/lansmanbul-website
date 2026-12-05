// «Yakın çevre»: ближайшие места из OpenStreetMap (через POI openrouteservice) + реальное время пешком/на машине (openrouteservice).
// Правило: показываем только хорошее. Далёкое не показываем вовсе (никаких «далеко» на сайте).
// Результат кэшируется в properties.nearby и пересчитывается, только если точка проекта сдвинулась.

const ORS_ROOT = 'https://api.heigit.org/openrouteservice';
const ORS_BASE = `${ORS_ROOT}/v2`;
const UA = 'LansmanBul/1.0 (+https://www.lansmanbul.com; info@lansmanbul.com)';
export const NEARBY_VERSION = 6;

// Подпись под строкой — только когда она помогает покупателю, без технических хвостов из карты
const CHAINS = /^(bim|a101|şok|migros|carrefoursa|file|macrocenter|metro|happy center|onur market|kim market|bizim toptan|hakmar|tarım kredi)/i;
function cleanName(type, name, brand) {
  let n = String(name || '').replace(/\s+/g, ' ').trim();
  // «Acil Girişi», «Ana Giriş», «B Blok», «Kapı 2» и т.п. — убираем
  n = n.replace(/\s*[-–,(]?\s*(acil (servis|giri[şs]i?)|acil|ana giri[şs]i?|giri[şs]i?|kap[ıi]s?[ıi]?\s*\d*|[a-z]\s*blok)\)?\s*$/i, '').trim();
  if (type === 'market') {
    const b = String(brand || n);
    return CHAINS.test(b.toLocaleLowerCase('tr-TR')) ? b.replace(/\s+(market|marketi|süpermarket)$/i, '').trim() : ''; // сетевой магазин понятен, «Cesur Büfe» — нет
  }
  if (type === 'hospital') return /hastane/i.test(n) ? n : ''; // имя больницы показываем, медцентров — нет
  if (n.length > 40) return '';
  return n;
}
// Категории openpoiservice (OSM): школа, больница, парк, супермаркет, магазин у дома
const POI_CATS = { 156: 'school', 206: 'hospital', 280: 'park', 518: 'market', 451: 'market' };

// Станции метро и Ankaray (M1–M4, A1). «M» рисуем только для них; любая другая ж/д станция —
// нейтрально «до станции» (так нельзя по ошибке назвать пригородный поезд метро).
const METRO_NAMES = [
  'kızılay', 'sıhhiye', 'ulus', 'kültür merkezi', 'akköprü', 'ivedik', 'yenimahalle', 'demetevler', 'hastane', 'macunköy', 'ostim', 'batıkent',
  'necatibey', 'milli kütüphane', 'söğütözü', 'mta', 'odtü', 'bilkent', 'tarım bakanlığı', 'danıştay', 'beytepe', 'ümitköy', 'çayyolu', 'koru',
  'batı merkez', 'mesa', 'botanik', 'istanbul yolu', 'eryaman 1-2', 'eryaman 5', 'devlet mahallesi', '1910 ankaragücü', 'harikalar diyarı', 'fatih', 'gop', 'törekent', 'osb',
  'atatürk kültür merkezi', 'aski', 'dışkapı', 'meteoroloji', 'belediye', 'mecidiye', 'kuyubaşı', 'dutluk', 'şehitler', 'adliye',
  'aşti', 'emek', 'bahçelievler', 'beşevler', 'maltepe', 'demirtepe', 'kolej', 'dikimevi', 'anadolu', 'mehmet akif ersoy',
];
const RAIL_HINT = /(gar[ıi]?\b|yht|tren|başkentray|tcdd|lojistik)/i;
const norm = (x) => String(x || '').toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim();
function stationKind(name) {
  const n = norm(name);
  if (!n || RAIL_HINT.test(n)) return 'rail';
  // Только точное название станции (допускаем приписки «metro», «istasyonu», «ankaray»): «Batıkent Hareket Noktası» — автобус, не метро
  const core = n.replace(/\b(metro|ankaray)\b/g, '').replace(/\b(istasyonu|istasyon)\b/g, '').replace(/[()\-–]+$/g, '').replace(/\s+/g, ' ').trim();
  return METRO_NAMES.includes(core) ? 'metro' : 'rail';
}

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
    if (!r.ok) throw new Error(`${host} ${r.status} ${(await r.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300)}`);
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

const POI_URL = 'https://api.heigit.org/openpoiservice/v0/pois'; // после переезда HeiGIT (старый адрес выключен в сентябре 2026)

async function poiRequest(p, categoryIds, buffer) {
  const key = process.env.ORS_API_KEY;
  if (!key) throw new Error('ORS_API_KEY missing');
  const body = {
    request: 'pois',
    geometry: { geojson: { type: 'Point', coordinates: [p.lng, p.lat] }, buffer },
    filters: { category_ids: categoryIds },
    limit: 500,
  };
  const j = await fetchJson(POI_URL, { method: 'POST', body: JSON.stringify(body), headers: { Authorization: key, 'Content-Type': 'application/json', 'User-Agent': UA } }, 9000);
  return j.features || (Array.isArray(j) ? j.flatMap((x) => x.features || []) : []);
}

function toPlace(p, f, forcedType) {
  const [lng, lat] = f.geometry?.coordinates || [];
  const tags = f.properties?.osm_tags || {};
  let type = forcedType || POI_CATS[Object.keys(f.properties?.category_ids || {})[0]];
  if (type === 'station') type = stationKind(tags.name);
  if (!type || !Number.isFinite(lat)) return null;
  const cid = Number(Object.keys(f.properties?.category_ids || {})[0]);
  return { type, cid, name: tags.name || '', brand: tags.brand || '', lat, lng, d: f.properties?.distance ?? haversine(p, { lat, lng }) };
}

// Школы, рынки, больницы, парки — из POI-сервиса openrouteservice (OSM, радиус 2 км)
async function orsPlaces(p) {
  const ids = Object.keys(POI_CATS).map(Number).filter((id) => POI_CATS[id] !== 'station');
  const feats = await poiRequest(p, ids, 2000);
  // Больница и парк без названия — скорее всего мусор в данных
  return feats.map((f) => toPlace(p, f)).filter((x) => x && (x.name || !['hospital', 'park'].includes(x.type)));
}

// Станции — отдельным запросом: на публичном сервере набор транспортных категорий может отличаться.
// Пробуем по очереди; не вышло — блок строится без плашки метро (это не ошибка для покупателя).
const STATION_CATS = [604, 610, 597];
async function orsStations(p) {
  // Станция может быть отмечена в OSM по-разному — собираем все виды и убираем дубли по названию
  const res = await Promise.allSettled(STATION_CATS.map((id) => poiRequest(p, [id], 2000)));
  if (res.every((x) => x.status === 'rejected')) throw new Error('stations: ' + res.map((x) => String(x.reason?.message || x.reason).slice(0, 60)).join(' | '));
  const seen = new Map();
  for (const x of res) {
    if (x.status !== 'fulfilled') continue;
    const catId = STATION_CATS[res.indexOf(x)];
    for (const f of x.value) {
      const pl = toPlace(p, f, 'station');
      if (!pl || !pl.name) continue;
      // public_transport=station (610) бывает и автовокзалом — берём оттуда только точные станции метро
      if (catId === 610 && pl.type !== 'metro') continue;
      const k = norm(pl.name);
      if (!seen.has(k) || seen.get(k).d > pl.d) seen.set(k, pl);
    }
  }
  return [...seen.values()];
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
  const [po, st] = await Promise.allSettled([orsPlaces(point), orsStations(point)]);
  if (po.status === 'rejected') throw po.reason; // без основных мест блок не строим
  if (st.status === 'rejected') console.error('[nearby]', st.reason?.message || st.reason);
  const places = [...po.value, ...(st.status === 'fulfilled' ? st.value : [])];

  // До 3 ближайших (по прямой) кандидатов на тип — время считаем только для них
  const byType = {};
  for (const pl of places.sort((x, y) => x.d - y.d)) {
    (byType[pl.type] ||= []);
    const cap = pl.type === 'market' ? 5 : 3;
    if (byType[pl.type].length < cap && !byType[pl.type].some((o) => o.name && o.name === pl.name)) byType[pl.type].push(pl);
  }
  const cands = Object.values(byType).flat();
  const walk = await matrix('foot-walking', point, cands);
  cands.forEach((c, i) => (c.walk = walk[i]));

  // Кому не хватило «пешком» — пробуем на машине (больница чаще всего)
  const needDrive = cands.filter((c) => c.type !== 'metro' && c.type !== 'rail' && !(c.walk <= WALK_MAX));
  const drive = await matrix('driving-car', point, [...needDrive, ...LANDMARKS]);
  needDrive.forEach((c, i) => (c.drive = drive[i]));
  const lm = LANDMARKS.map((l, i) => ({ id: l.id, name: l.name, drive: drive[needDrive.length + i], max: l.max }))
    .filter((l) => l.drive != null && l.drive >= 5 && l.drive <= l.max)
    .map(({ id, name, drive: dr }) => ({ id, name, drive: dr }));

  const best = (type, pick) => (byType[type] || []).filter(pick).sort((x, y) => (x.walk ?? x.drive * 10) - (y.walk ?? y.drive * 10))[0];

  // Плашка сверху: метро/Ankaray, иначе Başkentray/поезд — только если дойти пешком
  const station = best('metro', (c) => c.walk != null && c.walk <= METRO_WALK_MAX) || best('rail', (c) => c.walk != null && c.walk <= METRO_WALK_MAX);
  const hero = station ? { type: station.type, name: station.name, walk: station.walk } : null;

  const rows = [];
  for (const type of NEARBY_ORDER) {
    const ok = (x) => (x.walk != null && x.walk <= WALK_MAX) || (x.drive != null && x.drive <= DRIVE_MAX);
    // Рынок: настоящий супермаркет важнее киоска/büfe, если до него тоже недалеко
    // Рынок: настоящий супермаркет важнее киоска; больница: настоящая «hastane» важнее медцентра
    const c = (type === 'market' && best(type, (x) => x.cid === 518 && ok(x))) || (type === 'hospital' && best(type, (x) => /hastane/i.test(x.name) && ok(x))) || best(type, ok);
    if (!c) continue;
    const mode = c.walk != null && c.walk <= WALK_MAX ? 'walk' : 'car';
    rows.push({ type, name: cleanName(type, c.name, c.brand), mode, min: mode === 'walk' ? c.walk : c.drive });
  }

  return {
    v: NEARBY_VERSION,
    lat: point.lat,
    lng: point.lng,
    at: new Date().toISOString(),
    hero,
    rows: rows.slice(0, hero ? 4 : 5),
    landmarks: lm,
  };
}

// Нужно ли пересчитать сохранённый результат
export function nearbyIsFresh(nearby, lat, lng) {
  if (!nearby || nearby.v !== NEARBY_VERSION || Math.abs(nearby.lat - lat) > 1e-6 || Math.abs(nearby.lng - lng) > 1e-6) return false;
  // Неполный результат (не было станций) живёт сутки, потом пробуем снова
  if (nearby.partial && Date.now() - Date.parse(nearby.at) > 24 * 3600 * 1000) return false;
  return true;
}
