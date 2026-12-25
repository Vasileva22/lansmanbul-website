import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/admin/AdminLayout';
import { requireAdminPage } from '../../../lib/adminAuth';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';
import { DEVELOPER_FIELDS } from '../../../lib/adminFields';
import FirmProfilePanel from '../../../components/admin/FirmProfilePanel';

const inputStyle = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #cbd5e1', fontSize: 14, background: '#fff', fontFamily: 'inherit' };

function toValue(field, v) {
  if (v === null || v === undefined) return field.type === 'bool3' ? 'false' : '';
  if (field.type === 'bool3') return v ? 'true' : 'false';
  return String(v);
}

const ACCESS = { pending: ['Откроется после публикации проекта', '#92400e'], active: ['Вход открыт', '#047857'], rejected: ['Вход отклонён', '#b91c1c'] };
const smallBtn = (bg) => ({ padding: '8px 14px', borderRadius: 8, border: 'none', fontWeight: 700, fontSize: 13, color: '#fff', background: bg, cursor: 'pointer', fontFamily: 'inherit' });

// Входы в кабинет. Вход открывается сам: у новой фирмы сразу, у существующей — вместе с публикацией проекта. Кнопки здесь — запасные.
function MembersPanel({ developerId, members }) {
  const [rows, setRows] = useState(members);
  const [message, setMessage] = useState(null);
  async function setAccess(m, access) {
    setMessage(null);
    const res = await fetch(`/api/admin/developers/${developerId}/access`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: m.user_id, access }) });
    const json = await res.json().catch(() => ({}));
    if (res.status === 401) { window.location.href = '/admin/login'; return; }
    if (!res.ok) { setMessage(json.error || 'Не удалось сохранить'); return; }
    setRows((r) => r.map((x) => (x.user_id === m.user_id ? { ...x, access_status: json.access } : x)));
  }
  const waiting = rows.some((m) => m.access_status === 'pending');
  return (
    <section style={{ background: waiting ? '#fffbeb' : '#fff', border: `1px solid ${waiting ? '#fde68a' : '#e5e7eb'}`, borderRadius: 14, padding: 16, marginBottom: 16, fontSize: 14 }}>
      <b>Вход в кабинет застройщика</b>
      {rows.map((m) => {
        const [label, color] = ACCESS[m.access_status] || ACCESS.active;
        return (
          <div key={m.user_id} style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', padding: '10px 0', borderTop: '1px solid #f1f5f9', marginTop: 8 }}>
            <div style={{ lineHeight: 1.5 }}>
              {m.contact_name || '—'}{m.contact_title ? `, ${m.contact_title}` : ''} · {m.phone || '—'} · {m.email || '—'}
              {!m.email_confirmed && <span style={{ color: '#92400e' }}> (почту ещё не подтвердил)</span>}
              <div style={{ fontSize: 12, color: '#64748b' }}>
                {m.via_onay ? <>Завёл после отправки проекта по ссылке{m.project ? <> · <Link href={`/admin/projects/${m.project.id}`} style={{ color: '#064e3b' }}>{m.project.name}</Link></> : null}</> : 'Регистрация через кабинет'}
                {' · '}<b style={{ color }}>{label}</b>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {m.access_status !== 'active' && <button type="button" onClick={() => setAccess(m, 'active')} style={smallBtn('#064e3b')}>Открыть доступ</button>}
              {m.access_status === 'pending' && <button type="button" onClick={() => setAccess(m, 'rejected')} style={smallBtn('#b91c1c')}>Отклонить</button>}
              {m.access_status === 'active' && m.via_onay && <button type="button" onClick={() => setAccess(m, 'rejected')} style={{ ...smallBtn('#fff'), color: '#b91c1c', border: '1px solid #fecaca' }}>Закрыть доступ</button>}
            </div>
          </div>
        );
      })}
      {message && <div style={{ color: '#dc2626', marginTop: 6 }}>{message}</div>}
      <div style={{ marginTop: 6, color: '#92400e' }}>Отдельно открывать вход не нужно: он откроется, когда вы опубликуете проект. Если открываете вручную, проверьте vergi no на ivd.gib.gov.tr (Vergi Kimlik Numarası Sorgulama) и что телефон совпадает с номером фирмы. Открытый вход видит все проекты фирмы, а правки уже опубликованных проектов выходят сразу. Значок «Belgeleri kontrol edildi» включается ниже, в «Профиле доверия».</div>
    </section>
  );
}

