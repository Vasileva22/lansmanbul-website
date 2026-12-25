import { useState } from 'react';
import { ContactFields } from '../components/cabinet/ui';
import CabinetReviewPanel from '../components/admin/CabinetReviewPanel';
import CabinetLayout from '../components/cabinet/CabinetLayout';
export default function K() {
  const [v, setV] = useState({ contact_phone: '', contact_whatsapp: '' });
  return <CabinetLayout title="kadr" narrow><div style={{ display: 'grid', gap: 14, background: '#fff', padding: 18, borderRadius: 16, marginBottom: 20 }}><ContactFields required phone={v.contact_phone} whatsapp={v.contact_whatsapp} onChange={(x) => setV((o) => ({ ...o, ...x }))} /><pre id="out">{JSON.stringify(v)}</pre></div>
    <CabinetReviewPanel projectId={0} status="in_review" dirty={false} cabinet={{ developer: { id: 1, name: 'Örnek İnşaat', account_status: 'pending', tax_number: '0000000000' }, claim: { id: 328, name: 'NEVALİFE ALACAATLI' }, submitted_at: '2026-12-25T10:00:00Z', photo_rights_confirmed_at: '2026-12-25T10:00:00Z', latitude: 39.9, longitude: 32.8, photos: [], construction: [], log: [], permitUrl: null }} /></CabinetLayout>;
}
