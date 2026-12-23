// ТОЛЬКО ДЛЯ СЕРВЕРА (getServerSideProps и pages/api).
// Читает проекты секретным ключом и сразу вырезает то, что нельзя показывать публично.
// Прямого доступа к таблицам проектов из браузера больше нет.
import { getSupabaseAdmin } from './supabaseAdmin';
import { toCardShape, LAUNCH_CITY } from './projects';
import { getUsdRate, foreignInfo, getClosedMahalles } from './fx';
import { PUBLIC_OR } from './visibility';

// Справочная карточка: цены не подтверждены застройщиком — не делаем выводов «подходит / не подходит»
// по ценам (только про закрытые для иностранцев кварталы, это не зависит от цены)
const noPriceClaims = (f) => (f ? { ...f, citizenship: null, residence: null, residencePriceOk: null, citizenshipNear: false, residenceNear: false, citizenshipRooms: [], residenceRooms: [] } : f);

// Карточка + честная информация для иностранцев
const withForeign = (rate, closed) => (row) => {
  const card = toCardShape(row);
  const f = foreignInfo(row, rate, closed);
  return { ...card, foreign: card.is_reference ? noPriceClaims(f) : f };
};

async function foreignCtx() {
  const [{ rate }, closed] = await Promise.all([getUsdRate(), getClosedMahalles(LAUNCH_CITY).catch(() => null)]);
  return { rate, closed };
}

// Для страницы проекта: та же информация для одной строки
export async function foreignFor(row) {
  const { rate, closed } = await foreignCtx();
  const f = foreignInfo(row, rate, closed);
  return toCardShape(row).is_reference ? noPriceClaims(f) : f;
}

// Кто виден на сайте — lib/visibility.js

const CARD_SELECT = '*, property_images(*), developer:developers(name, is_verified, founded_year, completed_projects_count, website)';

export async function getCatalogProjects() {
  const { data, error } = await getSupabaseAdmin()
    .from('properties')
    .select(CARD_SELECT)
    .neq('listing_status', 'archived')
    .or(PUBLIC_OR)
    .eq('city', LAUNCH_CITY)
    .order('id', { ascending: false });
  if (error) throw new Error(error.message);
  const { rate, closed } = await foreignCtx();
  return [...TEST_ROWS, ...(data || [])]
    .map(withForeign(rate, closed))
    .sort((a, b) => Number(a.is_reference) - Number(b.is_reference));
}

export async function getProjectsByIds(ids) {
  const clean = (ids || []).map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 100);
  if (!clean.length) return [];
  const { data, error } = await getSupabaseAdmin()
    .from('properties')
    .select(CARD_SELECT)
    .in('id', clean)
    .neq('listing_status', 'archived')
    .or(PUBLIC_OR);
  if (error) throw new Error(error.message);
  const { rate, closed } = await foreignCtx();
  return (data || []).map(withForeign(rate, closed));
}

// includeHidden — для администратора: любые статусы, без вырезания
export async function getProjectRow(id, { includeHidden = false } = {}) {
  const test = TEST_ROWS.find((x) => x.id === Number(id));
  if (test) return test;
  let q = getSupabaseAdmin().from('properties').select(CARD_SELECT).eq('id', id);
  if (!includeHidden) q = q.neq('listing_status', 'archived').or(PUBLIC_OR);
  const { data } = await q.single();
  return data || null;
}

// ВРЕМЕННАЯ ВЕТКА: тестовые карточки для показа цены и вида подтверждённого проекта
const base = { city: 'Ankara', listing_kind: 'project', created_via: null, developer: { name: 'TEST FİRMA (örnek)' }, property_images: [], amenities: [], updated_at: new Date().toISOString(), created_at: new Date().toISOString() };
export const TEST_ROWS = process.env.VERCEL_ENV === 'production' ? [] : [
  { ...base, id: 999001, name: 'TEST Bilgi kartı, fiyatlı (örnek)', district: 'Sincan', neighborhood: 'Saraycık', listing_status: 'reference', project_status: 'Devam ediyor', delivery_year: 2027, room_types: ['2+1', '3+1'], layouts: [{ rooms: '2+1', area: 95 }, { rooms: '3+1', area: 130 }], ref_price_min: 1000000, ref_price_date: '2026-12-01', ref_price_source: 'test' },
  { ...base, id: 999002, name: 'TEST Onaylı proje (örnek)', district: 'Yenimahalle', neighborhood: 'Yuva', latitude: 40.0159, longitude: 32.7258, location_verified: true, listing_status: 'confirmed', publish_prices: true, publish_photos: true, has_building_permit: true, project_status: 'Devam ediyor', construction_stage: 'kaba_insaat', stage_updated_at: new Date(Date.now() - 5 * 864e5).toISOString(), delivery_year: 2027, delivery_month: 6, room_types: ['2+1', '3+1', '4+1'], price_min: 1000000, contact_whatsapp: '905000000000', down_payment_percent: 30, installment_months: 24, interest_free: true, layouts: [{ rooms: '2+1', area: 95, price: 1000000 }, { rooms: '3+1', area: 130, price: 1500000 }, { rooms: '4+1', area: 165, price: 2000000, status: 'tukendi' }] },
];

TEST_ROWS.push(...(process.env.VERCEL_ENV === 'production' ? [] : [[3, 'Sincan', 'Saraycık', 2000000], [4, 'Sincan', 'Yenikent', 4000000], [5, 'Yenimahalle', 'Yuva', 7000000], [6, 'Yenimahalle', 'Çakırlar', 12000000], [7, 'Çankaya', 'Beytepe', 25000000]].map(([n, district, neighborhood, price]) => ({ ...TEST_ROWS[1], id: 999000 + n, name: `TEST fiyat ${n} (örnek)`, district, neighborhood, latitude: null, longitude: null, location_verified: false, price_min: price, layouts: [{ rooms: '2+1', area: 95, price }] }))));
