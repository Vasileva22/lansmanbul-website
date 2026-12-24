// Админка: профиль доверия фирмы — сверить лицензию и сданные проекты, включить пометку и 30 дней наверху
import { useState } from 'react';
import { TOP_DAYS, MAX_DONE, emptyDone } from '../../lib/firmProfile';
import { profileToForm } from '../firm/ProfileFields';

const box = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, padding: 20, marginBottom: 16 };
const inp = { width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: 9, border: '1.5px solid #cbd5e1', fontSize: 14, fontFamily: 'inherit', background: '#fff' };
const btn = (bg) => ({ padding: '11px 16px', borderRadius: 10, border: 'none', background: bg, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' });
const light = { ...btn('#fff'), color: '#475569', border: '1px solid #cbd5e1' };
const STATUS = {
  submitted: ['⚑ Ждёт вашей проверки', '#b45309', '#fffbeb'],
  returned: ['Вы попросили исправить', '#475569', '#f8fafc'],
  verified: ['✓ Проверен, пометка на сайте', '#047857', '#ecfdf5'],
  revoked: ['Пометка снята', '#b91c1c', '#fef2f2'],
};
const GROUPS = ['', 'A', 'B', 'B1', 'C', 'C1', 'D', 'D1', 'E', 'E1', 'F', 'F1', 'G', 'G1', 'H'];

function Tick({ checked, onChange, children }) {
  return (
    <label style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.45, cursor: 'pointer', fontWeight: 600 }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 19, height: 19, marginTop: 1, accentColor: '#059669', flex: 'none' }} />
      <span>{children}</span>
    </label>
  );
}

