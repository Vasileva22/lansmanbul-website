import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import CabinetLayout, { C, primaryBtn } from '../../components/cabinet/CabinetLayout';
import ProfileFields, { profileToForm } from '../../components/firm/ProfileFields';
import { getBrowserSupabase, cabinetFetch } from '../../lib/supabaseBrowser';
import { checkProfile } from '../../lib/firmProfile';

const NOTE = {
  submitted: [C.amberBg, C.amberText, 'Bilgileriniz bize ulaştı, belgeleri kontrol ediyoruz. Bu sırada düzeltme yapabilirsiniz.'],
  verified: [C.mint, '#085041', '✓ Firma profiliniz sitede. Yeni bir proje teslim ettiğinizde buraya ekleyin.'],
};

// Кабинет: «О фирме» — лицензия и сданные проекты
export default function FirmPage() {
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [profile, setProfile] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data } = await getBrowserSupabase().auth.getSession();
      if (!data?.session) { router.replace('/gelistirici/giris'); return; }
      try {
        const r = await cabinetFetch('/api/gelistirici/profile');
        if (alive) { setMe(r); setProfile(profileToForm(r.data)); }
      } catch (err) {
        if (err.status === 401) router.replace('/gelistirici/giris'); else if (alive) setMessage(err.message);
      }
    })();
    return () => { alive = false; };
  }, [router]);

  async function send() {
    const errs = checkProfile(profile).errors;
    setErrors(errs); setMessage('');
    if (Object.keys(errs).length) {
      setMessage('Lütfen işaretli alanları kontrol edin.');
      setTimeout(() => document.querySelector('.lb-err')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
      return;
    }
    setBusy(true);
    try {
      await cabinetFetch('/api/gelistirici/profile', { method: 'POST', body: JSON.stringify({ profile }) });
      setMe({ ...me, status: 'submitted', note: null });
      window.scrollTo(0, 0);
    } catch (err) { setErrors(err.fields || {}); setMessage(err.message); } finally { setBusy(false); }
  }

  const note = me?.status === 'returned' ? ['#fef2f2', '#991b1b', <><b>Düzeltilmesi gereken:</b> {me.note}</>] : NOTE[me?.status];
  return (
    <CabinetLayout title="Firma profili" right={<Link href="/gelistirici" style={{ color: '#E1F5EE' }}>← Panel</Link>}>
      <div style={{ maxWidth: 680, margin: '0 auto', display: 'grid', gap: 14 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>{me?.firm || 'Firma profili'}</h1>
        {note && <div style={{ background: note[0], color: note[1], borderRadius: 12, padding: 14, fontSize: 14, lineHeight: 1.5 }}>{note[2]}</div>}
        {!profile && !message && <p style={{ color: C.muted }}>Yükleniyor…</p>}
        {profile && <ProfileFields profile={profile} offer={me.topAvailable} errors={errors} onChange={(p) => { setProfile(p); setErrors({}); setMessage(''); }}
          requestUpload={(body) => cabinetFetch('/api/gelistirici/profile/upload', { method: 'POST', body: JSON.stringify(body) })} />}
        {message && <div role="alert" style={{ color: C.danger, fontSize: 14, fontWeight: 600 }}>{message}</div>}
        {profile && <button type="button" disabled={busy} onClick={send} style={{ ...primaryBtn(busy), padding: '14px 18px', fontSize: 16 }}>{busy ? 'Gönderiliyor…' : 'Kontrole gönder'}</button>}
      </div>
    </CabinetLayout>
  );
}
