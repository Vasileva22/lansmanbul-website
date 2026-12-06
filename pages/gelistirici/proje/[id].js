import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import CabinetLayout, { C, inputStyle, primaryBtn, Field } from '../../../components/cabinet/CabinetLayout';
import { getBrowserSupabase, cabinetFetch } from '../../../lib/supabaseBrowser';
import { compressImage } from '../../../lib/imageCompress';
import {
  ANKARA_DISTRICTS, PROJECT_STATUSES, PROPERTY_TYPE_OPTIONS, STAGE_OPTIONS, MONTHS_TR, ROOM_TYPES, STEPS, MAX_PHOTOS, MAX_CONSTRUCTION_PHOTOS,
  DEED_OPTIONS, CAMPAIGN_MAX_LEN, CAMPAIGN_MAX_DAYS, CAMPAIGN_TEMPLATES, todayTR, addDays, normalizeCabinetInput,
} from '../../../lib/cabinetProject';
import { AMENITIES, AMENITY_GROUPS, guessAmenities } from '../../../lib/filters';
import { toCardShape } from '../../../lib/projects';
import PropertyCard from '../../../components/PropertyCard';

const MapPicker = dynamic(() => import('../../../components/cabinet/MapPicker'), { ssr: false });

const STEP_FIELDS = {
  genel: ['name', 'property_type', 'project_status', 'description', 'amenities', 'features', 'block_count', 'floor_count', 'unit_count'],
  konum: ['district', 'neighborhood', 'address', 'latitude', 'longitude'],
  planlar: ['layouts'],
  foto: [],
  insaat: ['construction_stage', 'delivery_year', 'delivery_month', 'deed_status'],
  odeme: ['down_payment_percent', 'installment_months', 'interest_free', 'credit_eligible', 'campaign_text', 'campaign_until', 'contact_whatsapp', 'publish_prices'],
};

const fmtMoney = (v) => {
  const d = String(v ?? '').replace(/[^\d]/g, '');
  return d ? Number(d).toLocaleString('tr-TR') : '';
};
const fmtPhone = (v) => {
  let d = String(v || '').replace(/[^\d]/g, '');
  if (d.startsWith('90')) d = '0' + d.slice(2);
  return d;
};

function toForm(p) {
  const s = (v) => (v === null || v === undefined ? '' : String(v));
  return {
    name: s(p.name), property_type: s(p.property_type) || 'daire', project_status: s(p.project_status), description: s(p.description), features: s(p.features),
    // до появления галочек удобства писали текстом — отмечаем найденные в нём
    amenities: Array.isArray(p.amenities) ? p.amenities : guessAmenities(p.features),
    block_count: s(p.block_count), floor_count: s(p.floor_count), unit_count: s(p.unit_count),
    district: s(p.district), neighborhood: s(p.neighborhood), address: s(p.address),
    latitude: Number.isFinite(p.latitude) ? p.latitude : null, longitude: Number.isFinite(p.longitude) ? p.longitude : null,
    layouts: (Array.isArray(p.layouts) && p.layouts.length ? p.layouts : [{}]).map((l) => ({ rooms: s(l.rooms), area: s(l.area), price: fmtMoney(l.price), status: l.status === 'tukendi' || l.status === 'sold' ? 'tukendi' : 'satista' })),
    construction_stage: s(p.construction_stage), delivery_year: s(p.delivery_year), delivery_month: s(p.delivery_month),
    deed_status: s(p.deed_type),
    campaign_text: s(p.campaign_text), campaign_until: s(p.campaign_until),
    down_payment_percent: s(p.down_payment_percent), installment_months: s(p.installment_months),
    interest_free: p.interest_free === true, credit_eligible: p.credit_eligible === true,
    contact_whatsapp: fmtPhone(p.contact_whatsapp), publish_prices: p.publish_prices !== false,
  };
}

const card = { background: '#fff', border: `1px solid ${C.line}`, borderRadius: 16, padding: 20 };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 };
const ghostBtn = { padding: '12px 16px', borderRadius: 10, border: `1.5px solid ${C.line}`, background: '#fff', color: C.dark, fontWeight: 700, fontSize: 15, fontFamily: 'inherit', cursor: 'pointer' };

function Pill({ active, children, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ padding: '9px 14px', borderRadius: 999, fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', border: `1.5px solid ${active ? C.green : '#cbd5e1'}`, background: active ? C.mint : '#fff', color: active ? '#085041' : '#334155' }}>
      {children}
    </button>
  );
}

function Check({ checked, onChange, children }) {
  return (
    <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.45, cursor: 'pointer' }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 18, height: 18, marginTop: 1, accentColor: C.green }} />
      <span>{children}</span>
    </label>
  );
}

// Галочка-«таблетка» для удобств: вся плашка нажимается, высота 44 px для пальца
function Chip({ checked, onChange, children }) {
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, boxSizing: 'border-box', padding: '0 14px', borderRadius: 999, cursor: 'pointer', fontSize: 14, fontWeight: 700, border: `1.5px solid ${checked ? C.green : '#cbd5e1'}`, background: checked ? C.mint : '#fff', color: checked ? '#085041' : '#334155' }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 18, height: 18, margin: 0, accentColor: C.green }} />
      {children}
    </label>
  );
}

