// Временная ветка, в main не попадает: центры кварталов Анкары из геокодера openrouteservice (данные OpenStreetMap)
const LIST = [
  ['Ovacık', 40.03, 32.84, 14], ['Sancaktepe', 40.0, 32.85, 12], ['Karapınar', 39.86, 32.82, 9], ['Emek Mahallesi', 39.92, 32.81, 5], ['Erler', 39.90, 32.63, 14], ['Yukarıyurtçu', 39.83, 32.57, 9], ['Yeşilova Ovacık', 40.03, 32.84, 14], ['Yenimahalle Cumhuriyet', 39.97, 32.75, 14], ['Saray Cumhuriyet', 40.06, 32.92, 9],
];
export default async function handler(req, res) {
  if (process.env.VERCEL_ENV === 'production') return res.status(404).end();
  const key = process.env.ORS_API_KEY;
  if (!key) return res.status(500).json({ error: 'no key' });
  const jobs = LIST.flatMap((x) => [''].map((w) => [x, w]));
  const out = [];
  for (let i = 0; i < jobs.length; i += 4) {
    const part = await Promise.all(jobs.slice(i, i + 4).map(async ([[m, la, lo, rad], w]) => {
      const d = w;
      const u = new URL('https://api.heigit.org/pelias/v1/search');
      const q = { api_key: key, text: `${m} ${w}`.trim(), layers: 'venue,neighbourhood,borough,locality,localadmin,street', 'boundary.country': 'TR', 'boundary.circle.lat': la, 'boundary.circle.lon': lo, 'boundary.circle.radius': rad, size: 6 };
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
