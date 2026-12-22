import { useRef, useState } from 'react';
import { C } from './CabinetLayout';
import { getBrowserSupabase } from '../../lib/supabaseBrowser';
import { compressImage } from '../../lib/imageCompress';

// Загрузка фото. requestUpload — откуда взять разовую ссылку в хранилище (кабинет или страница /onay)
export default function PhotoUploader({ requestUpload, urls, max, onUrls, label, hint }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const input = useRef(null);

  async function addFiles(files) {
    setError('');
    const list = Array.from(files || []).slice(0, Math.max(0, max - urls.length));
    if (!list.length) { setError(`En fazla ${max} fotoğraf`); return; }
    const added = [];
    for (let i = 0; i < list.length; i++) {
      setBusy(`Yükleniyor ${i + 1}/${list.length}…`);
      try {
        const blob = await compressImage(list[i]);
        const up = await requestUpload({ kind: label === 'construction' ? 'construction' : 'photo', contentType: 'image/jpeg' });
        const { error: upErr } = await getBrowserSupabase().storage.from(up.bucket).uploadToSignedUrl(up.path, up.token, blob, { contentType: 'image/jpeg' });
        if (upErr) throw new Error('Yükleme başarısız, tekrar deneyin');
        added.push(up.publicUrl);
      } catch (err) {
        setError(err.message);
      }
    }
    setBusy('');
    if (added.length) await onUrls([...urls, ...added]);
    if (input.current) input.current.value = '';
  }

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10, marginBottom: 10 }}>
        {urls.map((u, i) => (
          <div key={u} style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: i === 0 && label !== 'construction' ? `2px solid ${C.green}` : `1px solid ${C.line}`, aspectRatio: '4 / 3', background: '#f1f5f4' }}>
            <img src={u} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            {i === 0 && label !== 'construction' && <span style={{ position: 'absolute', left: 6, top: 6, background: C.green, color: '#fff', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>Kapak</span>}
            <div style={{ position: 'absolute', right: 6, top: 6, display: 'flex', gap: 4 }}>
              {i > 0 && label !== 'construction' && (
                <button type="button" title="Kapak yap" onClick={() => onUrls([u, ...urls.filter((x) => x !== u)])} style={{ border: 'none', borderRadius: 6, background: 'rgba(255,255,255,.92)', fontSize: 11, fontWeight: 700, padding: '3px 6px', cursor: 'pointer', fontFamily: 'inherit' }}>Kapak yap</button>
              )}
              <button type="button" aria-label="Sil" onClick={() => onUrls(urls.filter((x) => x !== u))} style={{ border: 'none', borderRadius: 6, background: 'rgba(255,255,255,.92)', color: C.danger, fontWeight: 800, width: 24, height: 22, cursor: 'pointer' }}>×</button>
            </div>
          </div>
        ))}
        {urls.length < max && (
          <button type="button" disabled={Boolean(busy)} onClick={() => input.current?.click()} style={{ aspectRatio: '4 / 3', borderRadius: 10, border: `2px dashed ${C.line}`, background: '#fafbfa', color: C.green, fontWeight: 700, fontFamily: 'inherit', fontSize: 14, cursor: busy ? 'default' : 'pointer' }}>
            {busy || '+ Fotoğraf ekle'}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple hidden onChange={(e) => addFiles(e.target.files)} />
      <div style={{ fontSize: 12, color: error ? C.danger : C.muted }}>{error || hint}</div>
    </div>
  );
}
