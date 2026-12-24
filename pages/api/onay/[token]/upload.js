import crypto from 'crypto';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';
import { loadOpenApproval } from '../../../../lib/onayServer';

// Страница /onay: разовая ссылка для загрузки одного файла в папку этого проекта.
// Работает, только пока действует сама ссылка застройщика.
const KINDS = {
  photo: { bucket: 'images', prefix: 'foto', types: { 'image/jpeg': 'jpg', 'image/webp': 'webp' } },
  belge: { bucket: 'documents', prefix: 'belge', types: { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' } },
  permit: { bucket: 'documents', prefix: 'ruhsat', types: { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' } },
};
const MAX_FILES = 60; // на проект, вместе с удалёнными из формы — чтобы по ссылке нельзя было забить хранилище

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const supabase = getSupabaseAdmin();
  const approval = await loadOpenApproval(req, res, supabase);
  if (!approval) return;

  const kind = Object.hasOwn(KINDS, String(req.body?.kind)) ? KINDS[req.body.kind] : null;
  const ext = kind && Object.hasOwn(kind.types, String(req.body?.contentType)) ? kind.types[req.body.contentType] : null;
  if (!ext) return res.status(400).json({ error: 'Bu dosya türü desteklenmiyor' });

  const folder = `projects/${approval.property_id}`;
  const { data: files } = await supabase.storage.from(kind.bucket).list(folder, { limit: MAX_FILES + 1 });
  if ((files || []).length >= MAX_FILES) return res.status(429).json({ error: 'Çok fazla dosya yüklendi. Lütfen bizimle iletişime geçin.' });

  const path = `${folder}/${kind.prefix}-${crypto.randomUUID()}.${ext}`;
  const { data, error } = await supabase.storage.from(kind.bucket).createSignedUploadUrl(path);
  if (error) return res.status(500).json({ error: 'Yükleme başlatılamadı' });
  const publicUrl = kind.bucket === 'images' ? supabase.storage.from('images').getPublicUrl(path).data.publicUrl : null;
  return res.status(200).json({ bucket: kind.bucket, path, token: data.token, publicUrl });
}
