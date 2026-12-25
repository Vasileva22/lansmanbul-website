import { isAdminRequest } from '../../../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../../../lib/supabaseAdmin';

// POST { action } — решение администратора по одобрению застройщика:
// decline — не публиковать присланное; после публикации: hide — убрать с сайта, restore — вернуть,
// reviewed — фирма и проект проверены (для старых самостоятельных публикаций), accept_phone — показать новые телефон и WhatsApp
export default async function handler(req, res) {
  if (!isAdminRequest(req)) return res.status(401).json({ error: 'Нужно войти в админку' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const supabase = getSupabaseAdmin();
  const { data: a } = await supabase.from('project_approvals').select('id, property_id, status, pending_whatsapp, edits').eq('id', Number(req.query.id)).single();
  const action = req.body?.action;
  if (!a || a.status !== (action === 'decline' ? 'approved' : 'published')) return res.status(404).json({ error: 'Одобрение не найдено или уже обработано' });
  const { data: p } = await supabase.from('properties').select('id, created_via, listing_status, developer_id').eq('id', a.property_id).single();
  if (!p) return res.status(404).json({ error: 'Проект не найден' });

  const now = new Date().toISOString();
  const setProject = (data) => supabase.from('properties').update({ ...data, updated_at: now }).eq('id', p.id);
  const setApproval = (data) => supabase.from('project_approvals').update(data).eq('id', a.id);
  let error = null;

  switch (action) {
    case 'decline':
      // правки застройщика к карточке не применялись, поэтому она остаётся прежней; черновик снова становится черновиком
      ({ error } = await setApproval({ status: 'rejected', reviewed_at: now }));
      if (!error && p.created_via === 'import' && p.listing_status === 'in_review') ({ error } = await setProject({ listing_status: 'draft' }));
      break;
    case 'hide':
      // старые карточки (created_via пустой) в черновике видны на сайте как справочные — их прячет только архив
      ({ error } = await setProject({ listing_status: p.created_via ? 'in_review' : 'archived' }));
      break;
    case 'restore':
      ({ error } = await setProject({ listing_status: 'confirmed' }));
      break;
    case 'reviewed':
      ({ error } = await setApproval({ reviewed_at: now }));
      if (!error && p.developer_id) await supabase.from('developers').update({ account_status: 'active' }).eq('id', p.developer_id).eq('account_status', 'pending');
      break;
    case 'accept_phone':
      if (!a.pending_whatsapp) return res.status(400).json({ error: 'Нового номера нет' });
      ({ error } = await setProject(Object.fromEntries(['contact_phone', 'contact_whatsapp'].filter((k) => a.edits?.[k]).map((k) => [k, a.edits[k]]))));
      if (!error) ({ error } = await setApproval({ pending_whatsapp: null }));
      break;
    default:
      return res.status(400).json({ error: 'Неизвестное действие' });
  }
  if (error) return res.status(400).json({ error: error.message });
  return res.status(200).json({ ok: true });
}
