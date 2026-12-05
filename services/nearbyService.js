// «Yakın çevre»: ближайшие места из OpenStreetMap (Overpass) + реальное время пешком/на машине (openrouteservice).
// Правило: показываем только хорошее. Далёкое не показываем вовсе (никаких «далеко» на сайте).
// Результат кэшируется в properties.nearby и пересчитывается, только если точка проекта сдвинулась.

const ORS_BASE = 'https://api.heigit.org/openrouteservice/v2';
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
export const NEARBY_VERSION = 1;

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
    if (!r.ok) throw new Error(`${url.split('/').slice(0, 3).join('/')} ${r.status}`);
    return await r.json();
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

async function overpassPlaces(p) {
  const a = (r) => `(around:${r},${p.lat},${p.lng})`;
  const q = `[out:json][timeout:12];(
nwr${a(2200)}[railway=station][name];
nwr${a(2200)}[public_transport=station][name];
nwr${a(2500)}[amenity=school][name];
nwr${a(2000)}[shop~"^(supermarket|convenience)$"];
nwr${a(7000)}[amenity=hospital][name];
nwr${a(2000)}[leisure=park][name];
);out center tags;`;
  let lastErr;
  for (const url of OVERPASS) {
    try {
      const j = await fetchJson(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 9000);
      return (j.elements || [])
        .map((e) => {
          const lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
          const type = classify(e.tags || {});
          if (!type || !Number.isFinite(lat)) return null;
          // Больница: только настоящие больницы (не поликлиники/частные кабинеты без названия)
          return { type, name: e.tags.name || e.tags['name:tr'] || '', brand: e.tags.brand || '', lat, lng, d: haversine(p, { lat, lng }) };
        })
        .filter(Boolean);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('overpass failed');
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
  const places = await overpassPlaces(point);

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
  };
}

// Нужно ли пересчитать сохранённый результат
export function nearbyIsFresh(nearby, lat, lng) {
  return !!nearby && nearby.v === NEARBY_VERSION && Math.abs(nearby.lat - lat) < 1e-6 && Math.abs(nearby.lng - lng) < 1e-6;
}
