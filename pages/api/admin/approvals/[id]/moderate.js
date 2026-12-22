import { isAdminRequest } from '../../../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../../../lib/supabaseAdmin';

// POST { action } — что администратор делает с проектом, который застройщик опубликовал сам:
// hide — убрать с сайта, restore — вернуть, reviewed — фирма и проект проверены, accept_phone — показать новый WhatsApp
export default async function handler(req, res) {
  if (!isAdminRequest(req)) return res.status(401).json({ error: 'Нужно войти в админку' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const supabase = getSupabaseAdmin();
  const { data: a } = await supabase.from('project_approvals').select('id, property_id, status, pending_whatsapp').eq('id', Number(req.query.id)).single();
  if (!a || a.status !== 'published') return res.status(404).json({ error: 'Опубликованное одобрение не найдено' });
  const { data: p } = await supabase.from('properties').select('id, created_via, listing_status, developer_id').eq('id', a.property_id).single();
  if (!p) return res.status(404).json({ error: 'Проект не найден' });

  const now = new Date().toISOString();
  const setProject = (data) => supabase.from('properties').update({ ...data, updated_at: now }).eq('id', p.id);
  const setApproval = (data) => supabase.from('project_approvals').update(data).eq('id', a.id);
  let error = null;

  switch (req.body?.action) {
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
      ({ error } = await setProject({ contact_whatsapp: a.pending_whatsapp }));
      if (!error) ({ error } = await setApproval({ pending_whatsapp: null }));
      break;
    default:
      return res.status(400).json({ error: 'Неизвестное действие' });
  }
  if (error) return res.status(400).json({ error: error.message });
  return res.status(200).json({ ok: true });
}
