import { useState } from 'react';
import { APPROVAL_STATUS_LABELS, approvalMessage, whatsappLink } from '../../lib/approvals';

const box = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, padding: 20, marginBottom: 16 };
const btn = (bg) => ({ padding: '10px 16px', borderRadius: 10, border: 'none', background: bg, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', textDecoration: 'none', display: 'inline-block' });

function fmt(iso) {
  return iso ? new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
}

// Блок «Одобрение застройщика» на странице проекта в админке
const EDIT_LABELS = { name: 'Название', project_status: 'Статус продаж', district: 'Район', neighborhood: 'Микрорайон', address: 'Адрес', unit_count: 'Квартир', delivery_year: 'Год сдачи', delivery_month: 'Месяц сдачи', down_payment_percent: 'Взнос, %', installment_months: 'Рассрочка, мес.', interest_free: 'Без процентов', contact_whatsapp: 'WhatsApp' };

// Что застройщик поправил на странице /onay — применится при публикации
function EditsSummary({ edits, published }) {
  if (!edits) return null;
  const rows = Object.entries(EDIT_LABELS).filter(([k]) => k in edits).map(([k, l]) => [l, edits[k] === true ? 'да' : edits[k] === false ? 'нет' : edits[k] ?? '—']);
  return (
    <div style={{ gridColumn: '1 / -1', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 10 }}>
      <b>{published ? 'Данные, которые подтвердил застройщик:' : 'Данные от застройщика (применятся при публикации):'}</b>
      {Array.isArray(edits.layouts) && (
        <div style={{ marginTop: 6 }}>
          {edits.layouts.map((l, i) => (
            <div key={i}>{l.rooms} · {l.area} м² · {l.price ? Number(l.price).toLocaleString('tr-TR') + ' ₺' : 'без цены'}{l.status === 'tukendi' ? ' · продано' : ''}</div>
          ))}
        </div>
      )}
      {rows.length > 0 && <div style={{ marginTop: 6 }}>{rows.map(([l, v]) => `${l}: ${v}`).join(' · ')}</div>}
    </div>
  );
}

export default function ApprovalPanel({ projectId, projectName, approvals: initial, origin, onLinkCreated, draft = false, status, defaultPhone = '' }) {
  const [approvals, setApprovals] = useState(initial || []);
  const [phone, setPhone] = useState(defaultPhone);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false); // двухшаговое подтверждение вместо системного окна

  const latest = approvals[0];
  const latestUrl = latest ? `${origin}/onay/${latest.token}` : '';
  const text = latest ? approvalMessage(projectName, latestUrl, { draft }) : '';
  const active = latest && ['sent', 'opened'].includes(latest.status);

  async function createLink() {
    setBusy(true); setError('');
    try {
      const res = await fetch(`/api/admin/projects/${projectId}/approvals`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка');
      onLinkCreated && onLinkCreated();
      setApprovals([json.approval, ...approvals.map((a) => (['sent', 'opened'].includes(a.status) ? { ...a, status: 'expired' } : a))]);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  async function publish(id) {
    if (!confirmPublish) { setConfirmPublish(true); return; }
    setBusy(true); setError('');
    try {
      const res = await fetch(`/api/admin/approvals/${id}/publish`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка');
      window.location.reload();
    } catch (e) { setError(e.message); setBusy(false); }
  }

  // Проект, который застройщик опубликовал сам: скрыть, вернуть, отметить проверенным, принять номер
  async function moderate(action) {
    setBusy(true); setError('');
    try {
      const res = await fetch(`/api/admin/approvals/${latest.id}/moderate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка');
      window.location.reload();
    } catch (e) { setError(e.message); setBusy(false); }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* браузер не дал доступ к буферу */ }
  }

  return (
    <section style={box}>
      <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 6px', color: '#064e3b' }}>Одобрение застройщика</h2>
      <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 14px' }}>
        Застройщик открывает закрытую ссылку, по шагам проверяет проект, цены и фото, вводит данные фирмы и сам публикует. Проект сразу появляется на сайте.
        {draft && <b> Это закрытый черновик — на сайте его не видно до публикации.</b>}
      </p>

      {latest && (
        <div style={{ background: '#f8fafc', borderRadius: 10, padding: 14, marginBottom: 14, fontSize: 14 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
            <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700, color: '#fff', background: (APPROVAL_STATUS_LABELS[latest.status] || {}).color }}>
              {(APPROVAL_STATUS_LABELS[latest.status] || {}).label || latest.status}
            </span>
            <span style={{ color: '#64748b', fontSize: 12 }}>создана {fmt(latest.sent_at)}{latest.opened_at ? ` · открыта ${fmt(latest.opened_at)}` : ''}</span>
          </div>

          {active && (
            <>
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Ссылка (действует до {fmt(latest.expires_at)}):</div>
              <div style={{ wordBreak: 'break-all', fontFamily: 'monospace', fontSize: 12, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 8, marginBottom: 10 }}>{latestUrl}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {latest.sent_to_phone && <a href={whatsappLink(latest.sent_to_phone, text)} target="_blank" rel="noopener noreferrer" style={btn('#16a34a')}>Открыть WhatsApp с сообщением</a>}
                <button type="button" onClick={copy} style={btn('#475569')}>{copied ? 'Скопировано ✓' : 'Скопировать сообщение'}</button>
                <a href={latestUrl} target="_blank" rel="noopener noreferrer" style={{ ...btn('#fff'), color: '#064e3b', border: '1px solid #064e3b' }}>Как увидит застройщик ↗</a>
              </div>
            </>
          )}

          {['approved', 'needs_changes', 'rejected', 'published'].includes(latest.status) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8, fontSize: 13 }}>
              <div><b>Кто:</b> {latest.approver_name || '—'}{latest.approver_title ? `, ${latest.approver_title}` : ''}</div>
              <div><b>Компания:</b> {latest.company_name || '—'}</div>
              <div><b>Vergi no:</b> {latest.tax_number || '—'}</div>
              <div><b>Телефон:</b> {latest.approver_phone || '—'}</div>
              <div><b>Решение:</b> {fmt(latest.decided_at)}</div>
              {latest.status !== 'rejected' && latest.status !== 'needs_changes' && (
                <div><b>Разрешил:</b> {[latest.allow_photos && 'фото', latest.allow_prices && 'цены', 'планировки'].filter(Boolean).join(', ')}</div>
              )}
              {latest.correction_note && <div style={{ gridColumn: '1 / -1' }}><b>Просит исправить:</b> {latest.correction_note}</div>}
              {latest.permit_status && (
                <div><b>Yapı ruhsatı:</b> {latest.permit_status === 'var' ? `№ ${latest.permit_number}, ${latest.permit_date}, ${latest.permit_authority}` : 'ещё нет'}
                  {latest.permitUrl && <> · <a href={latest.permitUrl} target="_blank" rel="noreferrer">документ ↗</a></>}
                </div>
              )}
              {latest.sent_to_phone && <div><b>Ссылку отправляли на:</b> {latest.sent_to_phone}</div>}
              {['approved', 'published'].includes(latest.status) && <EditsSummary edits={latest.edits} published={latest.status === 'published'} />}
            </div>
          )}

          {latest.status === 'published' && latest.self_published && (
            <div style={{ marginTop: 12, padding: 12, background: status !== 'confirmed' ? '#fef2f2' : latest.reviewed_at ? '#ecfdf5' : '#fffbeb', borderRadius: 8, fontSize: 13, lineHeight: 1.5 }}>
              <b>{status !== 'confirmed' ? 'Скрыт с сайта' : latest.reviewed_at ? 'На сайте, вы проверили' : 'Застройщик опубликовал сам — проект уже на сайте'}</b>
              {!latest.reviewed_at && (
                <div>Проверьте vergi no на <a href="https://ivd.gib.gov.tr/" target="_blank" rel="noopener noreferrer">ivd.gib.gov.tr</a> и что эта фирма действительно строит проект. Значок «Ruhsatlı» включается ниже, когда вы посмотрите разрешение.</div>
              )}
              {latest.pending_whatsapp && (
                <div style={{ marginTop: 8, padding: 10, background: '#fff', border: '1px solid #f59e0b', borderRadius: 8 }}>
                  <b>Новый номер WhatsApp: +{latest.pending_whatsapp}</b><br />
                  Он не совпал с известными номерами фирмы, поэтому покупатели его пока не видят. Позвоните и проверьте.
                  <div style={{ marginTop: 8 }}><button type="button" disabled={busy} onClick={() => moderate('accept_phone')} style={btn('#b45309')}>Номер верный — показать на сайте</button></div>
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                {!latest.reviewed_at && status === 'confirmed' && <button type="button" disabled={busy} onClick={() => moderate('reviewed')} style={btn('#059669')}>Фирма и проект проверены</button>}
                {status === 'confirmed'
                  ? <button type="button" disabled={busy} onClick={() => moderate('hide')} style={btn('#dc2626')}>Скрыть с сайта</button>
                  : <button type="button" disabled={busy} onClick={() => moderate('restore')} style={btn('#475569')}>Вернуть на сайт</button>}
              </div>
            </div>
          )}

          {latest.status === 'approved' && (
            <div style={{ marginTop: 12, padding: 12, background: '#fffbeb', borderRadius: 8, fontSize: 13 }}>
              {latest.hold_reason && <div style={{ marginBottom: 6 }}><b>Сам не опубликовался:</b> {latest.hold_reason}.</div>}
              Перед публикацией проверьте vergi no на <a href="https://ivd.gib.gov.tr/" target="_blank" rel="noopener noreferrer">ivd.gib.gov.tr</a> (Vergi Kimlik Numarası Sorgulama) и что компания действительно строит этот проект.
              <div style={{ marginTop: 10 }}>
                <button type="button" disabled={busy} onClick={() => publish(latest.id)} style={btn(confirmPublish ? '#b45309' : '#059669')}>
                  {confirmPublish ? 'Точно опубликовать? Нажмите ещё раз' : 'Проверено — опубликовать'}
                </button>
                {confirmPublish && <button type="button" onClick={() => setConfirmPublish(false)} style={{ ...btn('#fff'), color: '#475569', border: '1px solid #cbd5e1', marginLeft: 8 }}>Отмена</button>}
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 220px' }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>WhatsApp застройщика (официальный номер компании)</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0312 xxx xx xx или 05xx…" style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #cbd5e1', fontSize: 14 }} />
        </div>
        <button type="button" disabled={busy} onClick={createLink} style={btn(busy ? '#94a3b8' : '#064e3b')}>
          {latest ? 'Создать новую ссылку' : 'Создать ссылку для застройщика'}
        </button>
      </div>
      {latest && active && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>Новая ссылка отменит текущую.</div>}
      {error && <div style={{ color: '#dc2626', fontSize: 13, marginTop: 8 }}>{error}</div>}
    </section>
  );
}
