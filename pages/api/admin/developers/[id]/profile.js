import { isAdminRequest } from '../../../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../../../lib/supabaseAdmin';
import { checkProfile } from '../../../../../lib/firmProfile';
import { verifyProfile, returnProfile, revokeProfile } from '../../../../../lib/firmProfileServer';

// POST { action } — профиль доверия: verify — проверено, включить пометку; return — попросить исправить; revoke — снять пометку
export default async function handler(req, res) {
  if (!isAdminRequest(req)) return res.status(401).json({ error: 'Нужно войти в админку' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const id = Number(req.query.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Неверный id' });
  const supabase = getSupabaseAdmin();
  const b = req.body || {};

  let result;
  if (b.action === 'verify') {
    const { data, errors } = checkProfile(b.profile);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Проверьте номер лицензии и у каждого проекта название, место и год сдачи.' });
    const { data: dev } = await supabase.from('developers').select('account_status').eq('id', id).maybeSingle();
    if (!dev) return res.status(404).json({ error: 'Фирма не найдена' });
    if (dev.account_status !== 'active') return res.status(400).json({ error: 'Сначала проверьте саму фирму: поставьте ниже «Статус кабинета: Проверен» и сохраните.' });
    result = await verifyProfile(supabase, id, data, b.checks || {}, Number(b.project_id) || null);
  } else if (b.action === 'return') {
    const note = String(b.note || '').trim().slice(0, 500);
    if (!note) return res.status(400).json({ error: 'Напишите фирме, что исправить (по-турецки).' });
    result = await returnProfile(supabase, id, note);
  } else if (b.action === 'revoke') {
    result = await revokeProfile(supabase, id);
  } else return res.status(400).json({ error: 'Неизвестное действие' });

  if (result.error) return res.status(400).json({ error: result.error });
  return res.status(200).json(result);
}
