// ВРЕМЕННО: вид блока админки на выдуманных данных. В main не попадает.
import ApprovalPanel from '../components/admin/ApprovalPanel';
const base = { id: 0, token: 'x', sent_to_phone: '0532 000 00 00', sent_at: '2026-12-22T10:00:00Z', opened_at: '2026-12-22T11:00:00Z', decided_at: '2026-12-22T11:20:00Z', approver_name: 'Test Kişi', approver_title: 'Satış müdürü', company_name: 'TEST Firma', tax_number: '0000000019', approver_phone: '0532 000 00 01', allow_photos: true, allow_prices: true, permit_status: 'var', permit_number: 'TEST-2026/1', permit_date: '2026-05-12', permit_authority: 'Test Belediyesi', self_published: true, edits: { name: 'TEST Deneme Evleri', district: 'Etimesgut', neighborhood: 'Eryaman', delivery_year: 2027, layouts: [{ rooms: '2+1', area: 110, price: 4850000 }, { rooms: '3+1', area: 145, price: null }] } };
export default function P() {
  const show = (a, status) => <div style={{ marginBottom: 30 }}><ApprovalPanel projectId={0} projectName="TEST" approvals={[a]} origin="" status={status} /></div>;
  return <div style={{ maxWidth: 1000, margin: '20px auto', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
    {show({ ...base, status: 'published', pending_whatsapp: '905320000001' }, 'confirmed')}
    {show({ ...base, status: 'published', reviewed_at: '2026-12-22T12:00:00Z' }, 'in_review')}
    {show({ ...base, status: 'approved', self_published: false, hold_reason: 'Vergi no не совпадает с фирмой, за которой закреплён проект' }, 'pending_approval')}
  </div>;
}
export function getServerSideProps() { return process.env.VERCEL_ENV !== 'production' ? { props: {} } : { notFound: true }; }
