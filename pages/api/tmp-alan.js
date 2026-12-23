// Временная ветка, в main не попадает: центры кварталов Анкары из геокодера openrouteservice (данные OpenStreetMap)
const LIST = [
  ['Varlık', 39.95, 32.82, 7], ['Çakırlar', 39.97, 32.70, 14], ['Başpınar', 39.96, 32.90, 14],
  ['Saray', 40.06, 32.92, 10], ['Saray Cumhuriyet', 40.06, 32.92, 10], ['Sancaktepe', 40.0, 32.85, 12], ['Ovacık', 40.03, 32.84, 14], ['Yukarıyurtçu', 39.83, 32.57, 8],
  ['Karapınar', 39.86, 32.82, 9], ['Emek', 39.92, 32.81, 5], ['Erler', 39.90, 32.63, 14], ['Tulumtaş', 39.79, 32.70, 8], ['Atayurt', 39.94, 32.60, 8], ['Etimesgut', 39.94, 32.66, 9], ['Keçiören', 39.98, 32.86, 9], ['Gölbaşı', 39.79, 32.80, 9], ['Akyurt', 40.13, 33.09, 9], ['Polatlı', 39.58, 32.14, 12], ['Çubuk', 40.24, 33.03, 9], ['Pursaklar', 40.04, 32.90, 9],
];
export default async function handler(req, res) {
  if (process.env.VERCEL_ENV === 'production') return res.status(404).end();
  const key = process.env.ORS_API_KEY;
  if (!key) return res.status(500).json({ error: 'no key' });
  const jobs = LIST.flatMap((x) => ['Mahallesi', ''].map((w) => [x, w]));
  const out = [];
  for (let i = 0; i < jobs.length; i += 4) {
    const part = await Promise.all(jobs.slice(i, i + 4).map(async ([[m, la, lo, rad], w]) => {
      const d = w;
      const u = new URL('https://api.heigit.org/pelias/v1/search');
      const q = { api_key: key, text: `${m} ${w}`.trim(), layers: 'venue,neighbourhood,borough,locality,localadmin,street', 'boundary.country': 'TR', 'boundary.circle.lat': la, 'boundary.circle.lon': lo, 'boundary.circle.radius': rad, size: 4 };
      Object.entries(q).forEach(([k, v]) => u.searchParams.set(k, v));
      try {
        const r = await fetch(u);
        if (!r.ok) return `${d}|${m}|HTTP ${r.status}`;
        const j = await r.json();
        return `${d}|${m}|` + (j.features || []).map((f) => [f.properties.layer, f.properties.name, f.properties.county || f.properties.localadmin || '', f.properties.source, f.geometry.coordinates.map((x) => x.toFixed(4)).join(',')].join('/')).join(' ; ');
      } catch (e) { return `${d}|${m}|ERR ${e.message}`; }
    }));
    out.push(...part);
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.status(200).send(out.join('\n'));
}