// Переключатель из двух-трёх вариантов (Satışta / Tükendi)
function Segmented({ value, options, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'grid', gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`, background: '#f1f5f4', borderRadius: 10, padding: 3, gap: 3 }}>
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            style={{ minHeight: 40, border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: on ? 800 : 700, background: on ? '#fff' : 'transparent', color: on ? o.color : C.muted, boxShadow: on ? '0 1px 2px rgba(0,0,0,.08)' : 'none' }}>
            {on ? '● ' : ''}{o.label}
          </button>
        );
      })}
    </div>
  );
}

const SOLD = { bg: '#ffedd5', fg: '#9a3412' };

// ——— Предпросмотр карточки: тот же компонент, что в каталоге, с несохранёнными правками ———
function CardPreview({ project, form, images, developer, missing, onClose, onGo }) {
  const property = useMemo(() => {
    const { data } = normalizeCabinetInput(form); // как сохранится на сервере
    const row = {
      ...project, ...data,
      listing_kind: project.listing_kind || 'project',
      listing_status: 'confirmed',
      city: 'Ankara',
      stage_updated_at: data.construction_stage !== project.construction_stage ? new Date().toISOString() : project.stage_updated_at,
      developer,
      property_images: [{ image_url: images.image_url || [] }],
    };
    return toCardShape(row, { preview: true });
  }, [project, form, images, developer]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  // Карточка в предпросмотре не уводит на страницу проекта: работают только фото-стрелки и раскрытие планов
  const guard = (e) => {
    const b = e.target.closest('button');
    if (b && (b.classList.contains('slider-arrow') || b.classList.contains('lay-btn'))) return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Önizleme" onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(4,52,44,.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 440, maxHeight: '92vh', overflowY: 'auto', background: C.bg, borderRadius: '20px 20px 0 0', padding: '10px 16px 24px', boxSizing: 'border-box' }}>
        <div style={{ width: 40, height: 4, borderRadius: 4, background: '#cbd5e1', margin: '0 auto 6px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontSize: 17, fontWeight: 800 }}>Önizleme</div>
          <button type="button" aria-label="Kapat" onClick={onClose} style={{ width: 44, height: 44, border: 'none', background: 'transparent', fontSize: 24, color: C.muted, cursor: 'pointer' }}>×</button>
        </div>
        <div onClickCapture={guard} className="lb-preview-card">
          <PropertyCard property={property} />
        </div>
        {missing.length > 0 && (
          <div style={{ marginTop: 12, background: C.amberBg, color: C.amberText, borderRadius: 10, padding: '10px 12px', fontSize: 13, lineHeight: 1.45 }}>
            <b>Yayın için eksik:</b>
            <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
              {missing.map((m) => (
                <li key={m.field}><button type="button" onClick={() => { onClose(); onGo(m.step); }} style={{ background: 'none', border: 'none', padding: 0, color: C.amberText, textDecoration: 'underline', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, textAlign: 'left' }}>{m.message}</button></li>
              ))}
            </ul>
          </div>
        )}
        <p style={{ fontSize: 12, color: C.muted, margin: '10px 0 0', lineHeight: 1.45 }}>Kaydedilmemiş değişiklikler dahil. Kart, katalogda alıcıların gördüğüyle aynıdır.</p>
      </div>
    </div>
  );
}

// ——— Страница «Новый проект»: только название, дальше — полная форма ———
function NewProject() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getBrowserSupabase().auth.getSession().then(({ data }) => { if (!data?.session) router.replace('/gelistirici/giris'); });
  }, [router]);

  async function create(e) {
    e.preventDefault();
    if (name.trim().length < 3) { setError('Proje adını yazın'); return; }
    setBusy(true);
    try {
      const { id } = await cabinetFetch('/api/gelistirici/projects', { method: 'POST', body: JSON.stringify({ name }) });
      router.replace(`/gelistirici/proje/${id}`);
    } catch (err) {
      if (err.status === 401) { router.replace('/gelistirici/giris'); return; }
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <CabinetLayout title="Yeni proje" narrow>
      <Link href="/gelistirici" style={{ color: C.muted, fontSize: 14, textDecoration: 'none' }}>← Panele dön</Link>
      <form onSubmit={create} style={{ ...card, marginTop: 12, display: 'grid', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 6px' }}>Yeni proje ekleyin</h1>
          <p style={{ color: C.muted, margin: 0, fontSize: 14, lineHeight: 1.5 }}>6 kısa adım, yaklaşık 10 dakika. Her adım otomatik kaydedilir — istediğiniz zaman ara verip devam edebilirsiniz.</p>
        </div>
        <Field label="Proje adı" error={error}>
          <input autoFocus value={name} onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="ör. Park Vadi Evleri" style={{ ...inputStyle, borderColor: error ? C.danger : '#cbd5e1' }} />
        </Field>
        <button type="submit" disabled={busy} style={primaryBtn(busy)}>{busy ? 'Oluşturuluyor…' : 'Devam et →'}</button>
      </form>
    </CabinetLayout>
  );
}

// ——— Загрузка фото ———
function PhotoUploader({ projectId, urls, max, onUrls, label, hint }) {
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
        const up = await cabinetFetch(`/api/gelistirici/projects/${projectId}/upload`, { method: 'POST', body: JSON.stringify({ kind: label === 'construction' ? 'construction' : 'photo', contentType: 'image/jpeg' }) });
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

// ——— Пошаговая форма проекта ———
function ProjectForm({ id }) {
  const router = useRouter();
  const [loaded, setLoaded] = useState(null); // { project, images, missing }
  const [form, setForm] = useState(null);
  const [savedForm, setSavedForm] = useState(null);
  const [step, setStep] = useState('genel');
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [preview, setPreview] = useState(false);
  const [campaignOpen, setCampaignOpen] = useState(false);

  const apply = useCallback((json) => {
    const f = toForm(json.project);
    setLoaded(json);
    setForm(f);
    setSavedForm(f);
  }, []);

  useEffect(() => {
    (async () => {
      const { data } = await getBrowserSupabase().auth.getSession();
      if (!data?.session) { router.replace('/gelistirici/giris'); return; }
      try {
        apply(await cabinetFetch(`/api/gelistirici/projects/${id}`));
      } catch (err) {
        if (err.status === 401) { router.replace('/gelistirici/giris'); return; }
        setLoadError(err.message);
      }
    })();
  }, [id, router, apply]);

  useEffect(() => {
    const q = String(router.query.adim || '');
    if (STEPS.some((s) => s.key === q)) setStep(q);
  }, [router.query.adim]);

  const dirtyKeys = useMemo(() => {
    if (!form || !savedForm) return [];
    return Object.keys(form).filter((k) => JSON.stringify(form[k]) !== JSON.stringify(savedForm[k]));
  }, [form, savedForm]);

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); setMsg(null); };

  async function save(extra = {}, keys = dirtyKeys) {
    const body = { ...extra };
    keys.forEach((k) => { body[k] = form[k]; });
    // текст акции и дата окончания проверяются только вместе
    if ('campaign_text' in body || 'campaign_until' in body) {
      body.campaign_text = form.campaign_text;
      body.campaign_until = form.campaign_until;
    }
    if (!Object.keys(body).length) return true;
    setSaving(true);
    setMsg(null);
    try {
      const json = await cabinetFetch(`/api/gelistirici/projects/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
      apply(json);
      setErrors({});
      setMsg({ ok: true, text: json.submitted ? 'İncelemeye gönderildi' : 'Kaydedildi' });
      return json;
    } catch (err) {
      if (err.status === 401) { router.replace('/gelistirici/giris'); return false; }
      setErrors(err.fields || {});
      setMsg({ ok: false, text: err.message, missing: err.missing });
      setTimeout(() => document.querySelector('.lb-err')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function goTo(key) {
    const ok = await save();
    if (ok === false) return;
    setStep(key);
    router.replace({ query: { id, adim: key } }, undefined, { shallow: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (loadError) return <CabinetLayout title="Proje"><p style={{ color: C.danger }}>{loadError}</p><Link href="/gelistirici">← Panele dön</Link></CabinetLayout>;
  if (!form) return <CabinetLayout title="Proje"><p style={{ color: C.muted }}>Yükleniyor…</p></CabinetLayout>;

  const { project, images, missing } = loaded;
  const status = project.listing_status;
  const idx = STEPS.findIndex((s) => s.key === step);
  const missingByStep = (k) => missing.filter((m) => m.step === k);
  const isLast = idx === STEPS.length - 1;
  const canSubmit = ['draft', 'reference', 'pending_approval'].includes(status);

  const banner = {
    draft: { bg: '#f1f5f4', fg: C.muted, text: 'Taslak. Tüm adımları tamamlayıp incelemeye gönderin — onaydan sonra sitede yayınlanır.' },
    in_review: { bg: C.amberBg, fg: C.amberText, text: 'İncelemede. Genellikle 1 iş günü sürer. Bu sırada değişiklik yapabilirsiniz.' },
    confirmed: { bg: C.mint, fg: '#085041', text: 'Yayında. Fiyat, aşama ve diğer değişiklikler hemen sitede güncellenir ve kayıt altına alınır.' },
  }[status] || { bg: '#f1f5f4', fg: C.muted, text: 'Bilgileri tamamlayıp incelemeye gönderin.' };

  const err = (k) => errors[k];

  return (
    <CabinetLayout title={form.name || 'Proje'}>
      <Link href="/gelistirici" style={{ color: C.muted, fontSize: 14, textDecoration: 'none' }}>← Panele dön</Link>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: '8px 0 10px' }}>{savedForm.name || 'İsimsiz proje'}</h1>
      <div style={{ background: banner.bg, color: banner.fg, borderRadius: 12, padding: '10px 14px', fontSize: 14, marginBottom: 16 }}>{banner.text}</div>

      {/* шаги */}
      <nav style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 6, marginBottom: 14 }}>
        {STEPS.map((s, i) => {
          const done = missingByStep(s.key).length === 0;
          const active = s.key === step;
          return (
            <button key={s.key} type="button" onClick={() => goTo(s.key)} style={{ flex: '1 0 auto', minWidth: 120, textAlign: 'left', padding: '8px 10px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', border: `1.5px solid ${active ? C.green : C.line}`, background: active ? '#fff' : '#fafbfa' }}>
              <div style={{ height: 4, borderRadius: 4, background: done ? C.green : active ? '#9FE1CB' : '#e2e8e6', marginBottom: 6 }} />
              <div style={{ fontSize: 11, color: C.muted }}>Adım {i + 1}{done ? ' ✓' : ''}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: active ? C.dark : '#334155' }}>{s.title}</div>
            </button>
          );
        })}
      </nav>

      <div style={{ ...card, display: 'grid', gap: 18 }}>
        {step === 'genel' && (
          <>
            <Field label="Proje adı *" error={err('name')}>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} style={inputStyle} />
            </Field>
            <Field label="Konut tipi" hint="Karma: aynı projede hem daire hem villa var.">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {PROPERTY_TYPE_OPTIONS.map((o) => <Pill key={o.value} active={form.property_type === o.value} onClick={() => set('property_type', o.value)}>{o.label}</Pill>)}
              </div>
            </Field>
            <Field label="Satış durumu *" error={err('project_status')}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {PROJECT_STATUSES.map((s) => <Pill key={s} active={form.project_status === s} onClick={() => set('project_status', s)}>{s}</Pill>)}
              </div>
            </Field>
            <Field label="Proje açıklaması *" error={err('description')} hint={`${form.description.length} karakter · en az 40. Projenin öne çıkan yönlerini, sosyal alanları ve çevreyi anlatın.`}>
              <textarea rows={6} value={form.description} onChange={(e) => set('description', e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
            </Field>
            <div style={{ display: 'grid', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 4px' }}>Projede neler var?</h2>
                <p style={{ fontSize: 13, color: C.muted, margin: 0, lineHeight: 1.45 }}>Alıcılar katalogda bu özelliklere göre filtreler. Yalnızca projede gerçekten olanları işaretleyin.</p>
              </div>
              {AMENITY_GROUPS.map((g) => (
                <div key={g.key}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: C.muted, letterSpacing: '.04em', textTransform: 'uppercase', marginBottom: 6 }}>{g.title}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {AMENITIES.filter((a) => a.group === g.key).map((a) => (
                      <Chip key={a.id} checked={form.amenities.includes(a.id)}
                        onChange={(on) => set('amenities', on ? [...form.amenities, a.id] : form.amenities.filter((x) => x !== a.id))}>
                        {a.label}
                      </Chip>
                    ))}
                  </div>
                  {g.hint && <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>{g.hint}</div>}
                </div>
              ))}
              <Field label="Diğer özellikler (isteğe bağlı)" hint="Listede olmayanları virgülle yazın. Proje sayfasında görünür, filtrede yer almaz.">
                <input value={form.features} onChange={(e) => set('features', e.target.value)} placeholder="ör. hobi bahçesi, kapalı pazar alanı" style={inputStyle} />
              </Field>
              {form.amenities.length > 0 && (
                <div style={{ background: C.mint, color: '#085041', borderRadius: 10, padding: '10px 12px', fontSize: 13, fontWeight: 600 }}>{form.amenities.length} özellik seçildi · alıcılar projenizi bu filtrelerle bulabilir</div>
              )}
            </div>
            <div style={grid}>
              <Field label="Blok sayısı" error={err('block_count')}><input inputMode="numeric" value={form.block_count} onChange={(e) => set('block_count', e.target.value.replace(/\D/g, ''))} style={inputStyle} /></Field>
              <Field label="Kat sayısı" error={err('floor_count')}><input inputMode="numeric" value={form.floor_count} onChange={(e) => set('floor_count', e.target.value.replace(/\D/g, ''))} style={inputStyle} /></Field>
              <Field label="Toplam daire" error={err('unit_count')}><input inputMode="numeric" value={form.unit_count} onChange={(e) => set('unit_count', e.target.value.replace(/\D/g, ''))} style={inputStyle} /></Field>
            </div>
          </>
        )}

        {step === 'konum' && (
          <>
            <div style={grid}>
              <Field label="İlçe *" error={err('district')}>
                <select value={form.district} onChange={(e) => set('district', e.target.value)} style={inputStyle}>
                  <option value="">Seçin</option>
                  {ANKARA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Mahalle *" error={err('neighborhood')} hint="Yabancı alıcılar için ikamet uygunluğu mahalleye göre belirlenir"><input value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)} placeholder="ör. Eryaman" style={inputStyle} /></Field>
            </div>
            <Field label="Açık adres" hint="Satış ofisinin veya şantiyenin adresi"><input value={form.address} onChange={(e) => set('address', e.target.value)} style={inputStyle} /></Field>
            <Field label="Haritada konum *" error={err('konum')} hint={form.latitude ? 'İşaret konuldu. Düzeltmek için sürükleyin veya haritada başka bir yere tıklayın.' : 'Projenin yerine haritada tıklayın, sonra işareti sürükleyerek düzeltebilirsiniz.'}>
              <MapPicker lat={form.latitude} lng={form.longitude} district={form.district} onChange={(lat, lng) => setForm((f) => ({ ...f, latitude: lat, longitude: lng }))} />
            </Field>
          </>
        )}

        {step === 'planlar' && (
          <>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 4px' }}>Daire tipleri</h2>
              <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>Her tip için brüt alanı ve başlangıç fiyatını yazın. Fiyatı boş bırakırsanız sitede «Fiyat için iletişime geçin» görünür. Bir tip satıldığında «Tükendi» seçin — silmenize gerek yok.</p>
            </div>
            {form.layouts.map((l, i) => {
              const upd = (k, v) => set('layouts', form.layouts.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
              const sold = l.status === 'tukendi';
              return (
                <div key={i} style={{ border: `1.5px solid ${C.line}`, borderRadius: 14, padding: 14, display: 'grid', gap: 10, background: sold ? '#fafbfa' : '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: sold ? C.muted : C.dark }}>
                      Tip {i + 1}{l.rooms ? ` · ${l.rooms}` : ''}{l.area ? ` · ${l.area} m²` : ''}
                      {sold && <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 800, color: SOLD.fg, background: SOLD.bg, padding: '3px 9px', borderRadius: 999, verticalAlign: 'middle' }}>TÜKENDİ</span>}
                    </div>
                    <button type="button" aria-label={`Tip ${i + 1} sil`} onClick={() => set('layouts', form.layouts.length > 1 ? form.layouts.filter((_, j) => j !== i) : [{ rooms: '', area: '', price: '', status: 'satista' }])} style={{ flexShrink: 0, width: 44, height: 36, border: `1px solid ${C.line}`, borderRadius: 10, background: '#fff', color: C.danger, fontSize: 18, cursor: 'pointer' }}>×</button>
                  </div>
                  {/* ПК: всё в одну строку; телефон: oda + m² в строку, цена — на всю ширину */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ flex: '1 1 120px', minWidth: 0 }}><Field label="Oda">
                      <select value={l.rooms} onChange={(e) => upd('rooms', e.target.value)} style={inputStyle}>
                        <option value="">Seçin</option>
                        {ROOM_TYPES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </Field></div>
                    <div style={{ flex: '1 1 120px', minWidth: 0 }}><Field label="Brüt m²"><input inputMode="numeric" value={l.area} onChange={(e) => upd('area', e.target.value.replace(/\D/g, ''))} placeholder="110" style={inputStyle} /></Field></div>
                    <div style={{ flex: '2 1 200px', minWidth: 0 }}><Field label="Fiyat (TL, başlangıç)"><input inputMode="numeric" value={l.price} onChange={(e) => upd('price', fmtMoney(e.target.value))} placeholder="3.250.000" style={inputStyle} /></Field></div>
                  </div>
                  <Segmented label={`Tip ${i + 1} satış durumu`} value={sold ? 'tukendi' : 'satista'} onChange={(v) => upd('status', v)}
                    options={[{ value: 'satista', label: 'Satışta', color: '#085041' }, { value: 'tukendi', label: 'Tükendi', color: SOLD.fg }]} />
                  {sold && <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.45 }}>Sitede «Tükendi» olarak görünür, fiyatı gösterilmez ve «… TL'den» hesabına girmez. Yeniden satışa çıkarsa «Satışta» seçin.</div>}
                  {err(`layout_${i}`) && <div className="lb-err" style={{ fontSize: 12, color: C.danger }}>{err(`layout_${i}`)}</div>}
                </div>
              );
            })}
            <button type="button" onClick={() => set('layouts', [...form.layouts, { rooms: '', area: '', price: '', status: 'satista' }])} style={{ ...ghostBtn, justifySelf: 'start', color: C.green }}>+ Daire tipi ekle</button>
            {form.layouts.length > 0 && form.layouts.filter((l) => l.rooms || l.area).every((l) => l.status === 'tukendi') && form.layouts.some((l) => l.rooms || l.area) && (
              <div style={{ background: C.amberBg, color: C.amberText, borderRadius: 10, padding: '10px 12px', fontSize: 13, lineHeight: 1.45 }}><b>Tüm tipler tükendi.</b> Proje katalogda «Tükendi» rozetiyle görünür ve listenin sonuna iner.</div>
            )}
            {!form.layouts.some((l) => l.rooms || l.area || l.price) && <div className="lb-err" style={{ fontSize: 13, color: C.amberText }}>En az bir daire tipi ekleyin.</div>}
          </>
        )}

        {step === 'foto' && (
          <>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 4px' }}>Proje fotoğrafları</h2>
              <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>En az 3, en fazla {MAX_PHOTOS} fotoğraf. İlk fotoğraf kapak olur. Fotoğraflar otomatik küçültülür; konum bilgisi (GPS) silinir.</p>
            </div>
            <PhotoUploader projectId={id} urls={images.image_url} max={MAX_PHOTOS} label="photo" hint="Görsel, render veya şantiye fotoğrafı — filigransız ve size ait olmalı."
              onUrls={(urls) => save({ photos: { image_url: urls } })} />
            <div style={{ background: '#fafbfa', border: `1px solid ${C.line}`, borderRadius: 12, padding: 14 }}>
              <Check checked={Boolean(project.photo_rights_confirmed_at)} onChange={(v) => save({ photo_rights: v })}>
                Bu fotoğrafların kullanım hakkı firmamıza aittir; LansmanBul'da yayınlanmasına izin veriyorum. Başka sitelerden alınmış veya filigranlı fotoğraf yüklemiyorum.
              </Check>
            </div>
          </>
        )}

        {step === 'insaat' && (
          <>
            <Field label="İnşaat aşaması *" error={err('construction_stage')}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {STAGE_OPTIONS.map((s) => <Pill key={s.value} active={form.construction_stage === s.value} onClick={() => set('construction_stage', s.value)}>{s.label}</Pill>)}
              </div>
            </Field>
            <div style={grid}>
              <Field label="Teslim ayı" error={err('delivery_month')}>
                <select value={form.delivery_month} onChange={(e) => set('delivery_month', e.target.value)} style={inputStyle}>
                  <option value="">Belirtilmemiş</option>
                  {MONTHS_TR.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
                </select>
              </Field>
              <Field label="Teslim yılı *" error={err('delivery_year')}>
                <select value={form.delivery_year} onChange={(e) => set('delivery_year', e.target.value)} style={inputStyle}>
                  <option value="">Seçin</option>
                  {Array.from({ length: 12 }, (_, i) => new Date().getFullYear() - 2 + i).map((y) => <option key={y} value={String(y)}>{y}</option>)}
                </select>
              </Field>
            </div>
            <div role="radiogroup" aria-labelledby="tapu-h" style={{ display: 'grid', gap: 8 }}>
              <div>
                <h2 id="tapu-h" style={{ fontSize: 16, fontWeight: 800, margin: '0 0 4px' }}>Tapu durumu</h2>
                <p style={{ fontSize: 13, color: C.muted, margin: 0, lineHeight: 1.45 }}>Alıcıların ve bankaların ilk sorduğu soru. Bugünkü durumu seçin.</p>
              </div>
              {DEED_OPTIONS.map((o) => {
                const on = form.deed_status === o.value;
                return (
                  <label key={o.value || 'none'} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', borderRadius: 12, cursor: 'pointer', border: `1.5px solid ${on ? C.green : '#cbd5e1'}`, background: on ? C.mint : '#fff' }}>
                    <input type="radio" name="deed" checked={on} onChange={() => set('deed_status', o.value)} style={{ width: 20, height: 20, margin: '1px 0 0', accentColor: C.green }} />
                    <span>
                      <span style={{ display: 'block', fontWeight: 800, fontSize: 14, color: on ? '#085041' : C.dark }}>{o.label}</span>
                      <span style={{ display: 'block', fontSize: 13, color: C.muted, marginTop: 2, lineHeight: 1.4 }}>{o.hint}</span>
                    </span>
                  </label>
                );
              })}
              <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.45 }}>Sitede «firma beyanı» olarak gösterilir. İskan alındığında «Kat mülkiyeti» seçmeniz yeterli.</div>
            </div>
            <Field label="Şantiye fotoğrafları" hint={`İsteğe bağlı, en fazla ${MAX_CONSTRUCTION_PHOTOS}. Güncel şantiye fotoğrafı alıcıların güvenini artırır.`}>
              <PhotoUploader projectId={id} urls={images.Construction} max={MAX_CONSTRUCTION_PHOTOS} label="construction" hint=""
                onUrls={(urls) => save({ photos: { Construction: urls } })} />
            </Field>
            <PermitUpload projectId={id} project={project} onSaved={(path) => save({ building_permit_path: path })} />
          </>
        )}

        {step === 'odeme' && (
          <>
            <div style={grid}>
              <Field label="Peşinat (%)" error={err('down_payment_percent')}><input inputMode="numeric" value={form.down_payment_percent} onChange={(e) => set('down_payment_percent', e.target.value.replace(/\D/g, ''))} placeholder="30" style={inputStyle} /></Field>
              <Field label="Vade (ay)" error={err('installment_months')}><input inputMode="numeric" value={form.installment_months} onChange={(e) => set('installment_months', e.target.value.replace(/\D/g, ''))} placeholder="24" style={inputStyle} /></Field>
            </div>
            <Check checked={form.interest_free} onChange={(v) => set('interest_free', v)}>Vade farksız / %0 faiz</Check>
            <Check checked={form.credit_eligible} onChange={(v) => set('credit_eligible', v)}>Banka kredisine uygun</Check>
            <Field label="WhatsApp numarası *" error={err('contact_whatsapp')} hint="Alıcılar bu numaraya yazacak. Firmanın satış numarasını kullanın.">
              <input inputMode="tel" value={form.contact_whatsapp} onChange={(e) => set('contact_whatsapp', e.target.value)} placeholder="05XX XXX XX XX" style={inputStyle} />
            </Field>
            <Check checked={form.publish_prices} onChange={(v) => set('publish_prices', v)}>Fiyatları ve ödeme koşullarını sitede göster</Check>

            <CampaignBlock form={form} set={set} err={err} open={campaignOpen || Boolean(form.campaign_text)} setOpen={setCampaignOpen} />

            {canSubmit && (
              <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 16 }}>
                <h2 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 8px' }}>İncelemeye gönder</h2>
                {missing.length > 0 ? (
                  <div style={{ fontSize: 14, color: C.amberText, background: C.amberBg, borderRadius: 10, padding: 12 }}>
                    Göndermeden önce şunları tamamlayın:
                    <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                      {missing.map((m) => (
                        <li key={m.field}><button type="button" onClick={() => goTo(m.step)} style={{ background: 'none', border: 'none', padding: 0, color: C.amberText, textDecoration: 'underline', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14 }}>{m.message}</button></li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p style={{ fontSize: 14, color: C.muted, margin: 0 }}>Her şey hazır. Ekibimiz bilgileri kontrol edip projeyi yayına alacak (genellikle 1 iş günü).</p>
                )}
                {loaded?.needsTax && (
                  <div style={{ marginTop: 14 }}>
                    <Field label="Firma vergi numarası *" error={err('tax_number')} hint="Yalnızca ilk gönderimde bir kez istenir. Sitede gösterilmez; firmanızı doğrulayıp projeye «Onaylı» rozeti vermek için kullanılır.">
                      <input inputMode="numeric" value={taxNumber} onChange={(e) => { setTaxNumber(e.target.value.replace(/\D/g, '').slice(0, 11)); setErrors((x) => ({ ...x, tax_number: undefined })); }} placeholder="10 haneli vergi no / şahıs firması: TC kimlik no" style={inputStyle} />
                    </Field>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* нижняя панель */}
      <div style={{ position: 'sticky', bottom: 0, background: 'rgba(246,247,245,.96)', backdropFilter: 'blur(6px)', padding: '12px 0', marginTop: 12, zIndex: 1100, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        {idx > 0 && <button type="button" onClick={() => goTo(STEPS[idx - 1].key)} style={ghostBtn}>← Geri</button>}
        <button type="button" onClick={() => setPreview(true)} style={ghostBtn}>Önizle</button>
        {!isLast && <button type="button" disabled={saving} onClick={() => goTo(STEPS[idx + 1].key)} style={primaryBtn(saving)}>{saving ? 'Kaydediliyor…' : 'Kaydet ve devam →'}</button>}
        {isLast && canSubmit && dirtyKeys.length > 0 && (
          <button type="button" disabled={saving} onClick={() => save()} style={ghostBtn}>Kaydet</button>
        )}
        {isLast && canSubmit && (
          <button type="button" disabled={saving || missing.length > 0 && dirtyKeys.length === 0} onClick={() => save(loaded?.needsTax ? { action: 'submit', tax_number: taxNumber } : { action: 'submit' })} style={primaryBtn(saving || (missing.length > 0 && dirtyKeys.length === 0))}>
            {saving ? 'Gönderiliyor…' : 'İncelemeye gönder'}
          </button>
        )}
        {isLast && !canSubmit && <button type="button" disabled={saving || !dirtyKeys.length} onClick={() => save()} style={primaryBtn(saving || !dirtyKeys.length)}>{saving ? 'Kaydediliyor…' : 'Kaydet'}</button>}
        {dirtyKeys.length > 0 && !msg && <span style={{ fontSize: 13, color: '#b45309' }}>Kaydedilmemiş değişiklik var</span>}
        {msg && <span style={{ fontSize: 14, fontWeight: 600, color: msg.ok ? C.green : C.danger }}>{msg.text}</span>}
      </div>
      {preview && <CardPreview project={project} form={form} images={images} developer={loaded.developer} missing={missing} onClose={() => setPreview(false)} onGo={goTo} />}
    </CabinetLayout>
  );
}

// Акция: текст до 60 символов и обязательная дата окончания (не дальше 90 дней)
function CampaignBlock({ form, set, err, open, setOpen }) {
  const today = todayTR();
  const maxDate = addDays(today, CAMPAIGN_MAX_DAYS);
  const toggle = (on) => {
    setOpen(on);
    if (!on) { set('campaign_text', ''); set('campaign_until', ''); }
    else if (!form.campaign_until) set('campaign_until', addDays(today, 30));
  };
  const until = form.campaign_until ? new Date(form.campaign_until + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return (
    <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 16, display: 'grid', gap: 12 }}>
      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, minHeight: 44, cursor: 'pointer' }}>
        <span>
          <span style={{ display: 'block', fontSize: 16, fontWeight: 800 }}>Kampanya</span>
          <span style={{ display: 'block', fontSize: 13, color: C.muted, marginTop: 2 }}>Şu an özel bir teklifiniz var mı?</span>
        </span>
        <input type="checkbox" checked={open} onChange={(e) => toggle(e.target.checked)} style={{ width: 22, height: 22, accentColor: C.green }} />
      </label>
      {open && (
        <>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Kampanya türü</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {CAMPAIGN_TEMPLATES.map((t) => (
                <button key={t.key} type="button" onClick={() => set('campaign_text', t.text)}
                  style={{ minHeight: 38, padding: '0 12px', borderRadius: 999, border: '1.5px solid #cbd5e1', background: '#fff', color: '#334155', fontSize: 13, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer' }}>{t.label}</button>
              ))}
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>Tür seçince metin örnekle dolar, siz düzenlersiniz.</div>
          </div>
          <Field label="Kampanya metni *" error={err('campaign_text')} hint={`Kısa ve net: ne, kime, hangi koşulla · ${form.campaign_text.length} / ${CAMPAIGN_MAX_LEN}`}>
            <input value={form.campaign_text} maxLength={CAMPAIGN_MAX_LEN} onChange={(e) => set('campaign_text', e.target.value)} placeholder="ör. Peşin alımda %10 indirim" style={inputStyle} />
          </Field>
          <Field label="Bitiş tarihi *" error={err('campaign_until')} hint={`En fazla ${CAMPAIGN_MAX_DAYS} gün sonrası. Tarih geçince kampanya sitede kendiliğinden gizlenir; uzatmak için tarihi değiştirin.`}>
            <input type="date" value={form.campaign_until} min={today} max={maxDate} onChange={(e) => set('campaign_until', e.target.value)} style={inputStyle} />
          </Field>
          {form.campaign_text.trim() && (
            <div style={{ background: '#fafbfa', border: `1px solid ${C.line}`, borderRadius: 12, padding: 12, display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: C.muted, letterSpacing: '.04em' }}>SİTEDE BÖYLE GÖRÜNÜR</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ background: '#9a3412', color: '#fff', fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999 }}>Kampanya</span>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{form.campaign_text}</span>
              </div>
              {until && <div style={{ fontSize: 12, color: C.muted }}>Son gün: {until}</div>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function PermitUpload({ projectId, project, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);

  async function upload(file) {
    if (!file) return;
    setError('');
    if (file.size > 10 * 1024 * 1024) { setError('Dosya 10 MB\'tan büyük olamaz'); return; }
    const type = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
    setBusy(true);
    try {
      const up = await cabinetFetch(`/api/gelistirici/projects/${projectId}/upload`, { method: 'POST', body: JSON.stringify({ kind: 'permit', contentType: type }) });
      const { error: e } = await getBrowserSupabase().storage.from(up.bucket).uploadToSignedUrl(up.path, up.token, file, { contentType: type });
      if (e) throw new Error('Yükleme başarısız, tekrar deneyin');
      await onSaved(up.path);
    } catch (err) {
      setError(err.message === 'Bu dosya türü desteklenmiyor' ? 'PDF, JPG veya PNG yükleyin' : err.message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  const state = project.has_building_permit === true ? { t: '✓ Ruhsat doğrulandı — projede «Ruhsatlı» rozeti görünür.', c: C.green }
    : project.building_permit_path ? { t: 'Belge yüklendi, ekibimiz kontrol ediyor.', c: C.amberText }
      : null;

  return (
    <div style={{ background: '#fafbfa', border: `1px solid ${C.line}`, borderRadius: 12, padding: 14 }}>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Yapı ruhsatı <span style={{ fontWeight: 500, color: C.muted }}>(isteğe bağlı)</span></div>
      <p style={{ fontSize: 13, color: C.muted, margin: '0 0 10px', lineHeight: 1.5 }}>Ruhsatı yüklerseniz kontrolden sonra projenizde «Ruhsatlı» rozeti görünür. Belge sitede yayınlanmaz, yalnızca ekibimiz görür.</p>
      {state && <div style={{ fontSize: 13, fontWeight: 600, color: state.c, marginBottom: 8 }}>{state.t}</div>}
      <button type="button" disabled={busy} onClick={() => input.current?.click()} style={{ ...ghostBtn, padding: '9px 14px', fontSize: 14 }}>{busy ? 'Yükleniyor…' : project.building_permit_path ? 'Yeni belge yükle' : 'Belge yükle (PDF, JPG)'}</button>
      <input ref={input} type="file" accept="application/pdf,image/jpeg,image/png" hidden onChange={(e) => upload(e.target.files?.[0])} />
      {error && <div className="lb-err" style={{ fontSize: 12, color: C.danger, marginTop: 6 }}>{error}</div>}
    </div>
  );
}

export default function ProjectPage() {
  const router = useRouter();
  if (!router.isReady) return null;
  const { id } = router.query;
  if (id === 'yeni') return <NewProject />;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return <CabinetLayout title="Proje"><p>Proje bulunamadı.</p></CabinetLayout>;
  return <ProjectForm id={n} />;
}
