import { useState } from 'react';
import { referenceProblems, isPortalSource } from '../../lib/referenceCheck';

const box = { background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 14, padding: 20, marginBottom: 16 };
const btn = (bg, color = '#fff') => ({ padding: '10px 16px', borderRadius: 10, border: bg === '#fff' ? '1px solid #cbd5e1' : 'none', background: bg, color, fontWeight: 700, fontSize: 14, cursor: 'pointer' });

// Проект из сборщика: закрытый черновик → (сверено с первоисточником) → справочная карточка на сайте
export default function ReferencePanel({ projectId, status, values, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false); // двухшаговое подтверждение вместо системного окна
  const problems = referenceProblems(values);
  const isRef = status === 'reference';

  async function run(action) {
    if (!confirm) { setConfirm(true); return; }
    setBusy(true); setError('');
    try {
      const res = await fetch(`/api/admin/projects/${projectId}/reference`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Ошибка');
      onChange(json.listing_status);
      setConfirm(false);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  return (
    <section style={box}>
      <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 6px', color: '#0c4a6e' }}>
        {isRef ? 'Справочная карточка — видна на сайте' : 'Закрытый черновик из сборщика — на сайте не виден'}
      </h2>
      <p style={{ fontSize: 13, color: '#475569', margin: '0 0 12px', lineHeight: 1.5 }}>
        {isRef
          ? 'На сайте показаны только факты (без цен, фото и описаний). После одобрения застройщиком карточка станет «Onaylı».'
          : 'Сверьте название, район, квартал, планировки и срок сдачи с источником (сайт застройщика, новость или его объявление на sahibinden/emlakjet), впишите ссылку, сохраните — и опубликуйте как справочную карточку (без цен и фото).'}
      </p>

      {!isRef && isPortalSource(values?.source_url) && (
        <div style={{ fontSize: 13, color: '#0c4a6e', background: '#e0f2fe', borderRadius: 8, padding: '8px 10px', marginBottom: 12, lineHeight: 1.5 }}>
          Источник — портал объявлений. Берём только факты (название, район, планировки, м², срок сдачи) и только если объявление размещено <b>самим застройщиком</b>, а не агентством. Цены, фото и тексты не переносим.
        </div>
      )}
      {!isRef && problems.length > 0 && (
        <ul style={{ margin: '0 0 12px', paddingLeft: 18, fontSize: 13, color: '#b45309' }}>
          {problems.map((x) => <li key={x}>Не хватает: {x}</li>)}
        </ul>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {isRef ? (
          <button type="button" disabled={busy} onClick={() => run('unpublish')} style={btn(confirm ? '#b45309' : '#fff', confirm ? '#fff' : '#475569')}>
            {confirm ? 'Точно убрать с сайта? Нажмите ещё раз' : 'Убрать с сайта (в черновик)'}
          </button>
        ) : (
          <button type="button" disabled={busy || problems.length > 0} onClick={() => run('publish')} style={btn(problems.length ? '#94a3b8' : confirm ? '#b45309' : '#0369a1')}>
            {confirm ? 'Точно опубликовать? Нажмите ещё раз' : 'Сверено → в справочник'}
          </button>
        )}
        {confirm && <button type="button" onClick={() => setConfirm(false)} style={btn('#fff', '#475569')}>Отмена</button>}
      </div>
      {error && <div style={{ color: '#dc2626', fontSize: 13, marginTop: 8 }}>{error}</div>}
    </section>
  );
}