// docs: { путь: временная ссылка }; projects — проекты фирмы на сайте
export default function FirmProfilePanel({ developerId, row, docs = {}, projects = [] }) {
  const [form, setForm] = useState(() => profileToForm(row?.data));
  const pub = row?.status === 'verified' ? row.published : null;
  const [checks, setChecks] = useState(() => ({
    license: Boolean(pub), license_group: pub?.license?.group || '', founded: Boolean(pub?.founded_year),
    projects: profileToForm(row?.data).projects.map((p) => Boolean(pub?.projects?.some((x) => x.name === p.name && String(x.year || '') === p.year))),
  }));
  const [projectId, setProjectId] = useState(String(projects[0]?.id || ''));
  const [note, setNote] = useState('');
  const [mode, setMode] = useState(''); // verify | return | revoke — второй шаг подтверждения
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [st, color, bg] = STATUS[row?.status] || ['Фирма ещё ничего не присылала. Можно заполнить самой по документам, которые вы видели.', '#475569', '#f8fafc'];
  const setDone = (i, k, v) => setForm((f) => ({ ...f, projects: f.projects.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));
  const setDoneCheck = (i, v) => setChecks((c) => ({ ...c, projects: form.projects.map((_, j) => (j === i ? v : c.projects[j] === true)) }));
  const removeDone = (i) => { setForm((f) => ({ ...f, projects: f.projects.filter((_, j) => j !== i) })); setChecks((c) => ({ ...c, projects: c.projects.filter((_, j) => j !== i) })); };
  const doc = (path) => (path && docs[path] ? <a href={docs[path]} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 700 }}>Открыть документ ↗</a> : <span style={{ fontSize: 13, color: '#94a3b8' }}>документа нет</span>);
  const ready = checks.projects.filter((v, i) => v && form.projects[i]?.name.trim()).length;

  async function send(action) {
    setBusy(true); setError('');
    try {
      const res = await fetch(`/api/admin/developers/${developerId}/profile`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, profile: form, checks: { ...checks, projects: filledChecks() }, project_id: projectId, note }) });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) { window.location.href = '/admin/login'; return; }
      if (!res.ok) throw new Error(json.error || 'Не удалось сохранить');
      window.location.reload();
    } catch (e) { setError(e.message); setBusy(false); }
  }
  // сервер выбрасывает пустые строки проектов — галочки отправляем без них же
  const filledChecks = () => form.projects.map((p, i) => [p, checks.projects[i] === true]).filter(([p]) => [p.name, p.place, p.year, p.units, p.doc].some((v) => String(v || '').trim())).map(([, v]) => v);

  return (
    <section style={{ ...box, borderColor: row?.status === 'submitted' ? '#f59e0b' : '#e5e7eb' }}>
      <h2 style={{ fontSize: 17, fontWeight: 800, margin: '0 0 10px', color: '#064e3b' }}>Профиль доверия</h2>
      <div style={{ background: bg, color, borderRadius: 10, padding: '10px 12px', fontSize: 14, fontWeight: 700, marginBottom: 14 }}>{st}{row?.status === 'returned' && row.admin_note ? `: ${row.admin_note}` : ''}</div>
      <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 14px', lineHeight: 1.5 }}>Покупатели увидят только то, где стоит галочка. Чего не проверили, того на сайте просто нет.</p>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 14, display: 'grid', gap: 12, marginBottom: 12 }}>
        <b style={{ fontSize: 14 }}>1. Лицензия застройщика (yetki belgesi)</b>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(90px, 1fr)', gap: 10 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Номер<input value={form.license_no} onChange={(e) => setForm({ ...form, license_no: e.target.value })} style={{ ...inp, marginTop: 4 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Группа<select value={checks.license_group} onChange={(e) => setChecks({ ...checks, license_group: e.target.value })} style={{ ...inp, marginTop: 4 }}>{GROUPS.map((g) => <option key={g} value={g}>{g || '—'}</option>)}</select></label>
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          {doc(form.license_doc)}
          <a href="https://www.turkiye.gov.tr/csb-muteahhit-bilgileri-sorgulama" target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, fontWeight: 700 }}>Проверить в e-Devlet ↗</a>
        </div>
        <Tick checked={checks.license} onChange={(v) => setChecks({ ...checks, license: v })}>В e-Devlet эта лицензия действует и записана на эту фирму</Tick>
      </div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 14, display: 'grid', gap: 12, marginBottom: 12 }}>
        <b style={{ fontSize: 14 }}>2. Год основания</b>
        <input aria-label="Год основания" inputMode="numeric" value={form.founded_year} onChange={(e) => setForm({ ...form, founded_year: e.target.value.replace(/\D/g, '').slice(0, 4) })} style={{ ...inp, maxWidth: 140 }} />
        {form.founded_year && <Tick checked={checks.founded} onChange={(v) => setChecks({ ...checks, founded: v })}>Год совпадает с документами фирмы (vergi levhası или ticaret sicil)</Tick>}
      </div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 14, display: 'grid', gap: 12, marginBottom: 14 }}>
        <b style={{ fontSize: 14 }}>3. Сданные проекты</b>
        {form.projects.map((p, i) => (
          <div key={i} style={{ borderTop: i ? '1px solid #f1f5f9' : 'none', paddingTop: i ? 12 : 0, display: 'grid', gap: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
              <input aria-label="Проект" placeholder="Название" value={p.name} onChange={(e) => setDone(i, 'name', e.target.value)} style={inp} />
              <input aria-label="Место" placeholder="Район, квартал" value={p.place} onChange={(e) => setDone(i, 'place', e.target.value)} style={inp} />
              <input aria-label="Год сдачи" placeholder="Год сдачи" inputMode="numeric" value={p.year} onChange={(e) => setDone(i, 'year', e.target.value.replace(/\D/g, '').slice(0, 4))} style={inp} />
              <input aria-label="Квартир" placeholder="Квартир" inputMode="numeric" value={p.units} onChange={(e) => setDone(i, 'units', e.target.value.replace(/\D/g, '').slice(0, 5))} style={inp} />
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <Tick checked={checks.projects[i] === true} onChange={(v) => setDoneCheck(i, v)}>Дом сдан: есть iskan или вы видели его сами</Tick>
              <span style={{ display: 'flex', gap: 14, alignItems: 'center' }}>{doc(p.doc)}{form.projects.length > 1 && <button type="button" onClick={() => removeDone(i)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>Убрать</button>}</span>
            </div>
          </div>
        ))}
        {form.projects.length < MAX_DONE && <button type="button" onClick={() => setForm({ ...form, projects: [...form.projects, emptyDone()] })} style={{ ...light, justifySelf: 'start' }}>+ Проект</button>}
      </div>

      {row?.top_used_at
        ? <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 12px' }}>{TOP_DAYS} дней наверху эта фирма уже получила.</p>
        : projects.length > 0
          ? <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Какой проект поднять на {TOP_DAYS} дней
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} style={{ ...inp, marginTop: 4 }}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          : <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 12px' }}>Опубликованных проектов у фирмы пока нет. {TOP_DAYS} дней начнутся, когда вы опубликуете первый.</p>}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" disabled={busy || !checks.license} onClick={() => (mode === 'verify' ? send('verify') : setMode('verify'))} style={{ ...btn(!checks.license ? '#94a3b8' : mode === 'verify' ? '#b45309' : '#059669') }}>
          {mode === 'verify' ? 'Точно включить? Нажмите ещё раз' : pub ? 'Сохранить изменения' : `Проверено: включить пометку${row?.top_used_at ? '' : ` и ${TOP_DAYS} дней наверху`}`}
        </button>
        {row?.status === 'submitted' && <button type="button" disabled={busy} onClick={() => setMode(mode === 'return' ? '' : 'return')} style={light}>Попросить исправить</button>}
        {row?.published && <button type="button" disabled={busy} onClick={() => (mode === 'revoke' ? send('revoke') : setMode('revoke'))} style={{ ...light, color: '#dc2626', borderColor: '#fca5a5' }}>{mode === 'revoke' ? 'Точно снять? Нажмите ещё раз' : 'Снять пометку'}</button>}
      </div>
      {mode === 'return' && (
        <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Что исправить (фирма увидит это в кабинете, пишите по-турецки)" style={{ ...inp, resize: 'vertical' }} />
          <button type="button" disabled={busy} onClick={() => send('return')} style={{ ...btn('#475569'), justifySelf: 'start' }}>Отправить фирме</button>
        </div>
      )}
      {!checks.license && <p style={{ fontSize: 13, color: '#94a3b8', margin: '8px 0 0' }}>Кнопка включится, когда вы отметите лицензию. Сданных проектов сейчас отмечено: {ready}.</p>}
      {error && <div role="alert" style={{ color: '#dc2626', fontSize: 13, fontWeight: 600, marginTop: 8 }}>{error}</div>}
    </section>
  );
}
