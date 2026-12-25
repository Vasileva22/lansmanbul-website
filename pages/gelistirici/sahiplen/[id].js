import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import CabinetLayout, { C, primaryBtn } from '../../../components/cabinet/CabinetLayout';
import { getBrowserSupabase, cabinetFetch } from '../../../lib/supabaseBrowser';

const WA = '905459418536';

// «Bu proje benim»: застройщик заполняет страницу своего проекта; на сайт она выходит после публикации администратором
export default function ClaimProject() {
  const router = useRouter();
  const id = Number(router.query.id);
  const [project, setProject] = useState(null);
  const [session, setSession] = useState(undefined); // undefined = ещё проверяем
  const [state, setState] = useState({ busy: false, error: '' });

  useEffect(() => {
    if (!router.isReady || !Number.isInteger(id)) return;
    fetch(`/api/catalog?ids=${id}`).then((r) => r.json()).then((rows) => setProject(rows?.[0] || false)).catch(() => setProject(false));
    getBrowserSupabase().auth.getSession().then(({ data }) => setSession(data?.session || null));
  }, [router.isReady, id]);

  // Создаёт черновик по справочной карточке (или открывает начатый) и сразу ведёт заполнять
  async function start() {
    setState({ busy: true, error: '' });
    try {
      const { draft_id: draftId } = await cabinetFetch('/api/gelistirici/claims', { method: 'POST', body: JSON.stringify({ property_id: id }) });
      router.push(`/gelistirici/proje/${draftId}`);
    } catch (err) {
      if (err.status === 401) { router.replace(`/gelistirici/giris?proje=${id}`); return; }
      setState({ busy: false, error: err.message });
    }
  }

  const name = project?.testproje || 'Proje';
  const place = project?.['İlçe/Semt'] || '';
  const wa = `https://wa.me/${WA}?text=${encodeURIComponent(`Merhaba, lansmanbul.com'daki "${name}" projesinin yetkilisiyim.`)}`;
  const card = { background: '#fff', border: `1px solid ${C.line}`, borderRadius: 16, padding: 24, display: 'grid', gap: 16 };

  if (project === false) {
    return <CabinetLayout title="Proje" narrow><div style={card}><p>Proje bulunamadı.</p><Link href="/">← Siteye dön</Link></div></CabinetLayout>;
  }

  const steps = [
    ['Ücretsiz kayıt olun', 'Hesabınız varsa giriş yapın.'],
    ['Bilgileri doldurun', 'Fiyat, fotoğraf ve ödeme koşullarını ekleyip gönderin.'],
    ['Projeniz yayınlansın', 'Genellikle 1 iş günü içinde kontrol edip yayınlarız.'],
  ];

  return (
    <CabinetLayout title="Projeyi sahiplen" narrow right={session ? <Link href="/gelistirici" style={{ color: '#e7d3a7' }}>Panelim</Link> : <Link href={`/gelistirici/giris?proje=${id || ''}`} style={{ color: '#e7d3a7' }}>Giriş yap</Link>}>
      <div style={card}>
        <div>
          <div style={{ fontSize: 13, color: C.muted }}>Projenin sahibi misiniz?</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: '4px 0 2px' }}>{project ? name : '…'}</h1>
          {place && <div style={{ fontSize: 14, color: C.muted }}>{place}</div>}
        </div>

        <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 12 }}>
          {steps.map(([t, d], i) => (
            <li key={t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span aria-hidden="true" style={{ flex: 'none', width: 28, height: 28, borderRadius: 999, background: C.mint, color: '#085041', fontWeight: 800, fontSize: 14, display: 'grid', placeItems: 'center' }}>{i + 1}</span>
              <span style={{ fontSize: 14, lineHeight: 1.5, color: C.muted }}><b style={{ display: 'block', fontSize: 15, color: '#0f172a' }}>{t}</b>{d}</span>
            </li>
          ))}
        </ol>
        <p style={{ margin: 0, fontSize: 14, color: C.muted, lineHeight: 1.5 }}>Ücretsizdir; alıcıdan veya sizden komisyon almayız.</p>

        {state.error && <div className="lb-err" style={{ color: C.danger, fontSize: 14 }}>{state.error}</div>}
        {session === undefined ? (
          <p style={{ color: C.muted, margin: 0 }}>Yükleniyor…</p>
        ) : session ? (
          <button type="button" disabled={state.busy || !project} onClick={start} style={primaryBtn(state.busy || !project)}>
            {state.busy ? 'Açılıyor…' : 'Bilgileri doldurmaya başla'}
          </button>
        ) : (
          <>
            <Link href={`/gelistirici/kayit?proje=${id}`} style={primaryBtn(false)}>Ücretsiz kayıt ol</Link>
            <div style={{ textAlign: 'center', fontSize: 14 }}>
              Hesabınız var mı? <Link href={`/gelistirici/giris?proje=${id}`} style={{ color: C.green, fontWeight: 700 }}>Giriş yapın</Link>
            </div>
          </>
        )}

        <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 12, fontSize: 13, color: C.muted, textAlign: 'center' }}>
          Kayıt olmak istemiyor musunuz? <a href={wa} target="_blank" rel="noopener noreferrer" style={{ color: C.green, fontWeight: 700 }}>WhatsApp ile yazın</a>
        </div>
      </div>
    </CabinetLayout>
  );
}
