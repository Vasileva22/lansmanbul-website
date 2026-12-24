import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { hasFeature, FEATURE_RULES, AMENITIES, PERMIT_KEY, VERIFIED_KEY, matchProject, DEFAULT_FILTERS, PRICE_MAX, AREA_MAX, KAT_MAX, MIN_PRICED, pricedCount } from '../lib/filters';
import { useT } from '../lib/i18n';

const PAYMENTS = [
  { value: 'Krediye uygun', lk: 'filters.payCredit' },
  { value: 'Taksit imkanı', lk: 'filters.payInstallment' },
  { value: 'Faizsiz taksit', lk: 'filters.payNoInterest' },
];
const FOREIGN = [
  { tag: 'Vatandaşlığa Uygun', lk: 'filters.citizenship', usd: 400000, field: 'citizenship' },
  { tag: 'İkamete Uygun', lk: 'filters.residence', usd: 200000, field: 'residence' },
];
const STATUSES = ['Lansman', 'Devam ediyor', 'Tamamlandı'];
const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const statusOf = (p) => String(p.project_status || p.konutcesit || '').trim();

// Поля «от – до»: применяются, когда человек закончил ввод (Enter или уход из поля), а не на каждой цифре
function Range({ value, max, onApply, unit, minLabel, maxLabel, format }) {
  const show = (v, edge) => (v === edge ? '' : format(v));
  const [lo, setLo] = useState(show(value[0], 0));
  const [hi, setHi] = useState(show(value[1], max));
  useEffect(() => { setLo(show(value[0], 0)); setHi(show(value[1], max)); }, [value[0], value[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  const n = (v) => Number(String(v).replace(/\D/g, '')) || 0;
  const apply = () => {
    const a = Math.min(n(lo), max); const b = Math.min(n(hi) || max, max); // пустое «до» = без ограничения
    const next = [Math.min(a, b), Math.max(a, b)]; // перепутанные «от» и «до» меняем местами
    setLo(show(next[0], 0)); setHi(show(next[1], max));
    if (next[0] !== value[0] || next[1] !== value[1]) onApply(next);
  };
  const props = (v, set, label) => ({
    type: 'text', inputMode: 'numeric', value: v, placeholder: label, 'aria-label': label,
    onChange: (e) => { const d = e.target.value.replace(/\D/g, ''); set(d ? format(Number(d)) : ''); },
    onBlur: apply, onKeyDown: (e) => { if (e.key === 'Enter') e.currentTarget.blur(); },
  });
  return <div className="sf-range"><input {...props(lo, setLo, minLabel)} /><span aria-hidden="true">–</span><input {...props(hi, setHi, maxLabel)} />{unit && <em>{unit}</em>}</div>;
}

const Check = ({ checked, onChange, count, children }) => (
  <label className={`sf-check${!checked && count === 0 ? ' none' : ''}`}>
    <input type="checkbox" checked={checked} onChange={onChange} /><span>{children}</span>{count !== undefined && <em>{count}</em>}
  </label>
);

const Group = ({ title, open, children }) => <details className="sf-g" open={open}><summary>{title}</summary><div className="sf-gb">{children}</div></details>;

// Правило панели: фильтр виден, только если в каталоге есть что по нему найти (или он уже включён)
export default function SidebarFilters({ filteredProperties = [], allProperties = [], filters, setFilters, onClearFilters, activeCount = 0, isMobileSidebarOpen, setIsMobileSidebarOpen, usdRate, uniqueYears = [] }) {
  const { t, num } = useT();
  const set = (patch) => setFilters((prev) => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }));
  const features = filters.activeFeatureFilters;
  const toggleFeature = (k) => set((f) => ({ activeFeatureFilters: toggle(f.activeFeatureFilters, k) }));

  const count = useMemo(() => {
    const c = (list) => ({
      feature: Object.fromEntries(Object.keys(FEATURE_RULES).map((k) => [k, list.filter((p) => hasFeature(p, k)).length])),
      pay: Object.fromEntries(PAYMENTS.map((x) => [x.value, list.filter((p) => matchProject(p, { ...DEFAULT_FILTERS, activePaymentFilters: [x.value] })).length])),
      status: Object.fromEntries(STATUSES.map((s) => [s, list.filter((p) => statusOf(p) === s).length])),
      foreign: Object.fromEntries(FOREIGN.map((x) => [x.tag, list.filter((p) => p.foreign?.[x.field] === true).length])),
      area: list.filter((p) => p.area_min || p.area_max).length,
      floors: list.filter((p) => Number(p.floor_count) > 0).length,
    });
    // Статусы складываются («или»), поэтому их числа считаем без самого фильтра статуса
    const byStatus = c(allProperties.filter((p) => matchProject(p, { ...filters, selectedStatuses: [] }))).status;
    return { all: c(allProperties), now: { ...c(filteredProperties), status: byStatus } };
  }, [allProperties, filteredProperties, filters]);
  const has = (k) => features.includes(k) || count.all.feature[k] > 0;

  // «Только подтверждённые» нужен, когда в каталоге есть и подтверждённые, и справочные карточки
  const showVerified = features.includes(VERIFIED_KEY) || (count.all.feature[VERIFIED_KEY] > 0 && count.all.feature[VERIFIED_KEY] < allProperties.length);
  const statuses = STATUSES.filter((s) => count.all.status[s] > 0 || filters.selectedStatuses.includes(s));
  const showPrice = pricedCount(allProperties) >= MIN_PRICED || filters.priceRange[0] > 0 || filters.priceRange[1] < PRICE_MAX;
  const showFloors = count.all.floors > 0 || filters.katRange[0] > 0 || filters.katRange[1] < KAT_MAX; // этажей в доме, а не этаж квартиры
  const foreign = FOREIGN.filter((x) => count.all.foreign[x.tag] > 0 || features.includes(x.tag));
  const site = AMENITIES.filter((x) => x.group !== 'daire' && has(x.id));
  const flat = AMENITIES.filter((x) => x.group === 'daire' && has(x.id));
  const pay = PAYMENTS.filter((x) => count.all.pay[x.value] > 0 || filters.activePaymentFilters.includes(x.value));

  useEffect(() => { // на телефоне панель открыта поверх страницы — страницу под ней не прокручиваем
    document.body.style.overflow = isMobileSidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMobileSidebarOpen]);

  const Amenity = ({ list }) => list.map((x) => <Check key={x.id} checked={features.includes(x.id)} count={count.now.feature[x.id]} onChange={() => toggleFeature(x.id)}>{t(`amenity.${x.id}`)}</Check>);

  return (
    <>
      <div className={`sf-back${isMobileSidebarOpen ? ' show' : ''}`} onClick={() => setIsMobileSidebarOpen(false)} />
      <aside className={`sf${isMobileSidebarOpen ? ' show' : ''}`} aria-label={t('filters.title')}>
        <div className="sf-head">
          <h2>{t('filters.title')}</h2>
          {activeCount > 0 && <button type="button" className="sf-clear" onClick={onClearFilters}>{t('filters.clear')}</button>}
          <button type="button" className="sf-x" onClick={() => setIsMobileSidebarOpen(false)} aria-label={t('nav.close')}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>

        <div className="sf-body">
          {(showVerified || has(PERMIT_KEY)) && (
            <div className="sf-g sf-top">
              {showVerified && <Check checked={features.includes(VERIFIED_KEY)} count={count.now.feature[VERIFIED_KEY]} onChange={() => toggleFeature(VERIFIED_KEY)}>{t('filters.verifiedOnly')}</Check>}
              {has(PERMIT_KEY) && <Check checked={features.includes(PERMIT_KEY)} count={count.now.feature[PERMIT_KEY]} onChange={() => toggleFeature(PERMIT_KEY)}>{t('filters.permit')}</Check>}
            </div>
          )}

          {statuses.length > 1 && (
            <Group title={t('filters.status')} open>
              {statuses.map((s) => <Check key={s} checked={filters.selectedStatuses.includes(s)} count={count.now.status[s]} onChange={() => set((f) => ({ selectedStatuses: toggle(f.selectedStatuses, s) }))}>{t(`status.${s}`)}</Check>)}
            </Group>
          )}

          {uniqueYears.length > 0 && (
            <Group title={t('filters.year')} open>
              <div className="hs-chips">
                {uniqueYears.map((y) => <button key={y} type="button" className="hs-chip" aria-pressed={filters.selectedYears.includes(y)} onClick={() => set((f) => ({ selectedYears: toggle(f.selectedYears, y) }))}>{y === 'Hazır' ? t('filters.readyNow') : y}</button>)}
              </div>
            </Group>
          )}

          {showPrice && (
            <Group title={t('filters.price')} open>
              <Range value={filters.priceRange} max={PRICE_MAX} onApply={(r) => set({ priceRange: r })} minLabel={t('filters.minTl')} maxLabel={t('filters.maxTl')} format={(v) => num(v)} />
            </Group>
          )}

          {count.all.area > 0 && (
            <Group title={t('filters.area')} open>
              <Range value={filters.areaRange} max={AREA_MAX} onApply={(r) => set({ areaRange: r })} minLabel={t('filters.min')} maxLabel={t('filters.max')} unit="m²" format={(v) => String(v)} />
            </Group>
          )}

          {showFloors && (
            <Group title={t('filters.floors')} open>
              <Range value={filters.katRange} max={KAT_MAX} onApply={(r) => set({ katRange: r })} minLabel={t('filters.min')} maxLabel={t('filters.max')} format={(v) => String(v)} />
            </Group>
          )}

          {pay.length > 0 && (
            <Group title={t('filters.payment')} open={filters.activePaymentFilters.length > 0}>
              {pay.map((x) => <Check key={x.value} checked={filters.activePaymentFilters.includes(x.value)} count={count.now.pay[x.value]} onChange={() => set((f) => ({ activePaymentFilters: toggle(f.activePaymentFilters, x.value) }))}>{t(x.lk)}</Check>)}
            </Group>
          )}
          {site.length > 0 && <Group title={t('filters.site')} open={site.some((x) => features.includes(x.id))}>{Amenity({ list: site })}</Group>}
          {flat.length > 0 && <Group title={t('filters.flat')} open={flat.some((x) => features.includes(x.id))}>{Amenity({ list: flat })}</Group>}

          {foreign.length > 0 ? (
            <Group title={t('filters.foreign')} open={foreign.some((x) => features.includes(x.tag))}>
              {foreign.map((x) => (
                <Check key={x.tag} checked={features.includes(x.tag)} count={count.now.foreign[x.tag]} onChange={() => toggleFeature(x.tag)}>
                  {t(x.lk)}<small>{`${num(x.usd)} $ `}{usdRate ? t('filters.approxTl', { n: num(Math.round((x.usd * usdRate) / 100000) / 10) }) : t('filters.andAbove')}</small>
                </Check>
              ))}
              <p className="sf-note">{t('filters.foreignNote')}</p>
            </Group>
          ) : (
            <Link href="/yabanci-alicilar" className="sf-guide">{t('footer.guide')}</Link>
          )}
        </div>

        <div className="sf-foot"><button type="button" className="hs-done" onClick={() => setIsMobileSidebarOpen(false)}>{filteredProperties.length ? t('hero.showN', { n: filteredProperties.length }) : t('hero.showNone')}</button></div>
      </aside>
    </>
  );
}
