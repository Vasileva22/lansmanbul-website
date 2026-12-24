// Поля «О фирме»: одинаковые на странице /onay и в кабинете застройщика
import { useRef, useState } from 'react';
import { C, inputStyle, Field } from '../cabinet/CabinetLayout';
import { ghostBtn } from '../cabinet/ui';
import { getBrowserSupabase } from '../../lib/supabaseBrowser';
import { MAX_DONE, TOP_DAYS, emptyDone } from '../../lib/firmProfile';

const inp = { ...inputStyle, fontSize: 16 }; // 16 px — iPhone не увеличивает страницу при вводе
const card = { background: '#fff', border: `1px solid ${C.line}`, borderRadius: 16, padding: 18, display: 'grid', gap: 16 };
const digits = (v, n) => String(v).replace(/\D/g, '').slice(0, n);

function DocButton({ value, onPath, requestUpload, label }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function upload(file) {
    if (!file) return;
    setError('');
    if (file.size > 10 * 1024 * 1024) { setError('Dosya 10 MB\'tan büyük olamaz'); return; }
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) { setError('PDF, JPG veya PNG yükleyin'); return; }
    setBusy(true);
    try {
      const up = await requestUpload({ kind: 'belge', contentType: file.type });
      const { error: e } = await getBrowserSupabase().storage.from(up.bucket).uploadToSignedUrl(up.path, up.token, file, { contentType: file.type });
      if (e) throw new Error('Yükleme başarısız, tekrar deneyin');
      onPath(up.path);
    } catch (e) { setError(e.message); } finally { setBusy(false); if (ref.current) ref.current.value = ''; }
  }
  return (
    <div>
      <button type="button" disabled={busy} onClick={() => ref.current?.click()} style={{ ...ghostBtn, width: '100%', fontSize: 14, padding: '10px 12px', color: value ? C.green : C.dark }}>
        {busy ? 'Yükleniyor…' : value ? `✓ ${label} eklendi · Değiştir` : `+ ${label} ekle`}
      </button>
      <input ref={ref} type="file" accept="application/pdf,image/jpeg,image/png" hidden onChange={(e) => upload(e.target.files?.[0])} />
      {error && <div className="lb-err" style={{ fontSize: 13, color: C.danger, marginTop: 4 }}>{error}</div>}
    </div>
  );
}

// Что получает фирма. offer = false — 30 дней уже использованы
export function ProfileOffer({ offer = true }) {
  return (
    <div style={{ background: C.dark, color: '#fff', borderRadius: 16, padding: 18 }}>
      <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.35 }}>{offer ? <>Firmanızı tanıtın, projeniz <span style={{ color: '#e7d3a7' }}>{TOP_DAYS} gün üst sıralarda</span> yer alsın</> : 'Firma bilgilerinizi güncel tutun'}</div>
      <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.5, color: '#cfe6dd' }}>Bilgileri kontrol ettikten sonra kartınızda <b style={{ color: '#fff' }}>✓ Belgeleri kontrol edildi</b> yazar ve alıcılar teslim ettiğiniz projeleri görür. Ücretsizdir.</p>
    </div>
  );
}

export default function ProfileFields({ profile, onChange, errors = {}, requestUpload, offer = true }) {
  const set = (k, v) => onChange({ ...profile, [k]: v });
  const setDone = (i, k, v) => set('projects', profile.projects.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <>
      <ProfileOffer offer={offer} />
      <div style={card}>
        <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Müteahhitlik yetki belgesi</h2>
        <Field label="Yetki belgesi numarası" error={errors.fp_license_no} hint="Belgenizin üzerinde yazar. Alıcılar bu numarayı görür.">
          <input inputMode="numeric" value={profile.license_no} onChange={(e) => set('license_no', e.target.value)} style={{ ...inp, borderColor: errors.fp_license_no ? C.danger : '#cbd5e1' }} />
        </Field>
        <DocButton label="Yetki belgesi" value={profile.license_doc} onPath={(p) => set('license_doc', p)} requestUpload={requestUpload} />
        <Field label="Firmanın kuruluş yılı (isteğe bağlı)" error={errors.fp_founded_year}>
          <input inputMode="numeric" value={profile.founded_year} onChange={(e) => set('founded_year', digits(e.target.value, 4))} placeholder="2009" style={{ ...inp, maxWidth: 160 }} />
        </Field>
      </div>
      <div style={card}>
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Teslim ettiğiniz projeler</h2>
          <p style={{ fontSize: 13, color: C.muted, margin: '4px 0 0', lineHeight: 1.45 }}>İskân belgesini eklerseniz projeyi daha hızlı kontrol ederiz. Belgeler sitede yayınlanmaz.</p>
        </div>
        {profile.projects.map((p, i) => (
          <div key={i} style={{ border: `1.5px solid ${errors[`fp_done_${i}`] ? C.danger : C.line}`, borderRadius: 14, padding: 12, display: 'grid', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 44px', gap: 8, alignItems: 'end' }}>
              <Field label="Proje adı"><input aria-label={`${i + 1}. proje adı`} value={p.name} onChange={(e) => setDone(i, 'name', e.target.value)} style={inp} /></Field>
              <button type="button" aria-label={`${i + 1}. projeyi sil`} onClick={() => set('projects', profile.projects.length > 1 ? profile.projects.filter((_, j) => j !== i) : [emptyDone()])} style={{ height: 46, border: `1px solid ${C.line}`, borderRadius: 10, background: '#fff', color: C.danger, fontSize: 18, cursor: 'pointer' }}>×</button>
            </div>
            <Field label="İlçe, mahalle"><input aria-label={`${i + 1}. proje yeri`} value={p.place} onChange={(e) => setDone(i, 'place', e.target.value)} placeholder="Sincan, Yenikent" style={inp} /></Field>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <Field label="Teslim yılı"><input aria-label={`${i + 1}. proje teslim yılı`} inputMode="numeric" value={p.year} onChange={(e) => setDone(i, 'year', digits(e.target.value, 4))} placeholder="2021" style={inp} /></Field>
              <Field label="Daire sayısı"><input aria-label={`${i + 1}. proje daire sayısı`} inputMode="numeric" value={p.units} onChange={(e) => setDone(i, 'units', digits(e.target.value, 5))} placeholder="24" style={inp} /></Field>
            </div>
            <DocButton label="İskân belgesi" value={p.doc} onPath={(v) => setDone(i, 'doc', v)} requestUpload={requestUpload} />
            {errors[`fp_done_${i}`] && <div className="lb-err" style={{ fontSize: 13, color: C.danger }}>{errors[`fp_done_${i}`]}</div>}
          </div>
        ))}
        {profile.projects.length < MAX_DONE && <button type="button" onClick={() => set('projects', [...profile.projects, emptyDone()])} style={{ ...ghostBtn, color: C.green }}>+ Proje ekle</button>}
      </div>
    </>
  );
}

// Из базы → в форму
export const profileToForm = (d) => ({
  license_no: d?.license_no || '', license_doc: d?.license_doc || '', founded_year: d?.founded_year ? String(d.founded_year) : '',
  projects: d?.projects?.length ? d.projects.map((p) => ({ name: p.name || '', place: p.place || '', year: p.year ? String(p.year) : '', units: p.units ? String(p.units) : '', doc: p.doc || '' })) : [emptyDone()],
});
