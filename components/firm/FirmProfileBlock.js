// Страница проекта: кто строит. Показываем только проверенное; без профиля блока нет.
import { useT } from '../../lib/i18n';

export function CheckedBadge({ style }) {
  const { t } = useT();
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#0F6E56', fontWeight: 700, whiteSpace: 'nowrap', ...style }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12 2.3 2.3 4.2-4.4" /></svg>
      {t('firm.badge')}
    </span>
  );
}

// Одна строка на карточке: «3 proje teslim etti · 2009 yılından beri»
export function firmFacts(profile, t) {
  if (!profile) return '';
  return [profile.projects?.length ? t('firm.done', { n: profile.projects.length }) : '', profile.founded_year ? t('firm.since', { y: profile.founded_year }) : ''].filter(Boolean).join(' · ');
}

export default function FirmProfileBlock({ developer }) {
  const { t } = useT();
  const p = developer?.profile;
  if (!p) return null;
  const row = (label, value) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, padding: '9px 0', borderTop: '1px solid #f1f5f4', fontSize: 14 }}>
      <span style={{ color: '#5B6B68' }}>{label}</span><span style={{ fontWeight: 700, textAlign: 'end' }}>{value}</span>
    </div>
  );
  return (
    <div id="firma" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
      <h2>{t('firm.title')}</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px 12px', flexWrap: 'wrap', marginBottom: 12 }}>
        <span style={{ fontSize: 17, fontWeight: 800, color: '#0f172a' }}>{developer.name}</span>
        <CheckedBadge style={{ fontSize: 13, background: '#E1F5EE', color: '#085041', padding: '4px 10px', borderRadius: 999 }} />
      </div>
      {/* \u2066…\u2069: в арабском группы цифр номера не должны меняться местами */}
      {row(t('firm.license'), [t('firm.licenseValue', { no: `\u2066${p.license.no}\u2069` }), p.license.group && t('firm.licenseGroup', { g: p.license.group })].filter(Boolean).join(' · '))}
      {p.founded_year && row(t('firm.founded'), p.founded_year)}
      {p.projects.length > 0 && (
        <>
          <h3 style={{ fontSize: 15, fontWeight: 800, margin: '16px 0 8px' }}>{t('firm.doneTitle')}</h3>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
            {p.projects.map((x) => (
              <li key={`${x.name}-${x.year}`} style={{ border: '1px solid #e2e8e6', borderRadius: 12, padding: '10px 12px', fontSize: 14 }}>
                <div style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{x.name}</div>
                <div style={{ color: '#5B6B68', fontSize: 13, marginTop: 2 }}>{[x.year, x.place, x.units && t('firm.units', { n: x.units })].filter(Boolean).join(' · ')}</div>
              </li>
            ))}
          </ul>
        </>
      )}
      <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5, margin: '14px 0 0' }}>{t(p.projects.length > 0 ? 'firm.note' : 'firm.noteLicense')}</p>
    </div>
  );
}
