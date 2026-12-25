import Head from 'next/head';
import OnayWizard from '../../components/onay/OnayWizard';
import AccountOffer from '../../components/onay/AccountOffer';
import { C, primaryBtn } from '../../components/cabinet/CabinetLayout';
import { fmtMoney, fmtPhone } from '../../components/cabinet/ui';
import { getSupabaseAdmin } from '../../lib/supabaseAdmin';
import { MAX_PHOTOS } from '../../lib/cabinetProject';
import { cleanRooms } from '../../lib/onayForm';
import { guessAmenities } from '../../lib/filters';
import { isDraftRow } from '../../lib/approvals';
import { isPublicRow } from '../../lib/visibility';
import { approvalForAccount } from '../../lib/onayServer';

function Shell({ children }) {
  return (
    <>
      <Head>
        <title>Proje onayı · LansmanBul</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div style={{ minHeight: '100vh', background: C.bg, fontFamily: 'inherit', color: '#0f172a' }}>
        <header style={{ background: C.dark, color: '#fff', padding: '14px 16px' }}>
          <div style={{ maxWidth: 680, margin: '0 auto', fontWeight: 800, fontSize: 17 }}>
            LANSMAN<span style={{ color: '#e7d3a7' }}>BUL</span>
            <span style={{ fontWeight: 500, fontSize: 13, opacity: 0.8, marginLeft: 10 }}>Proje onayı</span>
          </div>
        </header>
        <main style={{ maxWidth: 680, margin: '0 auto', padding: '20px 16px 40px' }}>{children}</main>
      </div>
    </>
  );
}

function Message({ title, text, href, ok }) {
  return (
    <div style={{ background: '#fff', borderRadius: 16, padding: '32px 20px', textAlign: 'center', border: `1px solid ${C.line}` }}>
      {ok && <div aria-hidden="true" style={{ width: 56, height: 56, borderRadius: '50%', background: C.mint, color: C.green, fontSize: 28, fontWeight: 800, lineHeight: '56px', margin: '0 auto 14px' }}>✓</div>}
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 10px' }}>{title}</h1>
      <p style={{ color: C.muted, margin: 0, lineHeight: 1.6 }}>{text}</p>
      {href && <a href={href} style={{ ...primaryBtn(false), marginTop: 20, padding: '14px 22px' }}>Projemi sitede gör →</a>}
    </div>
  );
}

const MESSAGES = {
  invalid: { title: 'Bağlantı geçersiz', text: 'Bu onay bağlantısı bulunamadı. Lütfen size gönderilen bağlantıyı kontrol edin veya bizimle iletişime geçin.' },
  used: { title: 'Bu bağlantı kullanıldı', text: 'Bu proje için yanıtınız daha önce kaydedildi. Değişiklik için bizimle WhatsApp üzerinden iletişime geçebilirsiniz.' },
  live: { title: 'Projeniz yayında', text: 'Bu bağlantıyla projeniz yayınlandı. Fiyat değişikliği veya düzeltme için bize WhatsApp üzerinden yazabilirsiniz.', ok: true },
  expired: { title: 'Bağlantının süresi doldu', text: 'Yeni bir onay bağlantısı için bizimle iletişime geçin.' },
  approved: { title: 'Projeniz kontrole gönderildi', text: 'Teşekkürler, bilgileriniz bize ulaştı. Kontrol ettikten sonra projenizi yayınlayacağız. Yayına girdiğinde bu bağlantıda görürsünüz.', ok: true },
  needs_changes: { title: 'Mesajınız alındı', text: 'Belirttiğiniz değişiklikleri yapıp size yeni bir bağlantı göndereceğiz.', ok: true },
  rejected: { title: 'Talebiniz alındı', text: 'Projeniz LansmanBul\'da yayınlanmayacak. Fikrinizi değiştirirseniz bize her zaman yazabilirsiniz.' },
};

export default function ApprovalPage({ state, projectId, account = null, ...props }) {
  // После отправки проекта — предложение завести вход в кабинет
  const offer = account ? <AccountOffer token={account.token} hasAccount={account.hasAccount} /> : null;
  if (state !== 'ok') return <Shell><Message {...MESSAGES[state]} href={state === 'live' ? `/properties/${projectId}` : null} />{offer}</Shell>;
  return (
    <Shell>
      <OnayWizard {...props}
        renderDone={(r) => (
          <>
            <Message {...MESSAGES[r.status]} />
            {r.status === 'approved' && <AccountOffer token={props.token} hasAccount={false} />}
          </>
        )} />
    </Shell>
  );
}

