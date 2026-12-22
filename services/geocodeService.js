// Адрес проекта → точка на карте (Yandex Geocoder). Вызывает вебхук базы /api/update-poi при новом адресе.
import { getSupabaseAdmin } from '../lib/supabaseAdmin';
import { ANKARA_DISTRICTS, normSearch } from '../lib/filters';

const VAGUE = new Set([...ANKARA_DISTRICTS, 'Ankara', 'Türkiye', 'Merkez'].map(normSearch));

// «Çankaya, Ankara» — не адрес: геокодер вернёт центр города, и точка на карте будет неправдой
export function isStreetAddress(address, neighborhood = '') {
  const area = normSearch(neighborhood).replace(/\s+(mahallesi|mah\.?)$/, '');
  return String(address || '').split(/[,/]/).map((x) => normSearch(x).replace(/\s+(mahallesi|mah\.?)$/, ''))
    .some((x) => x && !VAGUE.has(x) && x !== area);
}

async function geocode(address) {
  const key = String(process.env.YANDEX_GEOCODER_KEY || '').trim().replace(/["']/g, '');
  if (!key) throw new Error('YANDEX_GEOCODER_KEY missing');
  const res = await fetch(`https://geocode-maps.yandex.ru/1.x/?apikey=${encodeURIComponent(key)}&geocode=${encodeURIComponent(address)}&format=json&results=1`);
  if (!res.ok) throw new Error(`geocoder ${res.status}`);
  const obj = (await res.json())?.response?.GeoObjectCollection?.featureMember?.[0]?.GeoObject;
  // precision «other» — нашёлся только район или город
  if (!obj?.Point?.pos || obj.metaDataProperty?.GeocoderMetaData?.precision === 'other') return null;
  const [lng, lat] = obj.Point.pos.split(' ').map(Number);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

// Возвращает 'kept' (точка уже есть), 'no_address', 'not_found' или 'located'
export async function locateProperty(id) {
  const supabase = getSupabaseAdmin();
  const { data: p, error } = await supabase.from('properties').select('id, city, district, neighborhood, address, latitude, longitude').eq('id', id).single();
  if (error || !p) throw new Error('property not found');
  // Точка, которую поставил застройщик или администратор, важнее геокодера
  if (Number.isFinite(p.latitude) && Number.isFinite(p.longitude)) return 'kept';
  if (!isStreetAddress(p.address, p.neighborhood)) return 'no_address';
  const point = await geocode([p.city || 'Ankara', p.district, p.address].filter(Boolean).join(', '));
  if (!point) return 'not_found';
  const { error: upErr } = await supabase.from('properties').update({ latitude: point.lat, longitude: point.lng }).eq('id', id);
  if (upErr) throw new Error(upErr.message);
  return 'located';
}
