import { isAdminRequest } from '../../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';
import { normalizeInput } from '../../../../lib/adminFields';
import { claimOfDraft, finishClaim } from '../../../../lib/claims';
import { isRealUpdate } from '../../../../lib/bump';
import { referenceProblems } from '../../../../lib/referenceCheck';
import { startTop } from '../../../../lib/firmProfileServer';

export default async function handler(req, res) {
  if (!isAdminRequest(req)) {
    return res.status(401).json({ error: 'Нужно войти в админку' });
  }
  if (req.method !== 'PATCH') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const id = Number(req.query.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Неверный id' });
  }

  const { data, errors } = normalizeInput(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Проверьте поля', fields: errors });
  }
  if (!Object.keys(data).length) {
    return res.status(400).json({ error: 'Нечего сохранять' });
  }

  // Этап стройки поменялся — запоминаем дату для «обновлено N дней назад»
  const supabase = getSupabaseAdmin();
  if ('construction_stage' in data) {
    const { data: current } = await supabase.from('properties').select('construction_stage').eq('id', id).single();
    if (current && current.construction_stage !== data.construction_stage) {
      data.stage_updated_at = new Date().toISOString();
    }
  }
  // Адрес поменялся — старая точка на карте больше не верна, пусть пересчитается
  if ('address' in data) {
    const { data: cur } = await supabase.from('properties').select('address').eq('id', id).single();
    if (cur && (cur.address || '') !== (data.address || '')) { data.latitude = null; data.longitude = null; data.location_verified = false; }
  }
  // Застройщик прислал данные по ссылке: публикуем кнопкой в блоке одобрения, иначе его правки и фото не попали бы на сайт
  if (data.listing_status === 'confirmed') {
    const { data: last } = await supabase.from('project_approvals').select('status, property:properties(listing_status)').eq('property_id', id).order('sent_at', { ascending: false }).limit(1);
    if (last?.[0]?.status === 'approved' && last[0].property?.listing_status !== 'confirmed') {
      return res.status(400).json({ error: 'Застройщик прислал данные. Опубликуйте проект кнопкой «Проверено — опубликовать на сайте» в блоке «Одобрение застройщика».' });
    }
  }
  // Публикация — одно решение: вместе с проектом администратор подтверждает и фирму
  const { data: was } = await supabase.from('properties').select('listing_status, construction_stage, layouts, price_min, price_max, developer:developers(id, account_status)').eq('id', id).single();
  let claim = null;
  let activate = null;
  if (data.listing_status === 'confirmed' && was?.listing_status !== 'confirmed') {
    if (was?.developer?.account_status === 'rejected') return res.status(400).json({ error: 'Фирма отклонена. Сначала поменяйте её статус в разделе «Застройщики».' });
    claim = await claimOfDraft(supabase, id);
    if (claim?.property?.developer_id && claim.property.developer_id !== was?.developer?.id) return res.status(409).json({ error: 'Справочная карточка этого проекта уже привязана к другой фирме.' });
    if (was?.developer?.account_status === 'pending') activate = was.developer.id;
    data.bumped_at = new Date().toISOString();
  } else if (was && isRealUpdate(was, data)) data.bumped_at = new Date().toISOString();
  // Черновик из сборщика → справочник: те же требования, что у кнопки «Сверено → в справочник»
  if (data.listing_status === 'reference') {
    const { data: cur } = await supabase.from('properties').select('name, district, neighborhood, source_url, created_via, listing_status').eq('id', id).single();
    const problems = cur?.created_via === 'import' && cur.listing_status !== 'reference' ? referenceProblems({ ...cur, ...data }) : [];
    if (problems.length) return res.status(400).json({ error: `Для справочной карточки не хватает: ${problems.join(', ')}` });
  }
  data.updated_at = new Date().toISOString();

  const { data: saved, error } = await supabase
    .from('properties')
    .update(data)
    .eq('id', id)
    .select('id, listing_status, developer_id, updated_at')
    .single();

  if (error) {
    const msg = error.code === '23505' ? 'Такой адрес страницы уже занят другим проектом' : error.message;
    return res.status(400).json({ error: msg });
  }

  if (activate) await supabase.from('developers').update({ account_status: 'active' }).eq('id', activate);
  // Черновик заполнен по справочной карточке: новая карточка заменяет её на сайте
  if (claim) {
    const done = await finishClaim(supabase, claim);
    if (done.error) return res.status(500).json({ error: `Проект опубликован, но старая справочная карточка не убрана: ${done.error}` });
  }

  // Профиль фирмы уже проверен — первый опубликованный проект встаёт наверх на 30 дней
  if (data.listing_status === 'confirmed') await startTop(supabase, saved.developer_id, saved.id);

  return res.status(200).json({ ok: true, project: saved });
}
