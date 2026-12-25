// Место в списке: проект поднимается, только если действительно изменились цена, фото или этап стройки,
// и не чаще раза в BUMP_DAYS дней. Правило описано покупателям на /nasil-calisir#siralama — менять вместе.
export const BUMP_DAYS = 7;

const priced = (l) => JSON.stringify((Array.isArray(l) ? l : []).map((x) => [x?.rooms || '', Number(x?.price) || 0, ['tukendi', 'sold'].includes(x?.status)]));

// Есть ли в правке что-то важное для покупателя: before — строка из базы, data — что сохраняем
export function isRealUpdate(before, data, { newPhotos = false } = {}) {
  if (newPhotos) return true;
  if ('construction_stage' in data && (data.construction_stage || null) !== (before.construction_stage || null)) return true;
  if ('layouts' in data && priced(data.layouts) !== priced(before.layouts)) return true;
  return ['price_min', 'price_max'].some((k) => k in data && (Number(data[k]) || 0) !== (Number(before[k]) || 0));
}

export function canBump(bumpedAt, now = new Date()) {
  return !bumpedAt || now.getTime() - new Date(bumpedAt).getTime() >= BUMP_DAYS * 864e5;
}
