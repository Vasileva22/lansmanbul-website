import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import PropertyCard from '../PropertyCard';
import PhotoUploader from '../cabinet/PhotoUploader';
import { C, inputStyle, primaryBtn, Field } from '../cabinet/CabinetLayout';
import { ghostBtn, fmtMoney, Pill, Check, Segmented, SOLD } from '../cabinet/ui';
import { getBrowserSupabase } from '../../lib/supabaseBrowser';
import { toCardShape, formatDelivery } from '../../lib/projects';
import { AMENITIES, AMENITY_GROUPS } from '../../lib/filters';
import { ANKARA_DISTRICTS, PROJECT_STATUSES, PROPERTY_TYPE_OPTIONS, STAGE_OPTIONS, MONTHS_TR, ROOM_TYPES, MAX_PHOTOS, todayTR, normalizeCabinetInput } from '../../lib/cabinetProject';
import ProfileFields from '../firm/ProfileFields';
import { emptyProfile, checkProfile, isProfileEmpty } from '../../lib/firmProfile';
import { ONAY_STEPS as ALL_STEPS, checkEdits, checkPhotos, checkFirm, checkConsents, stepOfField } from '../../lib/onayForm';

const MapPicker = dynamic(() => import('../cabinet/MapPicker'), { ssr: false });

const inp = { ...inputStyle, fontSize: 16 }; // 16 px — iPhone не увеличивает страницу при вводе
const card = { background: '#fff', border: `1px solid ${C.line}`, borderRadius: 16, padding: 18, display: 'grid', gap: 18 };
const two = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 };
const h2 = { fontSize: 16, fontWeight: 800, margin: 0 };
const note = { fontSize: 13, color: C.muted, margin: '4px 0 0', lineHeight: 1.45 };
const onlyDigits = (v) => String(v).replace(/\D/g, '');
const link = { background: 'none', border: 'none', padding: '8px 4px', color: C.muted, textDecoration: 'underline', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14 };

function Err({ children }) {
  return children ? <div className="lb-err" style={{ fontSize: 13, color: C.danger, marginTop: 4 }}>{children}</div> : null;
}

function More({ title, children, open }) {
  return (
    <details open={open} style={{ border: `1px solid ${C.line}`, borderRadius: 12 }}>
      {/* отступы сверху и снизу, стрелка — общие правила details в globals.css */}
      <summary style={{ padding: '2px 14px' }}>{title}</summary>
      <div style={{ display: 'grid', gap: 14, padding: '12px 14px 2px' }}>{children}</div>
    </details>
  );
}

