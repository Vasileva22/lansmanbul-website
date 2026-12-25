// ТОЛЬКО ДЛЯ СЕРВЕРА. «Bu proje benim»: застройщик сразу заполняет свой черновик, созданный по справочной карточке.
// Справочная карточка на сайте не меняется, пока администратор не опубликует черновик: тогда он её заменяет.
import { getSupabaseAdmin } from './supabaseAdmin';

const COPY = ['name', 'property_type', 'project_status', 'construction_stage', 'delivery_year', 'delivery_month', 'district', 'neighborhood', 'address', 'floor_count', 'block_count', 'unit_count', 'room_types', 'area_min', 'area_max'];
export const CLAIM_SOURCE = `id, developer_id, listing_status, created_via, latitude, longitude, location_verified, layouts, ${COPY.join(', ')}`;

// Что переносим из справочной карточки: только общеизвестное, без цен, фото и текста из чужих источников
export function draftFrom(p) {
  const row = Object.fromEntries(COPY.map((k) => [k, p[k] ?? null]));
  row.layouts = (Array.isArray(p.layouts) ? p.layouts : [])
    .map((l) => ({ rooms: (String(l?.rooms || '').match(/^\s*(\d\+\d)/) || [])[1] || null, area: Number((String(l?.area ?? '').match(/\d+/) || [])[0]) || null, price: null, status: l?.status === 'tukendi' || l?.status === 'sold' ? 'tukendi' : 'satista' }))
    .filter((l) => l.rooms);
  if (p.location_verified === true) { row.latitude = p.latitude; row.longitude = p.longitude; row.location_verified = true; }
  return row;
}

// draft_property_id — без внешнего ключа: со вторым ключом на properties запросы вида property:properties(...) стали бы неоднозначными
export async function statusOf(supabase, id) {
  const { data } = await supabase.from('properties').select('listing_status').eq('id', id).maybeSingle();
  return data?.listing_status || null;
}

// Запрос, по которому заполнен этот черновик (ждёт публикации)
export async function claimOfDraft(supabase, draftId) {
  const { data } = await supabase.from('project_claims').select('id, property_id, developer_id, property:properties(id, name, developer_id, listing_status)')
    .eq('draft_property_id', draftId).eq('status', 'pending').limit(1);
  return data?.[0] || null;
}

// Черновик опубликован: справочная карточка уходит в архив, старая ссылка поведёт на новую (replacedBy)
export async function finishClaim(supabase, claim) {
  const now = new Date().toISOString();
  const { error } = await supabase.from('properties').update({ listing_status: 'archived', updated_at: now }).eq('id', claim.property_id);
  if (error) return { error: error.message };
  await supabase.from('project_claims').update({ status: 'approved', decided_at: now }).eq('id', claim.id);
  await supabase.from('project_claims').update({ status: 'rejected', admin_note: 'Proje başka bir firmaya bağlandı.', decided_at: now }).eq('property_id', claim.property_id).eq('status', 'pending');
  return { ok: true };
}

export async function replacedBy(propertyId) {
  if (!Number.isInteger(propertyId) || propertyId <= 0) return null;
  const { data } = await getSupabaseAdmin().from('project_claims').select('draft_property_id')
    .eq('property_id', propertyId).eq('status', 'approved').not('draft_property_id', 'is', null).order('decided_at', { ascending: false }).limit(1);
  const next = data?.[0]?.draft_property_id;
  return next && (await statusOf(getSupabaseAdmin(), next)) === 'confirmed' ? next : null;
}
