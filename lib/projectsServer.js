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
  return null;
  const { rate, closed } = await foreignCtx();
  const f = foreignInfo(row, rate, closed);
  return toCardShape(row).is_reference ? noPriceClaims(f) : f;
}

// Кто виден на сайте — lib/visibility.js

const CARD_SELECT = '*, property_images(*), developer:developers(name, is_verified, website, profile:developer_profiles(published))';

// ВРЕМЕННО: предпросмотр на выдуманных данных
import { DEMO } from './demoRows';
export async function getCatalogProjects() { return DEMO.map((r) => ({ ...toCardShape(r), foreign: null })); }
export async function getProjectsByIds(ids) { return (await getCatalogProjects()).filter((p) => ids.map(Number).includes(p.id)); }
export async function getProjectRow(id) { return DEMO.find((r) => r.id === Number(id)) || null; }
