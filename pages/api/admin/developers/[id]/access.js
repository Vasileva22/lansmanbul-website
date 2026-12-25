import { isAdminRequest } from '../../../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../../../lib/supabaseAdmin';

// POST { user_id, access } — открыть (active) или отклонить (rejected) вход застройщика в кабинет
export default async function handler(req, res) {
  if (!isAdminRequest(req)) return res.status(401).json({ error: 'Нужно войти в админку' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const id = Number(req.query.id);
  const userId = String(req.body?.user_id || '');
  const access = req.body?.access;
  if (!Number.isInteger(id) || id <= 0 || !/^[0-9a-f-]{36}$/.test(userId)) return res.status(400).json({ error: 'Неверные данные' });
  if (!['active', 'rejected', 'pending'].includes(access)) return res.status(400).json({ error: 'Неизвестное действие' });
  const supabase = getSupabaseAdmin();
  if (access === 'active') {
    const { data: dev } = await supabase.from('developers').select('account_status').eq('id', id).maybeSingle();
    if (dev?.account_status === 'rejected') return res.status(400).json({ error: 'Фирма отклонена. Сначала поменяйте «Статус кабинета» и сохраните.' });
  }
  const { data, error } = await supabase.from('developer_members').update({ access_status: access }).eq('developer_id', id).eq('user_id', userId).select('access_status').maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Вход не найден' });
  return res.status(200).json({ ok: true, access: data.access_status });
}
