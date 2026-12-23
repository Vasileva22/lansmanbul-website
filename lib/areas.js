// Где показывать кусочек карты на карточке, если точный адрес не подтверждён.
// Точка — примерный центр квартала (не адрес проекта). Источник: OpenStreetMap (ODbL), GeoNames, Who's On First; собрано 24.12.2026.
// Новый квартал: добавить строку сюда. Нет в списке — карточка покажет карту района.
import { normSearch } from './filters';

const NEIGHBORHOODS = {
  Sincan: { Törekent: [39.9888, 32.56], Yenikent: [39.9874, 32.5265], Saraycık: [39.932, 32.575], Yeniçimşit: [39.9359, 32.5366] },
  Çankaya: {
    Beytepe: [39.8575, 32.739], Yaşamkent: [39.8635, 32.65], Alacaatlı: [39.849, 32.6754], Dodurga: [39.8171, 32.6521],
    'Yukarı Dikmen': [39.856, 32.8467], Kırkkonaklar: [39.8916, 32.8888], Karapınar: [39.869, 32.819], Emek: [39.921, 32.817],
  },
  Gölbaşı: { Kızılcaşar: [39.8237, 32.7317], İncek: [39.8067, 32.6977], Tulumtaş: [39.7743, 32.6835], Oğulbey: [39.6867, 32.8263], Taşpınar: [39.8294, 32.7577] },
  Etimesgut: { Yukarıyurtçu: [39.8145, 32.5725], Yapracık: [39.8641, 32.581], Bağlıca: [39.894, 32.6389], Şehitali: [39.7727, 32.6104], Atayurt: [39.9333, 32.5945] },
  Mamak: { Derbent: [39.9261, 32.9274], 'General Zeki Doğan': [39.9176, 32.911], Kusunlar: [39.887, 32.9711], Akşemsettin: [39.9025, 32.9373] },
  Yenimahalle: { Yuva: [40.0159, 32.7258], İnönü: [39.953, 32.7249], Kentkoop: [39.9647, 32.7298], 'Yeni Batı': [39.9681, 32.7041], Varlık: [39.958, 32.8325], Çakırlar: [39.9895, 32.702] },
  Altındağ: { Gültepe: [39.9485, 32.8868], 'Feridun Çelik': [39.9733, 32.9307], Aydınlıkevler: [39.965, 32.8671], Başpınar: [39.9768, 32.9231] },
  Akyurt: { Balıkhisar: [40.1018, 33.0026] },
  Çubuk: { 'Esenboğa Merkez': [40.134, 32.9853] },
  Pursaklar: { Saray: [40.0711, 32.9225], 'Saray Cumhuriyet': [40.0711, 32.9225] },
  Keçiören: { Yayla: [39.9911, 32.8241], Ovacık: [40.011, 32.833], Sancaktepe: [39.9985, 32.808] },
};

const DISTRICTS = {
  Çankaya: [39.88, 32.82], Keçiören: [39.985, 32.86], Yenimahalle: [39.97, 32.77], Mamak: [39.93, 32.93],
  Etimesgut: [39.945, 32.67], Sincan: [39.965, 32.575], Altındağ: [39.955, 32.885], Pursaklar: [40.035, 32.9],
  Gölbaşı: [39.79, 32.805], Polatlı: [39.58, 32.145], Kahramankazan: [40.205, 32.68], Çubuk: [40.238, 33.03],
  Elmadağ: [39.92, 33.23], Akyurt: [40.13, 33.085], Beypazarı: [40.168, 31.92], Haymana: [39.43, 32.495],
};

const key = (v) => normSearch(v).replace(/\s+(mahallesi|mah\.?)$/, '');
const index = (obj) => new Map(Object.entries(obj).map(([k, v]) => [key(k), v]));
const DISTRICT_INDEX = index(DISTRICTS);
const NEIGHBORHOOD_INDEX = new Map(Object.entries(NEIGHBORHOODS).map(([d, list]) => [key(d), index(list)]));

// { lat, lng, kind }: kind = 'point' (адрес проверен), 'mahalle' (центр квартала), 'ilce' (центр района); null — показать нечего
export function areaOf({ district, neighborhood, latitude, longitude, exact }) {
  const lat = Number(latitude); const lng = Number(longitude);
  if (exact && lat && lng) return { lat, lng, kind: 'point' };
  const n = neighborhood && NEIGHBORHOOD_INDEX.get(key(district))?.get(key(neighborhood));
  if (n) return { lat: n[0], lng: n[1], kind: 'mahalle' };
  const d = DISTRICT_INDEX.get(key(district));
  return d ? { lat: d[0], lng: d[1], kind: 'ilce' } : null;
}
