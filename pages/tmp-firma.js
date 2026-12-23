// ВРЕМЕННО: новые экраны на выдуманных данных. В main не мержить.
import { useRouter } from 'next/router';
import OnayWizard from '../components/onay/OnayWizard';
import AdminLayout from '../components/admin/AdminLayout';
import CabinetLayout, { C } from '../components/cabinet/CabinetLayout';
import FirmProfilePanel from '../components/admin/FirmProfilePanel';
import { FirmProfileCard } from './gelistirici/index';

const data = { license_no: '0061234567890', license_doc: 'a', founded_year: 2009, projects: [{ name: 'ÖRNEK Konutları 1', place: 'Sincan, Yenikent', year: 2023, units: 24, doc: 'b' }, { name: 'ÖRNEK Park Evleri', place: 'Etimesgut, Eryaman', year: 2020, units: 36, doc: 'c' }] };
const project = { id: 1, name: 'ÖRNEK Yaşam Evleri', developer: { name: 'ÖRNEK Yapı' }, listing_kind: 'project' };
const edits = { name: 'ÖRNEK Yaşam Evleri', property_type: 'daire', project_status: 'Devam ediyor', construction_stage: 'temel', delivery_year: '2028', delivery_month: '6', district: 'Sincan', neighborhood: 'Yenikent', address: '', latitude: null, longitude: null, block_count: '', floor_count: '5', unit_count: '20', description: '', amenities: [], features: '', layouts: [{ rooms: '2+1', area: '95', price: '3.250.000', status: 'satista' }], down_payment_percent: '', installment_months: '', interest_free: false, contact_whatsapp: '05000000000' };

const reviews = [
  { n: 'A. K.', p: 'ÖRNEK Konutları 1 · 2023', s: 5, x: 'Daire söz verilen tarihte teslim edildi. Mutfak dolabındaki küçük bir kusuru bir hafta içinde düzelttiler.' },
  { n: 'M. T.', p: 'ÖRNEK Park Evleri · 2020', s: 3, x: 'Bina sağlam, dairemizden memnunuz. Teslim dört ay gecikti, otoparkın bitmesini de bekledik.', r: 'Gecikme için özür dileriz. Otopark 2020 sonunda tamamlandı.' },
];
function Reviews() {
  return (
    <div style={{ background: C.bg, minHeight: '100vh', padding: 16, fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#0f172a' }}>
      <div style={{ maxWidth: 680, margin: '0 auto', background: '#fff', border: `1px solid ${C.line}`, borderRadius: 16, padding: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Daire sahiplerinin yorumları</h2>
        <p style={{ margin: '6px 0 14px', fontSize: 14, color: C.muted }}><b style={{ color: '#0f172a' }}>4,0</b> · 2 yorum · Yalnızca bu firmadan daire alanlar yazabilir</p>
        {reviews.map((r) => (
          <div key={r.n} style={{ borderTop: `1px solid ${C.line}`, padding: '14px 0', fontSize: 14, lineHeight: 1.55 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><b>{r.n}</b><span aria-label={`${r.s} / 5`} style={{ color: '#b8860b', letterSpacing: 1 }}>{'★'.repeat(r.s)}<span style={{ color: '#d6dedc' }}>{'★'.repeat(5 - r.s)}</span></span></div>
            <div style={{ fontSize: 12.5, color: C.muted, margin: '2px 0 6px' }}><span style={{ color: C.green, fontWeight: 700 }}>✓ Satın aldığı doğrulandı</span> · {r.p}</div>
            <div>{r.x}</div>
            {r.r && <div style={{ background: '#f6f7f5', borderRadius: 10, padding: '10px 12px', marginTop: 10, fontSize: 13.5 }}><b>ÖRNEK Yapı’nın yanıtı</b><br />{r.r}</div>}
          </div>
        ))}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', borderTop: `1px solid ${C.line}`, paddingTop: 14, alignItems: 'center' }}>
          <span style={{ border: `1.5px solid ${C.green}`, color: C.green, fontWeight: 700, fontSize: 14, borderRadius: 10, padding: '10px 14px' }}>Yorum yaz</span>
          <span style={{ fontSize: 13, color: C.muted, textDecoration: 'underline' }}>Yorum kuralları</span>
        </div>
      </div>
    </div>
  );
}

export default function Tmp() {
  const { query, isReady } = useRouter();
  if (!isReady) return null;
  if (query.v === 'reviews') return <Reviews />;
  if (query.v === 'admin') return <AdminLayout title="Örnek"><h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 16px' }}>ÖRNEK Yapı</h1><FirmProfilePanel developerId={0} row={{ status: 'submitted', data, published: null, top_used_at: null }} docs={{ a: '#a', b: '#b', c: '#c' }} projects={[{ id: 1, name: 'ÖRNEK Yaşam Evleri' }]} /></AdminLayout>;
  if (query.v === 'cabinet') return <CabinetLayout title="Panel"><h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 16px' }}>ÖRNEK Yapı</h1><FirmProfileCard profile={null} /><FirmProfileCard profile={{ status: 'submitted' }} /><FirmProfileCard profile={{ status: 'returned' }} /></CabinetLayout>;
  return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#0f172a' }}>
      <header style={{ background: C.dark, color: '#fff', padding: '14px 16px' }}><div style={{ maxWidth: 680, margin: '0 auto', fontWeight: 800, fontSize: 17 }}>LANSMAN<span style={{ color: '#e7d3a7' }}>BUL</span></div></header>
      <main style={{ maxWidth: 680, margin: '0 auto', padding: '20px 16px 40px' }}><OnayWizard token="demo" project={project} draft initialEdits={edits} initialPhotos={[]} renderDone={() => null} /></main>
    </div>
  );
}
export function getServerSideProps() { return process.env.VERCEL_ENV === 'production' ? { notFound: true } : { props: {} }; }
