import { useT } from '../lib/i18n';

// «Yakın çevre» (вариант 3 из макета): крупная плашка метро + до 4 строк + время до центра/аэропорта.
// Показываем только хорошее: что далеко — того здесь просто нет.

const Walk = ({ s = 15 }) => (
  <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13" cy="4" r="2" /><path d="M9 21l2.5-6 3 3V21" /><path d="M7 12l2.5-4.5 4 1 2.5 3.5H19" /><path d="M11.5 15L10.5 8" /></svg>
);
const Car = ({ s = 15 }) => (
  <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 16V12l2-5h12l2 5v4z" /><circle cx="7.5" cy="16.5" r="1.8" /><circle cx="16.5" cy="16.5" r="1.8" /><path d="M4 12h16" /></svg>
);
const ICONS = {
  school: ['#92400e', <><path key="a" d="M3 9l9-5 9 5-9 5z" /><path key="b" d="M7 11v5c3 2 7 2 10 0v-5" /></>],
  market: ['#6d28d9', <><path key="a" d="M6 8h12l-1 12H7z" /><path key="b" d="M9 8a3 3 0 0 1 6 0" /></>],
  hospital: ['#be185d', <><rect key="a" x="4" y="4" width="16" height="16" rx="3" /><path key="b" d="M12 8v8M8 12h8" /></>],
  park: ['#15803d', <><path key="a" d="M12 3l-6 10h12z" /><path key="b" d="M12 13v8" /></>],
};
const TypeIcon = ({ type }) => {
  const [c, p] = ICONS[type] || ICONS.park;
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{p}</svg>;
};

export default function NearbyBlock({ nearby }) {
  const { t, rtl } = useT();
  if (!nearby || (!nearby.hero && !(nearby.rows || []).length)) return null;
  const { hero, rows = [], landmarks = [] } = nearby;

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
      <h2>{t('nearby.title')}</h2>
      <div className="flex flex-col gap-3">
        {hero && (
          <div className="flex items-center gap-4 rounded-2xl p-4" style={{ background: '#04342C', color: '#fff' }}>
            {hero.type === 'metro' ? (
              <span aria-hidden="true" className="inline-flex items-center justify-center shrink-0 font-extrabold" style={{ width: 44, height: 44, borderRadius: 11, background: '#c8102e', fontSize: 24 }}>M</span>
            ) : (
              <span aria-hidden="true" className="inline-flex items-center justify-center shrink-0" style={{ width: 44, height: 44, borderRadius: 11, background: '#1d4ed8' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="3" width="14" height="13" rx="3" /><path d="M5 10h14M8 20l-2 2M16 20l2 2M9 16v.01M15 16v.01" /></svg>
              </span>
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold tracking-wide" style={{ color: '#a7d7c9' }}>{t(hero.type === 'metro' ? 'nearby.heroMetro' : 'nearby.heroRail')}</div>
              <div className="font-extrabold" style={{ fontSize: 22, lineHeight: 1.2 }}>{t('nearby.minutesLong', { n: hero.walk })}</div>
              {hero.name && <div className="text-sm truncate" dir="auto" style={{ color: '#d1eae2' }}>{hero.name}</div>}
            </div>
          </div>
        )}

        {rows.length > 0 && (
          <ul className="rounded-2xl border border-slate-100 px-4" style={{ margin: 0, listStyle: 'none' }}>
            {rows.map((r, i) => (
              <li key={r.type} className="flex items-center gap-3 py-3" style={{ borderBottom: i < rows.length - 1 ? '1px solid #eef2f1' : 'none' }}>
                <span className="flex justify-center shrink-0" style={{ width: 22 }}><TypeIcon type={r.type} /></span>
                <div className="min-w-0 flex-grow">
                  <div className="font-bold text-slate-800" style={{ fontSize: 15 }}>{t(`nearby.type.${r.type}`)}</div>
                  {r.name && <div className="text-xs text-slate-500 truncate" dir="auto">{r.name}</div>}
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-slate-800 whitespace-nowrap" style={{ fontSize: 14 }} aria-label={t(r.mode === 'walk' ? 'nearby.walkAria' : 'nearby.carAria', { n: r.min })}>
                  {r.mode === 'walk' ? <Walk /> : <Car />}
                  {t('nearby.minutesShort', { n: r.min })}
                </span>
              </li>
            ))}
          </ul>
        )}

        {landmarks.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-100 px-4 py-3 text-sm text-slate-700">
            <Car />
            <span>
              {t('nearby.byCar')}:{' '}
              {landmarks.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && ' · '}
                  <bdi dir={rtl ? 'rtl' : 'ltr'}>{l.name} <b>~{t('nearby.minutesShort', { n: l.drive })}</b></bdi>
                </span>
              ))}
            </span>
          </div>
        )}

        <div className="text-[11px] text-slate-400" dir={rtl ? 'rtl' : 'ltr'}>
          {t('nearby.note')} · <bdi dir="ltr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap</a> · openrouteservice</bdi>
        </div>
      </div>
    </div>
  );
}
