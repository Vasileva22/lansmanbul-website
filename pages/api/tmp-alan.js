// Временная ветка, в main не попадает: центры кварталов Анкары из геокодера openrouteservice (данные OpenStreetMap)
const LIST = {
  Sincan: ['Törekent', 'Yenikent', 'Gökçek', 'Saraycık', 'Yeniçimşit'],
  Çankaya: ['Beytepe', 'Yaşamkent', 'Alacaatlı', 'Dodurga', 'Yukarı Dikmen', 'Kırkkonaklar'],
  Gölbaşı: ['Kızılcaşar', 'İncek', 'Tulumtaş', 'Oğulbey', 'Taşpınar'],
  Etimesgut: ['Yukarıyurtçu', 'Yapracık', 'Bağlıca', 'Şehitali', 'Erler', 'Atayurt'],
  Mamak: ['Derbent', 'General Zeki Doğan', 'Kusunlar', 'Akşemsettin'],
  Yenimahalle: ['Cumhuriyet', 'Yuva', 'İnönü', 'Kentkoop', 'Yeni Batı', 'Varlık', 'Çakırlar'],
  Altındağ: ['Gültepe', 'Feridun Çelik', 'Aydınlıkevler', 'Başpınar'],
  Akyurt: ['Balıkhisar'],
  Çubuk: ['Esenboğa Merkez', 'Esenboğa'],
  Pursaklar: ['Saray Cumhuriyet', 'Saray'],
  Keçiören: ['Sancaktepe', 'Yayla', 'Ovacık'],
  Polatlı: [], 
};
export default async function handler(req, res) {
  if (process.env.VERCEL_ENV === 'production') return res.status(404).end();
  const key = process.env.ORS_API_KEY;
  if (!key) return res.status(500).json({ error: 'no key' });
  const jobs = Object.entries(LIST).flatMap(([d, ms]) => ms.map((m) => [d, m]));
  const out = [];
  for (let i = 0; i < jobs.length; i += 4) {
    const part = await Promise.all(jobs.slice(i, i + 4).map(async ([d, m]) => {
      const u = new URL('https://api.heigit.org/pelias/v1/search');
      const q = { api_key: key, text: `${m} Mahallesi, ${d}, Ankara`, 'boundary.country': 'TR', 'boundary.circle.lat': 39.95, 'boundary.circle.lon': 32.75, 'boundary.circle.radius': 90, size: 4 };
      Object.entries(q).forEach(([k, v]) => u.searchParams.set(k, v));
      try {
        let r = await fetch(u);
        if (!r.ok) { u.host = 'api.openrouteservice.org'; u.pathname = '/geocode/search'; r = await fetch(u); }
        if (!r.ok) return `${d}|${m}|HTTP ${r.status}`;
        const j = await r.json();
        return `${d}|${m}|` + (j.features || []).map((f) => [f.properties.layer, f.properties.name, f.properties.county || f.properties.localadmin || '', f.properties.source, f.geometry.coordinates.map((x) => x.toFixed(4)).join(','), (f.bbox || []).map((x) => x.toFixed(3)).join(',')].join('/')).join(' ; ');
      } catch (e) { return `${d}|${m}|ERR ${e.message}`; }
    }));
    out.push(...part);
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.status(200).send(out.join('\n'));
}
