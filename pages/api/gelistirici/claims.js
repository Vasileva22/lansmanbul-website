import { requireDeveloper } from '../../../lib/developerAuth';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';
import { isPublicRow } from '../../../lib/visibility';
import { CLAIM_SOURCE, draftFrom, statusOf } from '../../../lib/claims';

// Кабинет: «Bu proje benim». Застройщик сразу получает черновик и заполняет его; администратор решает один раз — при публикации.
// Ответ: { ok, draft_id }
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const ctx = await requireDeveloper(req, res);
  if (!ctx) return;

  const id = Number(req.body?.property_id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Geçersiz proje' });

  const supabase = getSupabaseAdmin();
  const { data: p } = await supabase.from('properties').select(CLAIM_SOURCE).eq('id', id).single();
  // Скрытые черновики «не существуют» для посторонних: забрать можно только карточку, которая видна на сайте
  if (!isPublicRow(p) || p.created_via === 'cabinet') return res.status(404).json({ error: 'Proje bulunamadı' });
  if (p.developer_id === ctx.developer.id) return res.status(200).json({ ok: true, draft_id: id });
  if (p.developer_id) return res.status(409).json({ error: 'Bu proje başka bir firmaya bağlı. Hata olduğunu düşünüyorsanız bize yazın.' });

  // Уже начинал заполнять — вернуть тот же черновик
  const mine = () => supabase.from('project_claims').select('id, draft_property_id')
    .eq('property_id', id).eq('developer_id', ctx.developer.id).eq('status', 'pending').maybeSingle();
  const { data: claim } = await mine();
  const oldDraft = claim?.draft_property_id ? await statusOf(supabase, claim.draft_property_id) : null;
  if (oldDraft && oldDraft !== 'archived') return res.status(200).json({ ok: true, draft_id: claim.draft_property_id });

  const { count } = await supabase.from('properties').select('id', { count: 'exact', head: true }).eq('developer_id', ctx.developer.id).eq('listing_status', 'draft');
  if ((count || 0) >= 20) return res.status(429).json({ error: 'Çok fazla taslak var. Önce mevcut taslakları tamamlayın.' });

  const now = new Date().toISOString();
  const { data: row, error } = await supabase.from('properties').insert({
    ...draftFrom(p),
    developer_id: ctx.developer.id, listing_status: 'draft', listing_kind: 'project', is_project: true, city: 'Ankara',
    created_via: 'cabinet', publish_prices: true, created_at: now, updated_at: now,
  }).select('id').single();
  if (error) { console.error('[claims] draft', error.message); return res.status(500).json({ error: 'Proje oluşturulamadı, tekrar deneyin' }); }

  const saved = claim
    ? await supabase.from('project_claims').update({ draft_property_id: row.id }).eq('id', claim.id)
    : await supabase.from('project_claims').insert({ property_id: id, developer_id: ctx.developer.id, user_id: ctx.user.id, draft_property_id: row.id });
  if (saved.error) {
    await supabase.from('properties').update({ listing_status: 'archived' }).eq('id', row.id);
    // нажали дважды: первый запрос уже создал черновик
    const { data: other } = await mine();
    if (other?.draft_property_id) return res.status(200).json({ ok: true, draft_id: other.draft_property_id });
    return res.status(500).json({ error: 'Proje oluşturulamadı, tekrar deneyin' });
  }
  await supabase.from('project_changes').insert({ property_id: row.id, developer_id: ctx.developer.id, user_id: ctx.user.id, changes: { _event: 'created', name: [null, p.name] } });
  return res.status(200).json({ ok: true, draft_id: row.id });
}
