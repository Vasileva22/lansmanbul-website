import { getSupabaseAdmin } from '../../lib/supabaseAdmin';

// «Fiyat açıklanınca haber ver»: сохраняем e-mail по явному согласию (KVKK). Письма — после настройки домена (Resend).
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const LOCALES = new Set(['tr', 'en', 'ru', 'ar']);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }

  // Ловушка для ботов: скрытое поле должно остаться пустым
  if (body?.website) return res.status(200).json({ ok: true });

  const id = Number(body?.id);
  const email = String(body?.email || '').trim().toLowerCase();
  const locale = LOCALES.has(body?.locale) ? body.locale : 'tr';
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'project' });
  if (!EMAIL.test(email) || email.length > 254) return res.status(400).json({ error: 'email' });
  if (body?.consent !== true) return res.status(400).json({ error: 'consent' });

  const supabase = getSupabaseAdmin();
  const { data: p } = await supabase.from('properties').select('id, listing_status, created_via').eq('id', id).single();
  const visible = p && p.listing_status !== 'archived' && (!p.created_via || p.listing_status === 'confirmed');
  if (!visible) return res.status(404).json({ error: 'project' });

  // Не больше 20 подписок с одного адреса — защита от злоупотреблений
  const { count } = await supabase.from('price_alerts').select('id', { count: 'exact', head: true }).eq('email', email);
  if ((count || 0) >= 20) return res.status(429).json({ error: 'limit' });

  const { error } = await supabase
    .from('price_alerts')
    .upsert({ property_id: id, email, locale, consent_at: new Date().toISOString() }, { onConflict: 'property_id,email' });
  if (error) {
    console.error('[price-alert]', error.message);
    return res.status(500).json({ error: 'save' });
  }
  return res.status(200).json({ ok: true });
}
