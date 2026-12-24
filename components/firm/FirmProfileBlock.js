// Страница проекта: кто строит. Показываем только проверенное; без профиля блока нет.
import { useT } from '../../lib/i18n';

export function CheckedBadge({ style }) {
  const { t } = useT();
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#0F6E56', fontWeight: 600, whiteSpace: 'nowrap', ...style }}>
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
  // \u2066…\u2069: в арабском группы цифр номера не должны меняться местами
  const license = [t('firm.licenseValue', { no: `\u2066${p.license.no}\u2069` }), p.license.group && t('firm.licenseGroup', { g: p.license.group })].filter(Boolean).join(' · ');
  return (
    <section id="firma" className="pd-box fp">
      <h2>{t('firm.title')}</h2>
      <p className="fp-name"><span>{developer.name}</span><CheckedBadge style={{ fontSize: 15 }} /></p>
      <dl className="pd-facts">
        <div><dt>{t('firm.license')}</dt><dd>{license}</dd></div>
        {p.founded_year && <div><dt>{t('firm.founded')}</dt><dd>{p.founded_year}</dd></div>}
      </dl>
      {p.projects.length > 0 && (
        <>
          <h3>{t('firm.doneTitle')}</h3>
          <ul className="fp-done">
            {p.projects.map((x) => (
              <li key={`${x.name}-${x.year}`}>
                <b>{x.name}</b>
                <span>{[x.year, x.place, x.units && t('firm.units', { n: x.units })].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="pd-note">{t(p.projects.length > 0 ? 'firm.note' : 'firm.noteLicense')}</p>
    </section>
  );
}
