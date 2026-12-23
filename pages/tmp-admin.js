// ВРЕМЕННО: вид админки на выдуманных данных. В main не мержить.
import { useRouter } from 'next/router';
import ApprovalPanel from '../components/admin/ApprovalPanel';
import AdminLayout from '../components/admin/AdminLayout';
import AdminHome from './admin/index';
const svg = (h, t) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280"><rect width="400" height="280" fill="hsl(${h},35%,62%)"/><rect x="${90 + h / 4}" y="60" width="130" height="220" fill="#ffffffaa"/></svg>`)}`;
const approval = { id: 1, token: 'x', status: 'approved', sent_to_phone: '0532 000 00 01', sent_at: '2026-12-23T10:00:00Z', opened_at: '2026-12-23T10:20:00Z', decided_at: '2026-12-23T10:35:00Z', approver_name: 'Örnek Kişi', approver_title: 'Satış müdürü', company_name: 'ÖRNEK Yapı', tax_number: '0000000000', approver_phone: '0532 000 00 02', allow_photos: true, allow_prices: true, permit_status: 'yok', pending_whatsapp: '905320000002', hold_reason: null, photos: [svg(20), svg(120), svg(200), svg(280)], edits: { name: 'ÖRNEK Evleri', project_status: 'Devam ediyor', district: 'Sincan', neighborhood: 'Yenikent', delivery_year: 2028, delivery_month: 6, down_payment_percent: 30, installment_months: 24, interest_free: true, contact_whatsapp: '905320000002', amenities: ['Asansör', 'Otopark'], latitude: 39.97, longitude: 32.58, layouts: [{ rooms: '2+1', area: 95, price: 3250000, status: 'satista' }, { rooms: '3+1', area: 130, price: 4100000, status: 'satista' }] } };
const P = (id, name, listing_status, ap, extra = {}) => ({ id, name, district: 'Sincan', neighborhood: 'Yenikent', listing_status, price_min: null, delivery_year: 2028, delivery_month: null, source_name: null, approval_status: ap?.status || null, approval: ap || null, ...extra });
const projects = [P(903, 'ÖRNEK Evleri', 'in_review', { status: 'approved' }), P(902, 'ÖRNEK Konakları', 'in_review', null, { neighborhood: 'Törekent', price_min: 3900000 }), P(901, 'ÖRNEK Park', 'pending_approval', { status: 'needs_changes' }), P(900, 'ÖRNEK Yaşam', 'confirmed', { status: 'published' }), P(899, 'ÖRNEK Vadi', 'draft', null)];
export default function Tmp() {
  const { query, isReady } = useRouter();
  if (!isReady) return null;
  if (query.v === 'list') return <AdminHome projects={projects} />;
  return <AdminLayout title="Örnek"><h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 16px' }}>ÖRNEK Evleri</h1><ApprovalPanel projectId={1} projectName="ÖRNEK Evleri" approvals={[approval]} origin="https://ornek" draft status="in_review" /></AdminLayout>;
}