export default function EditDeveloper({ developer, isNew, members = [], profile = null, docs = {}, liveProjects = [] }) {
  const router = useRouter();
  const [values, setValues] = useState(Object.fromEntries(DEVELOPER_FIELDS.map((f) => [f.key, toValue(f, developer?.[f.key])])));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    setSaving(true); setErrors({}); setMessage(null);
    try {
      const res = await fetch(`/api/admin/developers/${isNew ? 'new' : developer.id}`, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) { window.location.href = '/admin/login'; return; }
      if (!res.ok) { setErrors(json.fields || {}); throw new Error(json.error || 'Не удалось сохранить'); }
      if (isNew) { router.replace(`/admin/developers/${json.id}`); return; }
      setMessage({ ok: true, text: 'Сохранено' });
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title={isNew ? 'Новый застройщик' : developer.name}>
      <form onSubmit={save}>
        <Link href="/admin/developers" style={{ color: '#64748b', fontSize: 13, textDecoration: 'none' }}>← Все застройщики</Link>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '6px 0 18px' }}>{isNew ? 'Новый застройщик' : values.name}</h1>

        {members.length > 0 && <MembersPanel developerId={developer.id} members={members} />}

        <section style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, padding: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            {DEVELOPER_FIELDS.map((f) => (
              <div key={f.key} style={{ gridColumn: f.type === 'textarea' ? '1 / -1' : undefined }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                  {f.label}{f.required && <span style={{ color: '#dc2626' }}> *</span>}
                </label>
                {f.type === 'textarea' ? (
                  <textarea rows={4} value={values[f.key]} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} />
                ) : f.type === 'bool3' || f.type === 'select' ? (
                  <select value={values[f.key]} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} style={inputStyle}>
                    {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input value={values[f.key]} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} style={{ ...inputStyle, borderColor: errors[f.key] ? '#dc2626' : '#cbd5e1' }} />
                )}
                {errors[f.key] ? <div style={{ fontSize: 12, color: '#dc2626', marginTop: 4 }}>{errors[f.key]}</div>
                  : f.hint && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{f.hint}</div>}
              </div>
            ))}
          </div>
        </section>

        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
          <button type="submit" disabled={saving} style={{ padding: '12px 26px', borderRadius: 10, border: 'none', fontWeight: 700, fontSize: 15, color: '#fff', background: saving ? '#94a3b8' : '#064e3b', cursor: saving ? 'default' : 'pointer' }}>
            {saving ? 'Сохраняю…' : isNew ? 'Создать' : 'Сохранить'}
          </button>
          {message && <span style={{ fontSize: 14, fontWeight: 600, color: message.ok ? '#059669' : '#dc2626' }}>{message.text}</span>}
        </div>
      </form>
      {!isNew && <div style={{ marginTop: 22 }}><FirmProfilePanel developerId={developer.id} row={profile} docs={docs} projects={liveProjects} /></div>}
    </AdminLayout>
  );
}

export async function getServerSideProps(context) {
  const redirect = requireAdminPage(context);
  if (redirect) return redirect;
  if (context.params.id === 'new') return { props: { developer: null, isNew: true } };

  const id = Number(context.params.id);
  if (!Number.isInteger(id)) return { notFound: true };
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from('developers').select('*').eq('id', id).single();
  if (!data) return { notFound: true };
  const { data: memberRows } = await supabase.from('developer_members').select('user_id, contact_name, contact_title, phone, access_status, approval:project_approvals(property:properties(id, name))').eq('developer_id', id);
  const members = [];
  for (const m of memberRows || []) {
    const { data: u } = await supabase.auth.admin.getUserById(m.user_id);
    members.push({
      user_id: m.user_id, contact_name: m.contact_name, contact_title: m.contact_title, phone: m.phone, email: u?.user?.email || null,
      email_confirmed: Boolean(u?.user?.email_confirmed_at), access_status: m.access_status, via_onay: Boolean(m.approval), project: m.approval?.property || null,
    });
  }
  // Профиль доверия: документы открываем временными ссылками
  const { data: profile } = await supabase.from('developer_profiles').select('status, data, published, admin_note, top_used_at').eq('developer_id', id).maybeSingle();
  const paths = [profile?.data?.license_doc, ...(profile?.data?.projects || []).map((p) => p.doc)].filter(Boolean);
  const { data: signed } = paths.length ? await supabase.storage.from('documents').createSignedUrls(paths, 3600) : { data: [] };
  const docs = Object.fromEntries((signed || []).filter((s) => s.signedUrl).map((s) => [s.path, s.signedUrl]));
  const { data: liveProjects } = await supabase.from('properties').select('id, name').eq('developer_id', id).eq('listing_status', 'confirmed').order('id', { ascending: false });
  return { props: { developer: data, isNew: false, members, profile: profile || null, docs, liveProjects: liveProjects || [] } };
}
