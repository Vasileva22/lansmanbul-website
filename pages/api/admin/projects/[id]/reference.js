import { isAdminRequest } from '../../../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../../../lib/supabaseAdmin';
import { referenceProblems } from '../../../../../lib/referenceCheck';

// POST {action:'publish'} — черновик из сборщика сверен с первоисточником → справочная карточка на сайте
// POST {action:'unpublish'} — убрать справочную карточку обратно в закрытый черновик
export default async function handler(req, res) {
  if (!isAdminRequest(req)) return res.status(401).json({ error: 'Нужно войти в админку' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const id = Number(req.query.id);
  const action = req.body?.action;
  if (!Number.isInteger(id) || !['publish', 'unpublish'].includes(action)) return res.status(400).json({ error: 'Неверный запрос' });

  const supabase = getSupabaseAdmin();
  const { data: p } = await supabase.from('properties').select('id, name, district, neighborhood, source_url, created_via, listing_status').eq('id', id).single();
  if (!p) return res.status(404).json({ error: 'Проект не найден' });
  if (p.created_via !== 'import') return res.status(400).json({ error: 'Только для проектов из сборщика' });

  let next;
  if (action === 'publish') {
    if (!['draft', 'pending_approval'].includes(p.listing_status)) return res.status(400).json({ error: 'Проект уже не черновик' });
    const problems = referenceProblems(p);
    if (problems.length) return res.status(400).json({ error: `Сначала заполните и сохраните: ${problems.join(', ')}` });
    next = 'reference';
  } else {
    if (p.listing_status !== 'reference') return res.status(400).json({ error: 'Проект не в справочнике' });
    next = 'draft';
  }

  const { error } = await supabase.from('properties').update({ listing_status: next, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return res.status(400).json({ error: error.message });
  return res.status(200).json({ ok: true, listing_status: next });
}
