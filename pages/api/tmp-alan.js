// Временная ветка, в main не попадает: центры кварталов Анкары из геокодера openrouteservice (данные OpenStreetMap)
const LIST = [
  ['Gökçek', 39.98, 32.56, 10], ['Törekent', 39.98, 32.57, 8], ['Saraycık', 39.92, 32.575, 6], ['Beytepe', 39.865, 32.74, 9], ['Yaşamkent', 39.86, 32.66, 9],
  ['Tulumtaş', 39.79, 32.72, 12], ['Erler', 39.90, 32.63, 14], ['Atayurt', 39.96, 32.62, 14], ['Derbent', 39.94, 32.95, 14],
  ['General Zeki Doğan', 39.92, 32.92, 12], ['Cumhuriyet', 39.98, 32.68, 16], ['İnönü', 39.96, 32.72, 14], ['Kentkoop', 39.97, 32.72, 12],
  ['Yeni Batı', 39.98, 32.70, 12], ['Varlık', 39.95, 32.80, 9], ['Çakırlar', 39.97, 32.70, 14], ['Başpınar', 39.96, 32.90, 14],
  ['Saray', 40.06, 32.92, 10], ['Saray Cumhuriyet', 40.06, 32.92, 10], ['Sancaktepe', 40.0, 32.85, 12], ['Ovacık', 40.03, 32.84, 14], ['Yukarıyurtçu', 39.83, 32.57, 8], ['Karapınar', 39.86, 32.82, 9],
];
export default async function handler(req, res) {
  if (process.env.VERCEL_ENV === 'production') return res.status(404).end();
  const key = process.env.ORS_API_KEY;
  if (!key) return res.status(500).json({ error: 'no key' });
  const jobs = LIST.flatMap((x) => ['Muhtarlığı', 'Mahallesi', 'İlkokulu', ''].map((w) => [x, w]));
  const out = [];
  for (let i = 0; i < jobs.length; i += 4) {
    const part = await Promise.all(jobs.slice(i, i + 4).map(async ([[m, la, lo, rad], w]) => {
      const d = w;
      const u = new URL('https://api.heigit.org/pelias/v1/search');
      const q = { api_key: key, text: `${m} ${w}`.trim(), layers: 'venue,neighbourhood,borough,locality,localadmin,street', 'boundary.country': 'TR', 'boundary.circle.lat': la, 'boundary.circle.lon': lo, 'boundary.circle.radius': rad, size: 4 };
      Object.entries(q).forEach(([k, v]) => u.searchParams.set(k, v));
      try {
        let r = await fetch(u);
        if (!r.ok) { u.host = 'api.openrouteservice.org'; u.pathname = '/geocode/search'; r = await fetch(u); }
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
