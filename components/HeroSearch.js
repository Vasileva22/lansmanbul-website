import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/router';
import { useT } from '../lib/i18n';
import { PROPERTY_TYPES, PRICE_MAX, MIN_PRICED, typeMatches, existingRooms, QUICK_ROOMS, roomsOf, roomMatches, normSearch, mahalleOf, locationLabel, pricedCount } from '../lib/filters';

// Бюджет: реальные диапазоны новостроек Анкары. Верхняя граница 50 млн = «и выше» (см. lib/filters.js)
const BUDGETS = [
  { key: 'a', lk: 'hero.budgetUpTo', v: { a: 5 }, range: [0, 5000000] },
  { key: 'b', lk: 'hero.budgetRange', v: { a: 5, b: 10 }, range: [5000000, 10000000] },
  { key: 'c', lk: 'hero.budgetRange', v: { a: 10, b: 20 }, range: [10000000, 20000000] },
  { key: 'd', lk: 'hero.budgetRange', v: { a: 20, b: 35 }, range: [20000000, 35000000] },
  { key: 'e', lk: 'hero.budgetFrom', v: { a: 35 }, range: [35000000, PRICE_MAX] },
];

const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const Chevron = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;

export default function HeroSearch({ filters, setFilters, properties = [], uniqueYears = [], resultCount = 0, onSearch }) {
  const { t } = useT();
  const router = useRouter();
  const [open, setOpen] = useState(null); // 'location' | 'room'
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState([]); // районы с раскрытыми кварталами
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  // Закрываем окно кликом мимо и клавишей Esc
  useEffect(() => {
    const click = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(null); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(null); };
    document.addEventListener('mousedown', click);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', click); document.removeEventListener('keydown', esc); };
  }, []);
  // На компьютере сразу ставим курсор в поиск; на телефоне — нет, чтобы клавиатура не закрыла список районов
  useEffect(() => {
    if (open === 'location' && window.matchMedia('(min-width: 901px)').matches) inputRef.current?.focus();
  }, [open]);

  // Районы и кварталы, где есть проекты
  const districts = useMemo(() => {
    const map = new Map();
    properties.forEach((p) => {
      if (!p.district) return;
      const d = map.get(p.district) || { name: p.district, count: 0, hoods: new Map() };
      d.count += 1;
      const m = mahalleOf(p);
      if (m) d.hoods.set(m, (d.hoods.get(m) || 0) + 1);
      map.set(p.district, d);
    });
    return Array.from(map.values())
      .map((d) => ({ ...d, hoods: Array.from(d.hoods, ([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name, 'tr')) }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr')); // где проектов больше, тот район выше
  }, [properties]);

  // Поиск: район, квартал, название проекта или фирма
  const found = useMemo(() => {
    const q = normSearch(query);
    if (!q) return null;
    return {
      districts: districts.filter((d) => normSearch(d.name).includes(q)),
      hoods: districts.flatMap((d) => d.hoods.filter((m) => normSearch(m.name).includes(q)).map((m) => ({ ...m, district: d.name }))).slice(0, 8),
      projects: properties.filter((p) => normSearch(p.testproje).includes(q) || normSearch(p.developer?.name).includes(q)).slice(0, 8),
    };
  }, [query, districts, properties]);

  // Район и его квартал вместе не выбираем: квартал уточняет район, район включает все кварталы
  const toggleDistrict = (d) => setFilters((prev) => ({ ...prev, selectedLocations: toggle(prev.selectedLocations.filter((x) => !String(x).startsWith(`${d}/`)), d) }));
  const toggleHood = (d, m) => setFilters((prev) => ({ ...prev, selectedLocations: toggle(prev.selectedLocations.filter((x) => x !== d), `${d}/${m}`) }));
  const isOn = (loc) => filters.selectedLocations.includes(loc);

  const typeCounts = useMemo(() => Object.fromEntries(PROPERTY_TYPES.map((x) => [x, properties.filter((p) => typeMatches(p, x)).length])), [properties]);
  const type = filters.selectedPropertyType || 'all';
  const roomGroups = useMemo(() => {
    const rooms = existingRooms(type === 'all' ? properties : properties.filter((p) => typeMatches(p, type)));
    return [
      { key: 'hero.oneLiving', rooms: rooms.filter((r) => Number(r.split('+')[1]) <= 1) },
      { key: 'hero.twoLiving', rooms: rooms.filter((r) => Number(r.split('+')[1]) >= 2) },
    ].filter((g) => g.rooms.length);
  }, [properties, type]);
  const quickRooms = useMemo(() => QUICK_ROOMS.filter((q) => properties.some((p) => roomsOf(p).some((r) => roomMatches(r, q.value)))), [properties]);
  const toggleRoom = (r) => setFilters((prev) => ({ ...prev, selectedRooms: toggle(prev.selectedRooms, r) }));
  const otherRooms = filters.selectedRooms.filter((r) => !QUICK_ROOMS.some((q) => q.value === r));

  // Бюджет — только когда цены есть хотя бы у нескольких проектов; пока их нет, вместо него срок сдачи
  const showBudget = pricedCount(properties) >= MIN_PRICED;
  const budgetKey = BUDGETS.find((x) => x.range[0] === filters.priceRange[0] && x.range[1] === filters.priceRange[1])?.key || '';

  const n = filters.selectedLocations.length;
  const showText = resultCount ? t('hero.showN', { n: resultCount }) : t('hero.showNone');
  const locationText = n === 0 ? t('hero.locationPlaceholder') : n <= 2 ? filters.selectedLocations.map(locationLabel).join(', ') : t('hero.locationsSelected', { n });

  const districtRow = (d) => {
    const picked = filters.selectedLocations.filter((x) => String(x).startsWith(`${d.name}/`)).length;
    const isOpen = expanded.includes(d.name);
    return (
      <li key={d.name}>
        <div className="hs-row">
          <label><input type="checkbox" checked={isOn(d.name)} onChange={() => toggleDistrict(d.name)} /><span>{d.name}</span><em>{d.count}</em></label>
          {d.hoods.length > 0 && (
            <button type="button" className="hs-exp" aria-expanded={isOpen} onClick={() => setExpanded((prev) => toggle(prev, d.name))} aria-label={t('hero.showMahalles', { name: d.name })}>
              {picked > 0 && <b>{picked}</b>}{t('hero.mahalles')}<Chevron />
            </button>
          )}
        </div>
        {isOpen && (
          <ul className="hs-hoods">
            {d.hoods.map((m) => (
              <li key={m.name}><label><input type="checkbox" checked={isOn(`${d.name}/${m.name}`)} onChange={() => toggleHood(d.name, m.name)} /><span>{m.name}</span><em>{m.count}</em></label></li>
            ))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <section className="hs">
      <div className="hs-in">
        <h1>{t('hero.title')}</h1>
        {properties.length > 0 && <p className="hs-sub">{t('hero.sub', { n: properties.length, d: districts.length })}</p>}

        <div className="hs-bar" role="search" ref={boxRef}>
          <div className="hs-f hs-loc">
            <button type="button" className="hs-btn" aria-haspopup="dialog" aria-expanded={open === 'location'} onClick={() => setOpen(open === 'location' ? null : 'location')}>
              <small>{t('hero.location')}</small>
              <span className={n ? 'set' : ''}>{locationText}<Chevron /></span>
            </button>
            {open === 'location' && (
              <div className="hs-pop" role="dialog" aria-label={t('hero.location')}>
                <input ref={inputRef} type="search" className="hs-input" placeholder={t('hero.searchPlaceholder')} aria-label={t('hero.searchAria')} autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
                <div className="hs-list">
                  {!found && <ul>{districts.map(districtRow)}</ul>}
                  {found?.districts.length > 0 && <><h4>{t('hero.districts')}</h4><ul>{found.districts.map(districtRow)}</ul></>}
                  {found?.hoods.length > 0 && (
                    <><h4>{t('hero.mahalles')}</h4><ul>{found.hoods.map((m) => (
                      <li key={`${m.district}/${m.name}`}><div className="hs-row"><label><input type="checkbox" checked={isOn(`${m.district}/${m.name}`)} onChange={() => toggleHood(m.district, m.name)} /><span>{m.name}<i>{m.district}</i></span><em>{m.count}</em></label></div></li>
                    ))}</ul></>
                  )}
                  {found?.projects.length > 0 && (
                    <><h4>{t('nav.projects')}</h4><ul>{found.projects.map((p) => (
                      <li key={p.id}><button type="button" className="hs-project" onClick={() => router.push(`/properties/${p.id}`)}><span>{p.testproje}</span><em>{[p.developer?.name, p.district].filter(Boolean).join(' · ')}</em></button></li>
                    ))}</ul></>
                  )}
                  {found && !found.districts.length && !found.hoods.length && !found.projects.length && <p className="hs-none">{t('hero.nothingFound')}</p>}
                </div>
                <div className="hs-act">
                  <button type="button" className="hs-clear" disabled={!n} onClick={() => setFilters((prev) => ({ ...prev, selectedLocations: [] }))}>{t('hero.reset')}</button>
                  <button type="button" className="hs-done" onClick={() => { setOpen(null); onSearch(); }}>{showText}</button>
                </div>
              </div>
            )}
          </div>

          <div className="hs-f hs-rooms">
            <small>{t('hero.rooms')}</small>
            <div className="hs-chips">
              {quickRooms.map(({ value, label }) => <button key={value} type="button" className="hs-chip" aria-pressed={filters.selectedRooms.includes(value)} onClick={() => toggleRoom(value)}><bdi>{label}</bdi></button>)}
              <button type="button" className="hs-chip more" aria-haspopup="dialog" aria-expanded={open === 'room'} aria-pressed={otherRooms.length > 0 || type !== 'all'} title={t('hero.allRoomsTitle')} onClick={() => setOpen(open === 'room' ? null : 'room')}>
                {otherRooms.length > 0 ? <bdi>{otherRooms.length > 2 ? `${t('hero.all')} (${otherRooms.length})` : otherRooms.join(', ')}</bdi> : type === 'all' ? t('hero.all') : t(type === 'Villa' ? 'hero.typeVilla' : 'hero.typeFlat')}<Chevron />
              </button>
            </div>
            {open === 'room' && (
              <div className="hs-pop hs-pop-rooms" role="dialog" aria-label={t('hero.roomPanelTitle')}>
                <div className="hs-list">
                  {PROPERTY_TYPES.filter((x) => typeCounts[x] > 0).length > 1 && (
                    <div className="hs-chips">
                      {['all', ...PROPERTY_TYPES].map((x) => (
                        <button key={x} type="button" className="hs-chip" aria-pressed={type === x} onClick={() => setFilters((prev) => ({ ...prev, selectedPropertyType: x, selectedRooms: [] }))}>
                          {x === 'all' ? t('hero.allTypes') : `${t(x === 'Villa' ? 'hero.typeVilla' : 'hero.typeFlat')} (${typeCounts[x]})`}
                        </button>
                      ))}
                    </div>
                  )}
                  {roomGroups.map((g) => (
                    <div key={g.key}><h4>{t(g.key)}</h4><div className="hs-chips">{g.rooms.map((r) => <button key={r} type="button" className="hs-chip" aria-pressed={filters.selectedRooms.includes(r)} onClick={() => toggleRoom(r)}><bdi>{r}</bdi></button>)}</div></div>
                  ))}
                </div>
                <div className="hs-act">
                  <button type="button" className="hs-clear" onClick={() => setFilters((prev) => ({ ...prev, selectedRooms: [], selectedPropertyType: 'all' }))}>{t('hero.reset')}</button>
                  <button type="button" className="hs-done" onClick={() => { setOpen(null); onSearch(); }}>{showText}</button>
                </div>
              </div>
            )}
          </div>

          <div className="hs-f hs-last">
            {showBudget ? (
              <label><small>{t('hero.budget')}</small>
                <select value={budgetKey} onChange={(e) => { const hit = BUDGETS.find((x) => x.key === e.target.value); setFilters((prev) => ({ ...prev, priceRange: hit ? hit.range : [0, PRICE_MAX] })); }}>
                  <option value="">{t('hero.budgetAll')}</option>
                  {BUDGETS.map((x) => <option key={x.key} value={x.key}>{t(x.lk, x.v)}</option>)}
                </select>
              </label>
            ) : (
              <label><small>{t('filters.year')}</small>
                <select value={filters.selectedYears.length === 1 ? filters.selectedYears[0] : ''} onChange={(e) => setFilters((prev) => ({ ...prev, selectedYears: e.target.value ? [e.target.value] : [] }))}>
                  <option value="">{filters.selectedYears.length > 1 ? filters.selectedYears.map((y) => (y === 'Hazır' ? t('filters.readyNow') : y)).join(', ') : t('hero.anyYear')}</option>
                  {uniqueYears.map((y) => <option key={y} value={y}>{y === 'Hazır' ? t('filters.readyNow') : y}</option>)}
                </select>
              </label>
            )}
          </div>

          <button type="button" className="hs-go" onClick={() => { setOpen(null); onSearch(); }}>{showText}</button>
        </div>

        <ul className="hs-trust"><li>{t('hero.trustNoFee')}</li><li>{t('hero.trustVerified')}</li><li>{t('hero.trustStage')}</li></ul>
      </div>
    </section>
  );
}
