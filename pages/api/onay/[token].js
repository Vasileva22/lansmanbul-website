import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';
import { checkEdits, checkPhotos, checkFirm, checkConsents } from '../../../lib/onayForm';
import { loadOpenApproval } from '../../../lib/onayServer';
import { submitApproval } from '../../../lib/approvalPublish';
import { MAX_PHOTOS } from '../../../lib/cabinetProject';
import { checkProfile, isProfileEmpty } from '../../../lib/firmProfile';

const clean = (v, max = 200) => String(v || '').trim().slice(0, max);

// Фото: только уже собранные для этого проекта или загруженные в его папку
async function cleanPhotos(supabase, propertyId, list) {
  const { data: rows } = await supabase.from('property_images').select('image_url, Construction').eq('property_id', propertyId);
  const existing = new Set((rows || []).flatMap((r) => [...(r.image_url || []), ...(r.Construction || [])]));
  const prefix = supabase.storage.from('images').getPublicUrl(`projects/${propertyId}/foto-`).data.publicUrl;
  const ok = (Array.isArray(list) ? list : []).filter((u) => typeof u === 'string' && (existing.has(u) || (u.startsWith(prefix) && /^[\w-]+\.(jpg|webp)$/.test(u.slice(prefix.length)))));
  return Array.from(new Set(ok)).slice(0, MAX_PHOTOS);
}

// POST — решение застройщика: approve (проверил и отправил администратору), changes (просит нас исправить), reject (не публиковать)
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const supabase = getSupabaseAdmin();
  const approval = await loadOpenApproval(req, res, supabase);
  if (!approval) return;

  const b = req.body || {};
  const decision = b.decision;
  if (!['approve', 'changes', 'reject'].includes(decision)) return res.status(400).json({ error: 'Geçersiz işlem.' });

  const proof = {
    decided_at: new Date().toISOString(),
    ip_address: String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim().slice(0, 64),
    user_agent: String(req.headers['user-agent'] || '').slice(0, 300),
  };
  const save = (update) => supabase.from('project_approvals').update({ ...update, ...proof }).eq('id', approval.id).in('status', ['sent', 'opened']).select('*').maybeSingle();

  if (decision !== 'approve') {
    const fields = { approver_name: clean(b.approver_name, 120), company_name: clean(b.company_name), approver_phone: clean(b.approver_phone, 30) };
    const errors = {};
    if (!fields.approver_name) errors.approver_name = 'Zorunlu alan';
    if (!fields.company_name) errors.company_name = 'Zorunlu alan';
    if (fields.approver_phone.replace(/\D/g, '').length < 10) errors.approver_phone = 'Geçerli bir telefon girin';
    const note = clean(b.correction_note, 2000) || null;
    if (decision === 'changes' && !note) errors.correction_note = 'Neyin düzeltilmesini istediğinizi yazın';
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Lütfen işaretli alanları kontrol edin.', fields: errors });

    const status = decision === 'changes' ? 'needs_changes' : 'rejected';
    const { data: saved, error } = await save({ ...fields, status, correction_note: note });
    if (error) return res.status(500).json({ error: 'Kaydedilemedi, lütfen tekrar deneyin.' });
    if (!saved) return res.status(400).json({ error: 'Bu bağlantı daha önce kullanılmış.' });
    // Застройщик просит не публиковать — сразу убираем карточку с сайта (в архив)
    if (decision === 'reject') {
      await supabase.from('properties').update({ listing_status: 'archived', updated_at: new Date().toISOString() }).eq('id', approval.property_id);
    }
    return res.status(200).json({ ok: true, status });
  }

  // ——— Отправка на проверку администратору (на сайт проект отсюда не попадает) ———
  const { data: edits, errors: editErrors } = checkEdits(b.edits || {});
  const photos = await cleanPhotos(supabase, approval.property_id, b.photos);
  const { data: firm, errors: firmErrors } = checkFirm(b);
  // «О фирме» — необязательный шаг; файлы только из папки этого проекта
  const docOk = (path) => new RegExp(`^projects/${approval.property_id}/belge-[\\w-]+\\.(pdf|jpg|png)$`).test(path);
  const { data: profile, errors: profileErrors } = isProfileEmpty(b.profile) ? { data: null, errors: {} } : checkProfile(b.profile, { docOk });
  const errors = { ...editErrors, ...profileErrors, ...checkPhotos({ photos, consent_media_rights: b.consent_media_rights }), ...firmErrors, ...checkConsents(b) };
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Lütfen işaretli alanları kontrol edin.', fields: errors });

  const permitPath = firm.permit_status === 'var' && typeof b.permit_path === 'string'
    && new RegExp(`^projects/${approval.property_id}/ruhsat-[\\w-]+\\.(pdf|jpg|png)$`).test(b.permit_path) ? b.permit_path : null;

  const { data: saved, error } = await save({
    ...firm,
    status: 'approved',
    permit_path: permitPath,
    consent_authority: true,
    consent_kvkk: true,
    consent_media_rights: photos.length > 0,
    allow_photos: photos.length > 0,
    allow_prices: true, // пустая цена на сайте = «Fiyat için iletişime geçin»
    allow_layouts: true,
    photos,
    edits,
    firm_profile: profile,
  });
  if (error) { console.error('[onay] save', error.message); return res.status(500).json({ error: 'Kaydedilemedi, lütfen tekrar deneyin.' }); }
  if (!saved) return res.status(400).json({ error: 'Bu bağlantı daha önce kullanılmış.' });

  // Одобрение уже сохранено и видно в админке, даже если пометки не записались
  const result = await submitApproval(supabase, saved).catch((e) => ({ error: e.message }));
  if (result.error) console.error('[onay] submit', result.error);
  return res.status(200).json({ ok: true, status: 'approved' });
}