// ——— 1. Проект ———
function StepProject({ project, edits, set, setMany, errors }) {
  const num = (k, label) => (
    <Field label={label} error={errors[k]}><input inputMode="numeric" value={edits[k]} onChange={(e) => set(k, onlyDigits(e.target.value))} style={inp} /></Field>
  );
  return (
    <div style={card}>
      <Field label="Proje adı" error={errors.name}><input value={edits.name} onChange={(e) => set('name', e.target.value)} style={inp} /></Field>
      <Field label="Satış durumu" error={errors.project_status}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {PROJECT_STATUSES.map((s) => <Pill key={s} active={edits.project_status === s} onClick={() => set('project_status', s)}>{s}</Pill>)}
        </div>
      </Field>
      <div style={two}>
        <Field label="Teslim yılı" error={errors.delivery_year}><input inputMode="numeric" value={edits.delivery_year} onChange={(e) => set('delivery_year', onlyDigits(e.target.value).slice(0, 4))} placeholder="2028" style={inp} /></Field>
        <Field label="Teslim ayı">
          <select value={edits.delivery_month} onChange={(e) => set('delivery_month', e.target.value)} style={inp}>
            <option value="">Belirtilmemiş</option>
            {MONTHS_TR.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
          </select>
        </Field>
        <Field label="İlçe" error={errors.district}>
          <select value={edits.district} onChange={(e) => set('district', e.target.value)} style={inp}>
            <option value="">Seçin</option>
            {ANKARA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Mahalle" error={errors.neighborhood}><input value={edits.neighborhood} onChange={(e) => set('neighborhood', e.target.value)} style={inp} /></Field>
      </div>
      <Field label="Açık adres (isteğe bağlı)"><input value={edits.address} onChange={(e) => set('address', e.target.value)} style={inp} /></Field>

      <More title={edits.latitude ? 'Haritadaki yer: işaretlendi ✓' : 'Haritada yerini işaretle (isteğe bağlı)'}>
        <p style={{ ...note, margin: 0 }}>Projenin yerine dokunun. Alıcılar haritada ve yakındaki yerlerde bu noktayı görür.</p>
        <MapOnOpen project={project} edits={edits} setMany={setMany} />
        <Err>{errors.konum}</Err>
      </More>
      <More title="İnşaat aşaması, blok ve daire sayısı" open={Boolean(errors.block_count || errors.floor_count || errors.unit_count)}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {STAGE_OPTIONS.map((s) => <Pill key={s.value} active={edits.construction_stage === s.value} onClick={() => set('construction_stage', edits.construction_stage === s.value ? '' : s.value)}>{s.label}</Pill>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>{num('block_count', 'Blok')}{num('floor_count', 'Kat')}{num('unit_count', 'Daire')}</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {PROPERTY_TYPE_OPTIONS.map((o) => <Pill key={o.value} active={edits.property_type === o.value} onClick={() => set('property_type', o.value)}>{o.label}</Pill>)}
        </div>
      </More>
      <More title={`Projede neler var?${edits.amenities.length ? ` (${edits.amenities.length} seçili)` : ''}`} open={Boolean(project.features)}>
        {AMENITY_GROUPS.map((g) => (
          <div key={g.key}>
            <div style={{ fontSize: 12, fontWeight: 800, color: C.muted, marginBottom: 6 }}>{g.title}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {AMENITIES.filter((a) => a.group === g.key).map((a) => {
                const on = edits.amenities.includes(a.id);
                return <Pill key={a.id} active={on} onClick={() => set('amenities', on ? edits.amenities.filter((x) => x !== a.id) : [...edits.amenities, a.id])}>{on ? '✓ ' : ''}{a.label}</Pill>;
              })}
            </div>
          </div>
        ))}
        <Field label="Diğer özellikler"><input value={edits.features} onChange={(e) => set('features', e.target.value)} placeholder="ör. hobi bahçesi" style={inp} /></Field>
      </More>
      <Field label="Proje açıklaması (isteğe bağlı)">
        <textarea rows={5} value={edits.description} onChange={(e) => set('description', e.target.value)} style={{ ...inp, resize: 'vertical' }} />
      </Field>
    </div>
  );
}

// Карту загружаем, только когда раздел раскрыли (в свёрнутом она посчитала бы размер 0)
function MapOnOpen({ project, edits, setMany }) {
  const box = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const d = box.current?.closest('details');
    if (!d) return undefined;
    const f = () => { if (d.open) setShow(true); };
    f();
    d.addEventListener('toggle', f);
    return () => d.removeEventListener('toggle', f);
  }, []);
  return (
    <div ref={box}>
      {show && <MapPicker lat={edits.latitude ?? project.latitude} lng={edits.longitude ?? project.longitude} district={edits.district} onChange={(latitude, longitude) => setMany({ latitude, longitude })} />}
      {show && !edits.latitude && Number.isFinite(project.latitude) && (
        <button type="button" onClick={() => setMany({ latitude: project.latitude, longitude: project.longitude })} style={{ ...ghostBtn, width: '100%', marginTop: 10, color: C.green }}>✓ Nokta doğru</button>
      )}
    </div>
  );
}

// ——— 2. Квартиры, цены, оплата ———
function StepLayouts({ edits, set, errors }) {
  const upd = (i, k, v) => set('layouts', edits.layouts.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const empty = { rooms: '', area: '', price: '', status: 'satista' };
  return (
    <>
      <div style={card}>
        <div>
          <h2 style={h2}>Daire tipleri</h2>
          <p style={note}>Fiyatı boş bırakırsanız sitede «Fiyat için iletişime geçin» yazar.</p>
        </div>
        {edits.layouts.map((l, i) => {
          const sold = l.status === 'tukendi';
          return (
            <div key={i} style={{ border: `1.5px solid ${errors[`layout_${i}`] ? C.danger : C.line}`, borderRadius: 14, padding: 12, display: 'grid', gap: 10, background: sold ? '#fafbfa' : '#fff' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 44px', gap: 8, alignItems: 'end' }}>
                <Field label="Oda">
                  <select aria-label={`Tip ${i + 1} oda`} value={l.rooms} onChange={(e) => upd(i, 'rooms', e.target.value)} style={inp}>
                    <option value="">Seçin</option>
                    {ROOM_TYPES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Brüt m²"><input aria-label={`Tip ${i + 1} brüt m²`} inputMode="numeric" value={l.area} onChange={(e) => upd(i, 'area', onlyDigits(e.target.value))} style={inp} /></Field>
                <button type="button" aria-label={`Tip ${i + 1} sil`} onClick={() => set('layouts', edits.layouts.length > 1 ? edits.layouts.filter((_, j) => j !== i) : [empty])} style={{ height: 46, border: `1px solid ${C.line}`, borderRadius: 10, background: '#fff', color: C.danger, fontSize: 18, cursor: 'pointer' }}>×</button>
              </div>
              <Field label="Başlangıç fiyatı (TL)"><input aria-label={`Tip ${i + 1} fiyat`} inputMode="numeric" value={l.price} onChange={(e) => upd(i, 'price', fmtMoney(e.target.value))} placeholder="3.250.000" style={inp} /></Field>
              <Segmented label={`Tip ${i + 1} satış durumu`} value={sold ? 'tukendi' : 'satista'} onChange={(v) => upd(i, 'status', v)}
                options={[{ value: 'satista', label: 'Satışta', color: '#085041' }, { value: 'tukendi', label: 'Tükendi', color: SOLD.fg }]} />
              <Err>{errors[`layout_${i}`]}</Err>
            </div>
          );
        })}
        <Err>{errors.layouts}</Err>
        <button type="button" onClick={() => set('layouts', [...edits.layouts, empty])} style={{ ...ghostBtn, color: C.green }}>+ Daire tipi ekle</button>
      </div>
      <div style={card}>
        <h2 style={h2}>Ödeme ve iletişim</h2>
        <Field label="Alıcıların yazacağı WhatsApp numarası" error={errors.contact_whatsapp} hint="Sitedeki WhatsApp butonu doğrudan bu numaraya yazar.">
          <input inputMode="tel" value={edits.contact_whatsapp} onChange={(e) => set('contact_whatsapp', e.target.value)} placeholder="05XX XXX XX XX" style={inp} />
        </Field>
        <div style={two}>
          <Field label="Peşinat (%)" error={errors.down_payment_percent}><input inputMode="numeric" value={edits.down_payment_percent} onChange={(e) => set('down_payment_percent', onlyDigits(e.target.value).slice(0, 3))} placeholder="30" style={inp} /></Field>
          <Field label="Vade (ay)" error={errors.installment_months}><input inputMode="numeric" value={edits.installment_months} onChange={(e) => set('installment_months', onlyDigits(e.target.value).slice(0, 3))} placeholder="24" style={inp} /></Field>
        </div>
        <Check checked={edits.interest_free} onChange={(v) => set('interest_free', v)}>Taksitler vade farksız</Check>
      </div>
    </>
  );
}

// ——— 3. Фото ———
function StepPhotos({ photos, setPhotos, form, setF, errors, requestUpload }) {
  return (
    <div style={card}>
      <div>
        <h2 style={h2}>Sitede görünecek fotoğraflar</h2>
        <p style={note}>{photos.length ? 'İstemediklerinizi × ile kaldırın, yenilerini ekleyin. İlk fotoğraf kapak olur.' : 'Fotoğraflı projeler daha çok ilgi görür. İsterseniz fotoğrafsız da devam edebilirsiniz.'}</p>
      </div>
      <PhotoUploader requestUpload={requestUpload} urls={photos} max={MAX_PHOTOS} label="photo" hint={`En fazla ${MAX_PHOTOS} fotoğraf. Telefonunuzdan doğrudan ekleyebilirsiniz.`} onUrls={setPhotos} />
      <Err>{errors.photos}</Err>
      {photos.length > 0 && (
        <div style={{ background: '#fafbfa', border: `1px solid ${errors.consent_media_rights ? C.danger : C.line}`, borderRadius: 12, padding: 14 }}>
          <Check checked={form.consent_media_rights} onChange={(v) => setF('consent_media_rights', v)}>Bu fotoğrafların kullanım hakkı firmamıza ait; LansmanBul&apos;da yayınlanmasına izin veriyorum.</Check>
          <Err>{errors.consent_media_rights}</Err>
        </div>
      )}
    </div>
  );
}

// ——— 4. Фирма и разрешение ———
function PermitFile({ path, onPath, requestUpload }) {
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
      const up = await requestUpload({ kind: 'permit', contentType: file.type });
      const { error: e } = await getBrowserSupabase().storage.from(up.bucket).uploadToSignedUrl(up.path, up.token, file, { contentType: file.type });
      if (e) throw new Error('Yükleme başarısız, tekrar deneyin');
      onPath(up.path);
    } catch (e) { setError(e.message); } finally { setBusy(false); if (ref.current) ref.current.value = ''; }
  }
  return (
    <div>
      <button type="button" disabled={busy} onClick={() => ref.current?.click()} style={{ ...ghostBtn, width: '100%', fontSize: 14 }}>{busy ? 'Yükleniyor…' : path ? 'Ruhsat yüklendi ✓ Değiştir' : 'Ruhsat belgesini ekle (isteğe bağlı)'}</button>
      <input ref={ref} type="file" accept="application/pdf,image/jpeg,image/png" hidden onChange={(e) => upload(e.target.files?.[0])} />
      <p style={note}>Belge sitede yayınlanmaz. Kontrolden sonra projenize «Ruhsatlı» rozeti ekleriz.</p>
      <Err>{error}</Err>
    </div>
  );
}

function StepFirm({ form, setF, errors, requestUpload }) {
  const f = (k, label, props = {}, hint) => <Field label={label} error={errors[k]} hint={hint}><input value={form[k]} onChange={(e) => setF(k, e.target.value)} style={{ ...inp, borderColor: errors[k] ? C.danger : '#cbd5e1' }} {...props} /></Field>;
  return (
    <>
      <div style={card}>
        <h2 style={h2}>Firma</h2>
        {f('company_name', 'Firma adı', { autoComplete: 'organization' })}
        {f('tax_number', 'Vergi numarası', { inputMode: 'numeric', maxLength: 11, onChange: (e) => setF('tax_number', onlyDigits(e.target.value)) }, 'Şahıs firmasında TC kimlik no. Sitede gösterilmez.')}
      </div>
      <div style={card}>
        <div>
          <h2 style={h2}>Yapı ruhsatı</h2>
          <p style={note}>Bu projenin yapı ruhsatı alındı mı?</p>
        </div>
        <div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Pill active={form.permit_status === 'var'} onClick={() => setF('permit_status', 'var')}>Evet, alındı</Pill>
            <Pill active={form.permit_status === 'yok'} onClick={() => setF('permit_status', 'yok')}>Henüz yok</Pill>
          </div>
          <Err>{errors.permit_status}</Err>
        </div>
        {form.permit_status === 'var' && (
          <>
            <div style={two}>
              {f('permit_number', 'Ruhsat no')}
              {f('permit_date', 'Ruhsat tarihi', { type: 'date', max: todayTR(), style: { ...inp, padding: '11px 8px', borderColor: errors.permit_date ? C.danger : '#cbd5e1' } })}
            </div>
            {f('permit_authority', 'Ruhsatı veren belediye', { placeholder: 'ör. Sincan Belediyesi' })}
            <PermitFile path={form.permit_path} onPath={(p) => setF('permit_path', p)} requestUpload={requestUpload} />
          </>
        )}
        {form.permit_status === 'yok' && <p style={{ ...note, margin: 0 }}>Yine de devam edebilirsiniz. Ruhsat alınca bize yazmanız yeterli.</p>}
      </div>
      <div style={card}>
        <h2 style={h2}>Onaylayan kişi</h2>
        {f('approver_name', 'Adınız soyadınız', { autoComplete: 'name' })}
        {f('approver_title', 'Göreviniz', { placeholder: 'ör. Satış müdürü' })}
        {f('approver_phone', 'Telefonunuz', { inputMode: 'tel', autoComplete: 'tel', placeholder: '05XX XXX XX XX' }, 'Sitede gösterilmez.')}
      </div>
    </>
  );
}

// ——— 5. Последний взгляд и отправка на проверку ———
function StepPublish({ project, edits, photos, form, profile, setF, errors, goTo }) {
  const property = useMemo(() => {
    const { data } = normalizeCabinetInput(edits);
    return toCardShape({ ...project, ...data, listing_kind: project.listing_kind || 'project', listing_status: 'confirmed', city: 'Ankara', developer: project.developer || { name: form.company_name }, property_images: [{ image_url: photos }] }, { preview: true });
  }, [project, edits, photos, form.company_name]);
  const rows = [
    ['Proje', `${edits.district} ${edits.neighborhood} · ${formatDelivery(Number(edits.delivery_year), Number(edits.delivery_month) || null)}`, 'proje'],
    ['Daireler', edits.layouts.filter((l) => l.rooms).map((l) => `${l.rooms} ${l.status === 'tukendi' ? 'tükendi' : l.price ? `${l.price} ₺` : 'fiyatsız'}`).join(', '), 'daireler'],
    ['WhatsApp', edits.contact_whatsapp, 'daireler'],
    ['Fotoğraf', photos.length ? `${photos.length} fotoğraf` : 'Fotoğrafsız', 'foto'],
    ['Firma', `${form.company_name} · VN ${form.tax_number}`, 'firma'],
    ['Yapı ruhsatı', form.permit_status === 'var' ? `${form.permit_number} · ${form.permit_authority}` : 'Henüz yok', 'firma'],
    profile && ['Tecrübe', isProfileEmpty(profile) ? 'Eklenmedi' : `Yetki belgesi ${profile.license_no} · ${profile.projects.filter((p) => p.name.trim()).length} proje`, 'tecrube'],
  ].filter(Boolean);
  return (
    <>
      <div>
        <h2 style={{ ...h2, marginBottom: 10 }}>Sitede böyle görünecek</h2>
        <div inert style={{ maxWidth: 400, margin: '0 auto', pointerEvents: 'none' }}><PropertyCard property={property} layout="grid" /></div>
      </div>
      <div style={{ ...card, gap: 0 }}>
        {rows.map(([k, v, step], i) => (
          <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'baseline', padding: '10px 0', borderTop: i ? `1px solid ${C.line}` : 'none', fontSize: 14 }}>
            <span style={{ color: C.muted, flex: '0 0 92px' }}>{k}</span>
            <span style={{ fontWeight: 600, flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{v}</span>
            <button type="button" aria-label={`${k}: düzelt`} onClick={() => goTo(step)} style={{ ...link, color: C.green, padding: '4px 0', fontWeight: 700 }}>Düzelt</button>
          </div>
        ))}
      </div>
      <div style={{ ...card, gap: 14 }}>
        <p style={{ ...note, margin: 0 }}>Gönderdikten sonra bilgileri kontrol ederiz, ardından projeniz sitede yayınlanır. Durumu aynı bağlantıdan görebilirsiniz.</p>
        <div>
          <Check checked={form.consent_authority} onChange={(v) => setF('consent_authority', v)}>Bu projenin geliştiricisi veya yetkilisiyim; bilgilerin doğru olduğunu onaylıyor ve yayınlanmasına izin veriyorum.</Check>
          <Err>{errors.consent_authority}</Err>
        </div>
        <div>
          <Check checked={form.consent_kvkk} onChange={(v) => setF('consent_kvkk', v)}>
            <a href="/kisisel-verilerin-korunmasi" target="_blank" rel="noopener noreferrer" style={{ color: C.green }}>KVKK aydınlatma metnini</a> okudum; bilgilerimin bu onay sürecinde işlenmesini kabul ediyorum.
          </Check>
          <Err>{errors.consent_kvkk}</Err>
        </div>
      </div>
    </>
  );
}

// ——— «Прошу исправить» / «не публиковать» ———
function OtherAnswer({ kind, form, setF, errors, sending, message, onBack, onSend }) {
  const reject = kind === 'reject';
  const f = (k, label, props) => <Field label={label} error={errors[k]}><input value={form[k]} onChange={(e) => setF(k, e.target.value)} style={inp} {...props} /></Field>;
  return (
    <div style={card}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{reject ? 'Projeniz yayınlanmasın mı?' : 'Neyi düzeltelim?'}</h1>
        <p style={note}>{reject ? 'Projeniz LansmanBul\'dan tamamen kaldırılacak.' : 'Yazın, düzeltip size yeni bir bağlantı gönderelim.'}</p>
      </div>
      {!reject && <Field label="Mesajınız" error={errors.correction_note}><textarea rows={5} value={form.correction_note} onChange={(e) => setF('correction_note', e.target.value)} style={{ ...inp, resize: 'vertical' }} /></Field>}
      {f('approver_name', 'Adınız soyadınız', { autoComplete: 'name' })}
      {f('company_name', 'Firma adı', { autoComplete: 'organization' })}
      {f('approver_phone', 'Telefonunuz', { inputMode: 'tel', autoComplete: 'tel' })}
      <Err>{message}</Err>
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="button" onClick={onBack} style={ghostBtn}>← Geri</button>
        <button type="button" disabled={sending} onClick={onSend} style={{ ...primaryBtn(sending), flex: 1, ...(reject && !sending ? { background: C.danger } : {}) }}>{sending ? 'Gönderiliyor…' : reject ? 'Yayınlanmasın' : 'Gönder'}</button>
      </div>
    </div>
  );
}

export default function OnayWizard({ token, project, draft, initialEdits, initialFirm = {}, initialPhotos, askProfile = true, topAvailable = true, renderDone }) {
  // Профиль фирмы уже проверен или ждёт проверки — второй раз не спрашиваем
  const ONAY_STEPS = useMemo(() => ALL_STEPS.filter((s) => askProfile || s.key !== 'tecrube'), [askProfile]);
  const [profile, setProfile] = useState(emptyProfile);
  const [step, setStep] = useState('proje');
  const [edits, setEdits] = useState(initialEdits);
  const [photos, setPhotos] = useState(initialPhotos);
  const [form, setForm] = useState({
    company_name: initialFirm.company_name || project.developer?.name || '', tax_number: initialFirm.tax_number || '', permit_status: '', permit_number: '', permit_date: '', permit_authority: '', permit_path: '',
    // данные фирмы и человека — из прошлой отправки этой фирмы, если она была
    approver_name: initialFirm.approver_name || '', approver_title: initialFirm.approver_title || '', approver_phone: initialFirm.approver_phone || '', consent_media_rights: false, consent_authority: false, consent_kvkk: false, correction_note: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [other, setOther] = useState(null); // changes | reject
  const [done, setDone] = useState(null);
  const [restored, setRestored] = useState(false);
  const storeKey = `lb-onay-${token}`;

  // Правки проекта сохраняются в этом телефоне: можно закрыть WhatsApp и вернуться.
  // Налоговый номер, разрешение и данные человека не сохраняем.
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(storeKey) || 'null');
      if (s?.edits && Array.isArray(s.edits.layouts)) {
        setEdits((e) => ({ ...e, ...s.edits }));
        if (Array.isArray(s.photos)) setPhotos(s.photos);
        if (Array.isArray(s.profile?.projects)) setProfile(s.profile);
        if (['proje', 'daireler', 'foto', 'firma'].includes(s.step)) setStep(s.step);
      }
    } catch { /* хранилище недоступно — просто начинаем с начала */ }
    setRestored(true);
  }, [storeKey]);
  useEffect(() => {
    if (!restored || done) return;
    try { localStorage.setItem(storeKey, JSON.stringify({ edits, photos, profile, step: ['yayin', 'tecrube'].includes(step) ? 'firma' : step })); } catch { /* нет места */ }
  }, [restored, done, storeKey, edits, photos, profile, step]);

  const clearErr = (keys) => { setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k) && !(keys.includes('layouts') && k.startsWith('layout'))))); setMessage(''); };
  const setMany = (patch) => { setEdits((e) => ({ ...e, ...patch })); clearErr(Object.keys(patch)); };
  const set = (k, v) => setMany({ [k]: v });
  const setF = (k, v) => { setForm((f) => ({ ...f, [k]: v })); clearErr([k]); };
  const requestUpload = (body) => post(`/api/onay/${token}/upload`, body);

  async function post(url, body) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(json.error || 'Bir hata oluştu, tekrar deneyin.'), { fields: json.fields });
    return json;
  }

  const idx = ONAY_STEPS.findIndex((s) => s.key === step);
  function goTo(key) { setStep(key); setErrors({}); setMessage(''); window.scrollTo(0, 0); }
  function showErrors(errs, text = 'Lütfen işaretli alanları kontrol edin.') {
    setErrors(errs);
    setMessage(text);
    setTimeout(() => document.querySelector('.lb-err')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  }
  function errorsOf(key) {
    if (key === 'proje' || key === 'daireler') return Object.fromEntries(Object.entries(checkEdits(edits).errors).filter(([k]) => stepOfField(k) === key));
    if (key === 'foto') return checkPhotos({ photos, consent_media_rights: form.consent_media_rights });
    if (key === 'firma') return checkFirm(form).errors;
    if (key === 'tecrube') return isProfileEmpty(profile) ? {} : checkProfile(profile).errors;
    return checkConsents(form);
  }
  function next() {
    const errs = errorsOf(step);
    if (Object.keys(errs).length) { showErrors(errs); return; }
    goTo(ONAY_STEPS[idx + 1].key);
  }
  async function send(decision) {
    if (decision === 'approve') {
      for (const s of ONAY_STEPS) {
        const errs = errorsOf(s.key);
        if (Object.keys(errs).length) { setStep(s.key); showErrors(errs); return; }
      }
    }
    setSending(true); setMessage(''); setErrors({});
    try {
      const json = await post(`/api/onay/${token}`, { ...form, decision, ...(decision === 'approve' ? { edits, photos, ...(askProfile && !isProfileEmpty(profile) ? { profile } : {}) } : {}) });
      try { localStorage.removeItem(storeKey); } catch { /* не страшно */ }
      setDone(json);
      window.scrollTo(0, 0);
    } catch (err) {
      const f = Object.keys(err.fields || {});
      if (f.length && decision === 'approve') setStep(stepOfField(f[0]));
      if (f.length) showErrors(err.fields, err.message); else setMessage(err.message);
    } finally { setSending(false); }
  }

  if (done) return renderDone(done);
  if (other) return <OtherAnswer kind={other} form={form} setF={setF} errors={errors} sending={sending} message={message} onBack={() => { setOther(null); setErrors({}); setMessage(''); }} onSend={() => send(other)} />;

  const last = step === 'yayin';
  return (
    <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {idx === 0 && (
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 6px' }}>{project.name}</h1>
          <p style={{ color: C.muted, margin: 0, lineHeight: 1.55, fontSize: 15 }}>
            {draft ? 'Projeniz için bir sayfa hazırladık. ' : 'Projeniz sitemizde fiyat ve fotoğraf olmadan bilgi kartı olarak yer alıyor. '}
            Kontrol edin, gerekirse düzeltin ve onaylayın. Kısa bir kontrolden sonra sitede yayınlarız. Ücretsiz, üyelik gerekmez.{draft && <> <b style={{ color: '#0f172a' }}>Siz onaylamadan yayınlanmaz.</b></>}
          </p>
        </div>
      )}
      <div>
        <div style={{ display: 'flex', gap: 5 }} aria-hidden="true">
          {ONAY_STEPS.map((s, i) => <div key={s.key} style={{ flex: 1, height: 5, borderRadius: 3, background: i <= idx ? C.green : '#dfe5e3' }} />)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 8, fontSize: 14 }}>
          <b>{ONAY_STEPS[idx].title}</b><span style={{ color: C.muted }}>Adım {idx + 1} / {ONAY_STEPS.length}</span>
        </div>
      </div>

      {step === 'proje' && <StepProject project={project} edits={edits} set={set} setMany={setMany} errors={errors} />}
      {step === 'daireler' && <StepLayouts edits={edits} set={set} errors={errors} />}
      {step === 'foto' && <StepPhotos photos={photos} setPhotos={(u) => { setPhotos(u); clearErr(['photos']); }} form={form} setF={setF} errors={errors} requestUpload={requestUpload} />}
      {step === 'firma' && <StepFirm form={form} setF={setF} errors={errors} requestUpload={requestUpload} />}
      {step === 'tecrube' && <ProfileFields profile={profile} onChange={(p) => { setProfile(p); clearErr(Object.keys(errors).filter((k) => k.startsWith('fp_'))); }} errors={errors} requestUpload={requestUpload} offer={topAvailable} />}
      {last && <StepPublish project={project} edits={edits} photos={photos} form={form} profile={askProfile ? profile : null} setF={setF} errors={errors} goTo={goTo} />}

      {/* нижняя панель: всегда под пальцем */}
      <div style={{ position: 'sticky', bottom: 0, zIndex: 1100, background: 'rgba(246,247,245,.96)', backdropFilter: 'blur(6px)', padding: '10px 0 12px' }}>
        {message && <div role="alert" style={{ color: C.danger, fontSize: 14, fontWeight: 600, marginBottom: 8 }}>{message}</div>}
        <div style={{ display: 'flex', gap: 10 }}>
          {idx > 0 && <button type="button" onClick={() => goTo(ONAY_STEPS[idx - 1].key)} style={ghostBtn}>← Geri</button>}
          <button type="button" disabled={sending} onClick={last ? () => send('approve') : next} style={{ ...primaryBtn(sending), flex: 1, padding: '14px 18px', fontSize: 16, fontWeight: 800 }}>
            {last ? (sending ? 'Gönderiliyor…' : 'Onayla ve gönder') : step === 'tecrube' ? (isProfileEmpty(profile) ? 'Şimdilik atla →' : 'Devam →') : 'Doğru, devam →'}
          </button>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
        <button type="button" onClick={() => { setOther('changes'); setErrors({}); setMessage(''); window.scrollTo(0, 0); }} style={link}>Düzeltmeyi siz yapın</button>
        <button type="button" onClick={() => { setOther('reject'); setErrors({}); setMessage(''); window.scrollTo(0, 0); }} style={link}>Projem yayınlanmasın</button>
      </div>
    </div>
  );
}
