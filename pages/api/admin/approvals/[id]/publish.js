import { isAdminRequest } from '../../../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../../../lib/supabaseAdmin';
import { publishApproval } from '../../../../../lib/approvalPublish';

// POST — администратор проверил одобрение и публикует подтверждённую карточку
export default async function handler(req, res) {
  if (!isAdminRequest(req)) return res.status(401).json({ error: 'Нужно войти в админку' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const supabase = getSupabaseAdmin();
  const { data: approval } = await supabase.from('project_approvals').select('*').eq('id', Number(req.query.id)).single();
  if (!approval) return res.status(404).json({ error: 'Одобрение не найдено' });
  if (approval.status !== 'approved') return res.status(400).json({ error: 'Опубликовать можно только одобренное застройщиком' });

  const result = await publishApproval(supabase, approval, { acceptPhone: req.body?.accept_phone === true });
  if (!result.ok) return res.status(400).json({ error: result.error || 'Не удалось опубликовать' });
  return res.status(200).json({ ok: true });
}