// Данные фирмы из прошлой отправки (тот же телефон или та же фирма): следующий проект заполнять не нужно
async function previousFirm(supabase, approval, row) {
  const pick = (a) => ({
    company_name: a?.company_name || row.developer?.name || '', tax_number: row.developer?.tax_number || a?.tax_number || '',
    approver_name: a?.approver_name || '', approver_title: a?.approver_title || '', approver_phone: a?.approver_phone || '',
  });
  const ors = [];
  if (approval.sent_to_phone) ors.push(`sent_to_phone.eq.${approval.sent_to_phone.replace(/[^\d+]/g, '')}`);
  if (row.developer_id) {
    const { data: own } = await supabase.from('properties').select('id').eq('developer_id', row.developer_id).limit(200);
    const ids = (own || []).map((p) => p.id).filter((id) => id !== row.id);
    if (ids.length) ors.push(`property_id.in.(${ids.join(',')})`);
  }
  if (!ors.length) return pick(null);
  const { data } = await supabase.from('project_approvals').select('company_name, tax_number, approver_name, approver_title, approver_phone')
    .neq('id', approval.id).in('status', ['approved', 'published']).not('company_name', 'is', null)
    .or(ors.join(',')).order('decided_at', { ascending: false }).limit(1);
  return pick(data?.[0]);
}

export async function getServerSideProps(context) {
  const token = String(context.params.token || '');
  const only = (state, extra = {}) => ({ props: { state, ...extra } });
  // адрес страницы — это ключ: не кэшируем
  context.res.setHeader('Cache-Control', 'private, no-store');
  if (!/^[a-f0-9]{32,64}$/.test(token)) return only('invalid');

  const supabase = getSupabaseAdmin();
  const { data: approval } = await supabase.from('project_approvals').select('id, property_id, status, expires_at, sent_to_phone').eq('token', token).single();
  if (!approval) return only('invalid');

  const { data: row } = await supabase
    .from('properties')
    .select('id, name, property_type, project_status, construction_stage, stage_updated_at, delivery_year, delivery_month, city, district, neighborhood, address, latitude, longitude, block_count, floor_count, unit_count, description, layouts, down_payment_percent, installment_months, interest_free, contact_phone, contact_whatsapp, listing_kind, listing_status, created_via, has_building_permit, amenities, features, property_images(image_url, Construction), developer_id, developer:developers(name, tax_number, is_verified, profile:developer_profiles(status, top_used_at))')
    .eq('id', approval.property_id)
    .single();
  if (!row) return only('invalid');
  // Проект уже отправлен: показываем, что с ним, и предлагаем вход в кабинет
  const acc = ['approved', 'published'].includes(approval.status) ? await approvalForAccount(supabase, token) : null;
  const account = acc && !acc.error ? { token, hasAccount: acc.hasAccount } : null;
  if (approval.status === 'published' && row.listing_status === 'confirmed' && isPublicRow(row)) return only('live', { projectId: row.id, account });
  if (approval.status === 'approved') return only('approved', { account }); // отправил, ждёт администратора
  if (!['sent', 'opened'].includes(approval.status)) return only('used');
  if (new Date(approval.expires_at) < new Date()) return only('expired');

  if (approval.status === 'sent') {
    await supabase.from('project_approvals').update({ status: 'opened', opened_at: new Date().toISOString() }).eq('id', approval.id);
  }

  const initialFirm = await previousFirm(supabase, approval, row);
  const { property_images: images, developer_id: _dev, ...project } = row;
  const firmProfile = project.developer?.profile || null;
  if (project.developer) project.developer = { name: project.developer.name, is_verified: project.developer.is_verified };
  // vergi no не уходит в карточку предпросмотра — только в форму фирмы
  const str = (v) => (v === null || v === undefined ? '' : String(v));
  const isUrl = (u) => typeof u === 'string' && /^https?:\/\//.test(u);
  const layouts = (Array.isArray(row.layouts) ? row.layouts : []).map((l) => ({
    rooms: cleanRooms(l?.rooms),
    area: str(l?.area || ''),
    price: fmtMoney(l?.price),
    status: l?.status === 'tukendi' || l?.status === 'sold' ? 'tukendi' : 'satista',
  }));
  return {
    props: {
      state: 'ok',
      token,
      project,
      draft: isDraftRow(row),
      askProfile: !['submitted', 'verified'].includes(firmProfile?.status),
      topAvailable: !firmProfile?.top_used_at,
      initialFirm,
      initialPhotos: Array.from(new Set((images || []).flatMap((i) => [...(i.image_url || []), ...(i.Construction || [])]).filter(isUrl))).slice(0, MAX_PHOTOS),
      initialEdits: {
        name: str(row.name), property_type: str(row.property_type) || 'daire', project_status: str(row.project_status), construction_stage: str(row.construction_stage),
        delivery_year: str(row.delivery_year), delivery_month: str(row.delivery_month),
        district: str(row.district), neighborhood: str(row.neighborhood), address: str(row.address),
        latitude: null, longitude: null, // точку застройщик подтверждает сам; пустая — ничего не меняем
        block_count: str(row.block_count), floor_count: str(row.floor_count), unit_count: str(row.unit_count),
        description: str(row.description),
        amenities: Array.isArray(row.amenities) ? row.amenities : guessAmenities(row.features), features: str(row.features),
        layouts: layouts.length ? layouts : [{ rooms: '', area: '', price: '', status: 'satista' }],
        down_payment_percent: str(row.down_payment_percent), installment_months: str(row.installment_months),
        interest_free: row.interest_free === true, contact_phone: fmtPhone(row.contact_phone || row.contact_whatsapp), contact_whatsapp: fmtPhone(row.contact_whatsapp),
      },
    },
  };
}
