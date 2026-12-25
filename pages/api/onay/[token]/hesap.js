import { createClient } from '@supabase/supabase-js';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';
import { siteOrigin } from '../../../../lib/siteOrigin';
import { approvalForAccount } from '../../../../lib/onayServer';

const clean = (v) => String(v || '').replace(/^["']|["']$/g, '').trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Фирма для входа: закреплённая за проектом → с таким же vergi no → новая. fresh — фирма создана сейчас, чужих проектов у неё нет
async function firmFor(supabase, a, email) {
  const { data: p } = await supabase.from('properties').select('developer_id').eq('id', a.property_id).maybeSingle();
  if (p?.developer_id) return { id: p.developer_id };
  if (a.tax_number) {
    const { data } = await supabase.from('developers').select('id').eq('tax_number', a.tax_number).order('id').limit(1);
    if (data?.[0]) return { id: data[0].id };
  }
  const { data: created, error } = await supabase.from('developers').insert({
    name: a.company_name || 'Firma', tax_number: a.tax_number || null, phone: a.approver_phone || null, email,
    account_status: 'pending', registered_via_cabinet: true, kvkk_consent_at: a.decided_at || new Date().toISOString(),
  }).select('id').single();
  if (error) throw new Error(error.message);
  return { id: created.id, fresh: true };
}

// POST { email, password } — завести вход в кабинет после отправки проекта по ссылке.
// Новая фирма входит сразу. Если фирма уже есть в базе (vergi no легко узнать), вход открывается вместе с публикацией проекта
// (lib/approvalPublish.js); после публикации — сразу, если у фирмы ещё нет других входов.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const supabase = getSupabaseAdmin();
  const token = String(req.query.token || '');
  const found = await approvalForAccount(supabase, token);
  if (found.error) { if (found.code === 404) await wait(800); return res.status(found.code).json({ error: found.error }); }
  if (found.hasAccount) return res.status(400).json({ error: 'Bu proje için hesap zaten açıldı. Giriş sayfasını kullanın.' });

  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 200);
  const password = String(req.body?.password || '');
  const fields = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = 'Geçerli bir e-posta girin';
  if (password.length < 8) fields.password = 'En az 8 karakter';
  if (password.length > 72) fields.password = 'En fazla 72 karakter';
  if (Object.keys(fields).length) return res.status(400).json({ error: 'Lütfen işaretli alanları kontrol edin.', fields });

  // Обычная регистрация: Supabase сам пришлёт письмо для подтверждения почты
  const anon = createClient(clean(process.env.NEXT_PUBLIC_SUPABASE_URL), clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY), { auth: { persistSession: false, autoRefreshToken: false } });
  const a = found.approval;
  const { data, error } = await anon.auth.signUp({
    email, password,
    options: { emailRedirectTo: `${siteOrigin(req)}/gelistirici`, data: { signup_type: 'onay', company_name: a.company_name || '', contact_name: a.approver_name || '', phone: a.approver_phone || '' } },
  });
  if (error) {
    if (/registered|exists/i.test(error.message)) return res.status(400).json({ error: 'Bu e-posta ile zaten bir hesap var. Başka bir e-posta deneyin veya bize yazın.', fields: { email: ' ' } });
    if (/rate|limit|429/i.test(error.message)) return res.status(429).json({ error: 'Şu anda e-posta gönderilemiyor. Birkaç dakika sonra tekrar deneyin.' });
    if (/sending|smtp|confirmation/i.test(error.message)) { console.error('[onay hesap] mail', error.message); return res.status(503).json({ error: 'Onay e-postası şu anda gönderilemedi. Lütfen biraz sonra tekrar deneyin.' }); }
    if (/password/i.test(error.message)) return res.status(400).json({ error: 'Bu şifre çok zayıf. Daha uzun bir şifre seçin.', fields: { password: ' ' } });
    console.error('[onay hesap] signUp', error.message);
    return res.status(500).json({ error: 'Hesap açılamadı, lütfen tekrar deneyin.' });
  }
  // Почта уже занята: Supabase отвечает «пустым» пользователем без входов
  if (!data?.user || (Array.isArray(data.user.identities) && data.user.identities.length === 0)) {
    return res.status(400).json({ error: 'Bu e-posta ile zaten bir hesap var. Başka bir e-posta deneyin veya bize yazın.', fields: { email: ' ' } });
  }

  let access = 'pending';
  try {
    const { id: developerId, fresh } = await firmFor(supabase, a, email);
    if (fresh) access = 'active';
    else if (a.status === 'published') {
      const { count } = await supabase.from('developer_members').select('user_id', { count: 'exact', head: true }).eq('developer_id', developerId);
      if (count === 0) access = 'active';
    }
    const { error: e } = await supabase.from('developer_members').insert({
      user_id: data.user.id, developer_id: developerId, role: 'owner', access_status: access, approval_id: a.id,
      contact_name: (a.approver_name || '').slice(0, 120) || null, contact_title: (a.approver_title || '').slice(0, 120) || null, phone: (a.approver_phone || '').slice(0, 30) || null,
    });
    if (e) throw new Error(e.message);
  } catch (err) {
    console.error('[onay hesap] member', err.message);
    await supabase.auth.admin.deleteUser(data.user.id).catch(() => {}); // вход без фирмы не оставляем
    return res.status(500).json({ error: 'Hesap açılamadı, lütfen tekrar deneyin.' });
  }
  return res.status(200).json({ ok: true, email, access, confirm: !data.session });
}
