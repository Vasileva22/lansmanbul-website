import crypto from 'crypto';
import { requireDeveloper } from '../../../../lib/developerAuth';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';

// Кабинет: разовая ссылка для загрузки документа фирмы (лицензия, iskân) в закрытое хранилище
const TYPES = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
const MAX_FILES = 40;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const ctx = await requireDeveloper(req, res);
  if (!ctx) return;
  const type = String(req.body?.contentType);
  const ext = Object.hasOwn(TYPES, type) ? TYPES[type] : null;
  if (!ext) return res.status(400).json({ error: 'Bu dosya türü desteklenmiyor' });

  const store = getSupabaseAdmin().storage.from('documents');
  const folder = `firms/${ctx.developer.id}`;
  const { data: files } = await store.list(folder, { limit: MAX_FILES + 1 });
  if ((files || []).length >= MAX_FILES) return res.status(429).json({ error: 'Çok fazla dosya yüklendi. Lütfen bizimle iletişime geçin.' });
  const path = `${folder}/belge-${crypto.randomUUID()}.${ext}`;
  const { data, error } = await store.createSignedUploadUrl(path);
  if (error) return res.status(500).json({ error: 'Yükleme başlatılamadı' });
  return res.status(200).json({ bucket: 'documents', path, token: data.token });
}
