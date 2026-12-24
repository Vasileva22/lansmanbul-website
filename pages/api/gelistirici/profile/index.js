import { requireDeveloper } from '../../../../lib/developerAuth';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';
import { checkProfile } from '../../../../lib/firmProfile';
import { saveSubmittedProfile } from '../../../../lib/firmProfileServer';

// Кабинет: профиль доверия фирмы. GET — что прислано и на каком этапе, POST — отправить на проверку.
export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ error: 'Method Not Allowed' });
  const ctx = await requireDeveloper(req, res);
  if (!ctx) return;
  const supabase = getSupabaseAdmin();
  const id = ctx.developer.id;
  const { data: row } = await supabase.from('developer_profiles').select('status, data, published, admin_note, top_used_at').eq('developer_id', id).maybeSingle();

  if (req.method === 'GET') {
    return res.status(200).json({ firm: ctx.developer.name, status: row?.status || null, data: row?.data || null, note: row?.status === 'returned' ? row.admin_note : null, live: Boolean(row?.published), topAvailable: !row?.top_used_at });
  }

  // Файлы — из папки этой фирмы или те, что уже были в профиле (загружены со страницы /onay)
  const known = new Set([row?.data?.license_doc, ...(row?.data?.projects || []).map((p) => p.doc)].filter(Boolean));
  const own = new RegExp(`^firms/${id}/belge-[\\w-]+\\.(pdf|jpg|png)$`);
  const { data, errors } = checkProfile(req.body?.profile, { docOk: (p) => known.has(p) || own.test(p) });
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Lütfen işaretli alanları kontrol edin.', fields: errors });
  const saved = await saveSubmittedProfile(supabase, id, data);
  if (saved.error) { console.error('[firma]', saved.error); return res.status(500).json({ error: 'Kaydedilemedi, lütfen tekrar deneyin.' }); }
  return res.status(200).json({ ok: true, status: 'submitted' });
}
