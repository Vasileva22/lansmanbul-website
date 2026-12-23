import { useState, useEffect, useMemo, useRef } from 'react';
import { DEFAULT_FILTERS, matchProject, sortProjects, SORTS, unknownPriceCount, deliveryYear, isReady, filtersToQuery, queryToFilters, countFilters, locationLabel, pricedCount, isDefaultRange, MIN_PRICED, PRICE_MAX, AREA_MAX, KAT_MAX, PERMIT_KEY, VERIFIED_KEY } from '../lib/filters';
import { useRouter } from 'next/router';
import Head from 'next/head';

import Header from '../components/Header';
import Footer from '../components/Footer';
import HeroSearch from '../components/HeroSearch';
import PropertyCard from '../components/PropertyCard';
import CatalogMapView from '../components/CatalogMapView';
import SidebarFilters from '../components/SidebarFilters';
import { fetchCatalogProjects } from '../lib/projects';
import { useT } from '../lib/i18n';
import { jsonLd } from '../lib/safeHtml';
import { savePlace, returnedPlace } from '../lib/catalogPlace';

// Компонент Лайтбокса встроен напрямую в файл, исключая внешние импорты
function Lightbox({ photos, activeIndex, onClose, onPrev, onRight }) {
  const { t } = useT();
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onRight();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onRight]);

  if (!photos || photos.length === 0) return null;

  const Btn = (name, label, onClick, d) => (
    <button type="button" className={name} aria-label={label} onClick={(e) => { e.stopPropagation(); onClick(); }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg></button>
  );
  return (
    <div className="lb" role="dialog" aria-modal="true" onClick={onClose}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photos[activeIndex]} alt="" referrerPolicy="no-referrer" onClick={(e) => e.stopPropagation()} />
      {Btn('close', t('nav.close'), onClose, 'M6 6l12 12M18 6 6 18')}
      {photos.length > 1 && Btn('prev', t('card.prevPhoto'), onPrev, 'm15 6-6 6 6 6')}
      {photos.length > 1 && Btn('next', t('card.nextPhoto'), onRight, 'm9 6 6 6-6 6')}
      <span dir="ltr">{activeIndex + 1} / {photos.length}</span>
    </div>
  );
}

// Номера страниц: 1 … 4 5 6 … 11 (null — многоточие)
function pageNumbers(current, total) {
  const keep = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) { keep.add(2); keep.add(3); }
  if (current >= total - 2) { keep.add(total - 1); keep.add(total - 2); }
  const out = [];
  for (let i = 1; i <= total; i++) {
    if (keep.has(i)) out.push(i);
    else if (out[out.length - 1] !== null) out.push(null);
  }
  return out;
}

export default function Home({ initialProperties, initialUsdRate, origin = '' }) {
  const { t, locale, num } = useT();
  const router = useRouter();

  const [masterProperties, setMasterProperties] = useState(initialProperties || []);
  
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [layout, setLayout] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);

  const usdRate = initialUsdRate || null; // курс ЦБ Турции, обновляется на сервере раз в сутки
  const [sort, setSort] = useState('recommended');

  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    photos: [],
    activeIndex: 0,
  });

 const [filters, setFilters] = useState(DEFAULT_FILTERS);
  // «Режим иностранца» включается сам, когда выбран один из двух флажков в блоке «Yabancı alıcılar için»
  const isForeigner = filters.activeFeatureFilters.includes('Vatandaşlığa Uygun') || filters.activeFeatureFilters.includes('İkamete Uygun');

  // Безопасный клиентский fetch
  useEffect(() => {
    async function loadClientData() {
      if (masterProperties.length === 0) {
        try {
          const data = await fetchCatalogProjects();
          setMasterProperties(data);
        } catch (err) {
          console.error("Client fetch error:", err);
        }
      }
    }
    loadClientData();
  }, []);

  // Фильтры → адрес страницы (без перезагрузки и без прыжка наверх)
  const urlSynced = useRef(false);
  const stateRef = useRef(null);
  stateRef.current = { filters, sort };
  const pendingPage = useRef(null); // страница каталога, на которую возвращаем покупателя
  const pendingScroll = useRef(null); // карточка, к которой его вернуть
  useEffect(() => {
    if (!router.isReady || !urlSynced.current) return;
    const next = filtersToQuery(filters, sort);
    const cur = { ...router.query };
    delete cur.scrollto;
    const same = JSON.stringify(Object.entries(next).sort()) === JSON.stringify(Object.entries(cur).map(([k, v]) => [k, String(v)]).sort());
    if (!same) router.replace({ pathname: '/', query: next }, undefined, { shallow: true, scroll: false });
  }, [filters, sort, router.isReady]);

  // Единая функция синхронизации параметров фильтра из URL
  const syncFiltersFromUrl = (url) => {
    let searchString = '';
    if (typeof url === 'string') {
      searchString = url.includes('?') ? url.split('?')[1] : '';
    } else {
      searchString = typeof window !== 'undefined' ? window.location.search : '';
    }

    const params = new URLSearchParams(searchString);
    const scrollto = params.get('scrollto');
    // Все фильтры и сортировка берутся из адреса (ссылкой на подборку можно поделиться)
    const parsed = queryToFilters(Object.fromEntries(params.entries()));
    const changed = JSON.stringify([parsed.filters, parsed.sort]) !== JSON.stringify([stateRef.current.filters, stateRef.current.sort]);
    if (changed) { setFilters(parsed.filters); setSort(parsed.sort); }
    urlSynced.current = true;

    if (scrollto) pendingScroll.current = scrollto;
    return changed;
  };

  useEffect(() => {
    if (router.isReady) {
      const place = returnedPlace(router.asPath); // вернулись кнопкой «Назад» в браузере
      if (place) {
        pendingPage.current = place.page;
        setTimeout(() => window.scrollTo(0, place.y), 150); // карточки этой страницы списка уже на месте
      }
      const changed = syncFiltersFromUrl();
      if (!changed && pendingPage.current) { setCurrentPage(pendingPage.current); pendingPage.current = null; }
    }
  }, [router.isReady]);

  useEffect(() => {
    router.events.on('routeChangeComplete', syncFiltersFromUrl);
    return () => {
      router.events.off('routeChangeComplete', syncFiltersFromUrl);
    };
  }, [router]);

  const uniqueYears = useMemo(() => {
    const rel = masterProperties.filter((p) => !filters.selectedStatuses.length || filters.selectedStatuses.includes(String(p.project_status || p.konutcesit || '').trim()));
    const years = Array.from(new Set(rel.map(deliveryYear).filter(Boolean))).sort();
    return rel.some(isReady) ? ['Hazır', ...years] : years;
  }, [masterProperties, filters.selectedStatuses]);
// Логика фильтрации
  const filteredProperties = useMemo(
    () => sortProjects(masterProperties.filter((p) => matchProject(p, filters, { isForeigner })), sort),
    [masterProperties, filters, isForeigner, sort],
  );
  const activeFilterCount = useMemo(() => countFilters(filters), [filters]);
  // Сортировка по цене — только когда цены есть у нескольких проектов
  const sorts = useMemo(() => (pricedCount(masterProperties) >= MIN_PRICED ? SORTS : SORTS.filter((o) => !o.value.startsWith('price') || o.value === sort)), [masterProperties, sort]);
  // Все включённые фильтры одной строкой: видно, что выбрано, и каждый снимается отдельно
  const chips = useMemo(() => {
    const off = (field, v) => setFilters((prev) => ({ ...prev, [field]: prev[field].filter((x) => x !== v) }));
    const reset = (patch) => setFilters((prev) => ({ ...prev, ...patch }));
    const span = (r, max, fmt, unit) => `${r[0] > 0 ? fmt(r[0]) : ''}${r[1] < max ? `–${fmt(r[1])}` : '+'} ${unit}`.replace(/^–/, '≤ ');
    const feature = { 'Vatandaşlığa Uygun': 'filters.citizenship', 'İkamete Uygun': 'filters.residence', Deprem: 'filters.earthquake', [PERMIT_KEY]: 'filters.permit', [VERIFIED_KEY]: 'filters.verifiedOnly' };
    const pay = { 'Krediye uygun': 'filters.payCredit', 'Taksit imkanı': 'filters.payInstallment', 'Faizsiz taksit': 'filters.payNoInterest' };
    return [
      ...filters.selectedLocations.map((x) => [locationLabel(x), () => off('selectedLocations', x), x]),
      ...(filters.selectedPropertyType !== 'all' ? [[t(filters.selectedPropertyType === 'Villa' ? 'hero.typeVilla' : 'hero.typeFlat'), () => reset({ selectedPropertyType: 'all' }), 'type']] : []),
      ...filters.selectedRooms.map((x) => [/ve üzeri/i.test(x) ? '5+' : x, () => off('selectedRooms', x), x]),
      ...filters.selectedStatuses.map((x) => [t(`status.${x}`), () => off('selectedStatuses', x), x]),
      ...filters.selectedYears.map((x) => [x === 'Hazır' ? t('filters.readyNow') : x, () => off('selectedYears', x), x]),
      ...(isDefaultRange(filters.priceRange, PRICE_MAX) ? [] : [[span(filters.priceRange, PRICE_MAX, num, 'TL'), () => reset({ priceRange: [0, PRICE_MAX] }), 'price']]),
      ...(isDefaultRange(filters.areaRange, AREA_MAX) ? [] : [[span(filters.areaRange, AREA_MAX, num, 'm²'), () => reset({ areaRange: [0, AREA_MAX] }), 'area']]),
      ...(isDefaultRange(filters.katRange, KAT_MAX) ? [] : [[`${t('filters.floors')}: ${span(filters.katRange, KAT_MAX, num, '')}`, () => reset({ katRange: [0, KAT_MAX] }), 'kat']]),
      ...filters.activeFeatureFilters.map((x) => [feature[x] ? t(feature[x]) : t(`amenity.${x}`) !== `amenity.${x}` ? t(`amenity.${x}`) : x, () => off('activeFeatureFilters', x), x]),
      ...filters.activePaymentFilters.map((x) => [pay[x] ? t(pay[x]) : x, () => off('activePaymentFilters', x), x]),
    ];
  }, [filters, t, num]);
  const hiddenNoPrice = useMemo(() => unknownPriceCount(masterProperties, filters), [masterProperties, filters]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; } // при открытии страницу списка ставит код выше
    setCurrentPage(pendingPage.current || 1);
    pendingPage.current = null;
  }, [filters, sort, isForeigner]);

 const itemsPerPage = 12;
  const goToPage = (page) => {
    setCurrentPage(page);
    document.getElementById('custom-catalog-search')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);

  const paginatedProperties = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredProperties.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredProperties, currentPage, itemsPerPage]);

  // «Каталога dön» со страницы проекта: открываем ту страницу списка, где стоит карточка, и показываем её
  useEffect(() => {
    const id = pendingScroll.current;
    if (!id || !urlSynced.current) return undefined;
    const idx = filteredProperties.findIndex((p) => String(p.id) === String(id));
    if (idx < 0) return undefined;
    const page = Math.floor(idx / itemsPerPage) + 1;
    if (page !== currentPage) { setCurrentPage(page); return undefined; }
    const timer = setTimeout(() => {
      pendingScroll.current = null;
      const element = document.querySelector(`[data-id="${Number(id)}"]`);
      if (!element) return;
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('found');
      setTimeout(() => element.classList.remove('found'), 2500);
    }, 400);
    return () => clearTimeout(timer);
  }, [filteredProperties, currentPage]);

  // Запоминаем подборку и страницу, чтобы вернуть покупателя туда же
  useEffect(() => {
    if (!router.isReady || !urlSynced.current) return undefined;
    const save = () => savePlace(router.asPath, currentPage, window.scrollY);
    save();
    router.events.on('routeChangeStart', save);
    return () => router.events.off('routeChangeStart', save);
  }, [router.isReady, router.asPath, currentPage]);

 const handleClearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSort('recommended');
    router.push('/', undefined, { shallow: true });
  };

  const handleOpenLightbox = (photos, index) => {
    setLightboxState({
      isOpen: true,
      photos: photos,
      activeIndex: index,
    });
  };

  // Сохраняем каталог на время визита — «Избранное» откроется мгновенно
  useEffect(() => {
    try {
      if (masterProperties.length) sessionStorage.setItem('lb-catalog', JSON.stringify(masterProperties));
    } catch (e) { /* хранилище недоступно — не страшно */ }
  }, [masterProperties]);

  return (
    <>
      <Head>
        <title>{t('catalog.metaTitle')}</title>
        <meta name="description" content={t('catalog.metaDescription')} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="LansmanBul" />
        <meta property="og:title" content={t('catalog.metaTitle')} />
        <meta property="og:description" content={t('catalog.ogDescription')} />
        {origin && <meta property="og:image" content={`${origin}/api/og`} />}
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'LansmanBul',
          url: origin ? `${origin}/` : undefined,
          description: "Ankara'daki yeni konut projelerini tek yerde toplayan bilgi platformu.",
          inLanguage: locale,
        }) }} />
      </Head>
      <Header setFilters={setFilters} />

      <HeroSearch
        filters={filters}
        setFilters={setFilters}
        properties={masterProperties}
        uniqueYears={uniqueYears}
        resultCount={filteredProperties.length}
        onSearch={() => document.getElementById('custom-catalog-search')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
      />

      <section id="custom-catalog-search" className="ct">
        <SidebarFilters
          filteredProperties={filteredProperties}
          allProperties={masterProperties}
          filters={filters}
          setFilters={setFilters}
          onClearFilters={handleClearFilters}
          activeCount={activeFilterCount}
          isMobileSidebarOpen={isMobileSidebarOpen}
          setIsMobileSidebarOpen={setIsMobileSidebarOpen}
          isSidebarHidden={isSidebarHidden}
          usdRate={usdRate}
          uniqueYears={uniqueYears}
        />

        <div className={`ct-main${isSidebarHidden ? ' wide' : ''}`}>
          <div className="ct-bar">
            <h2>{t('catalog.listed', { n: filteredProperties.length })}</h2>
            <div className="ct-tools">
              <button type="button" className="ct-btn ct-f" onClick={() => (window.matchMedia('(max-width: 1024px)').matches ? setIsMobileSidebarOpen(true) : setIsSidebarHidden(!isSidebarHidden))}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
                <span>{isSidebarHidden ? t('catalog.showFilters') : t('catalog.filters')}</span>{activeFilterCount > 0 && <b>{activeFilterCount}</b>}
              </button>
              <label className="ct-sort"><span>{t('catalog.sortBy')}</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('catalog.sortAria')}>
                  {sorts.map((o) => <option key={o.value} value={o.value}>{t(`sort.${o.value}`)}</option>)}
                </select>
              </label>
              <div className="ct-view" role="group">
                <button type="button" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}>{t('catalog.gallery')}</button>
                <button type="button" aria-pressed={layout === 'map'} onClick={() => setLayout('map')}>{t('catalog.map')}</button>
              </div>
            </div>
          </div>
          {chips.length > 0 && (
            <div className="ct-chips">
              {chips.map(([label, remove, key]) => (
                <button type="button" key={key} onClick={remove} aria-label={`${t('catalog.removeFilter')}: ${label}`}><bdi>{label}</bdi><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
              ))}
              <button type="button" className="all" onClick={handleClearFilters}>{t('catalog.clearAll')}</button>
            </div>
          )}
          {hiddenNoPrice > 0 && <p className="ct-note">{t('catalog.hiddenNoPrice', { n: hiddenNoPrice })}</p>}

          {layout === 'map' ? (
            <CatalogMapView properties={filteredProperties} />
          ) : paginatedProperties.length > 0 ? (
           <div id="catalog-list" className="ct-grid">
              {paginatedProperties.map((property) => (
                <PropertyCard 
                  key={property.id} 
                  property={property} 
                  onImageClick={handleOpenLightbox}
                  selectedRooms={filters.selectedRooms}
                />
              ))}
            </div>
          ) : (
            <div className="ct-empty">
              <h3>{t('catalog.emptyTitle')}</h3>
              <p>{t('catalog.emptyText')}</p>
              <button type="button" className="pc-btn" onClick={handleClearFilters}>{t('catalog.clearFilters')}</button>
            </div>
          )}

          {layout === 'grid' && totalPages > 1 && (
            <div className="ct-pages">
              <button 
                type="button"
                aria-label={t('catalog.prevPage')}
                onClick={() => goToPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
              </button>
              
              {/* На телефоне 8+ кнопок не помещаются: показываем первую, последнюю и соседние страницы */}
              {pageNumbers(currentPage, totalPages).map((page, i) => page === null ? <span key={`gap-${i}`} aria-hidden="true">…</span> : (
                <button 
                  key={page}
                  className={currentPage === page ? 'on' : ''}
                  aria-current={currentPage === page ? 'page' : undefined}
                  onClick={() => goToPage(page)}
                >
                  {page}
                </button>
              ))}

              <button 
                type="button"
                aria-label={t('catalog.nextPage')}
                onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
              </button>
            </div>
          )}


        </div>
      </section>

      {/* О сервисе: три факта и связь */}
      <section className="ab">
        <div className="ab-in">
          <div className="ab-head"><h2>{t('about.title')}</h2><p>{t('about.desc')}</p></div>
          <div className="ab-cols">
            {['c1', 'c2', 'c3'].map((k) => <div key={k}><h3>{t(`about.${k}t`)}</h3><p>{t(`about.${k}d`)}</p></div>)}
          </div>
          <div className="ab-help">
            <div><b>{t('about.helpTitle')}</b><span>{t('about.helpText')}</span></div>
            <a href="https://wa.me/905459418536" target="_blank" rel="noopener noreferrer" className="pc-btn">{t('about.helpButton')}</a>
          </div>
        </div>
      </section>

      {/* ПРЕДСТАВЛЕНИЕ ЛАЙТБОКСА ПО КЛИКУ НА ФОТО */}
      {lightboxState.isOpen && (
        <Lightbox 
          photos={lightboxState.photos}
          activeIndex={lightboxState.activeIndex}
          onClose={() => setLightboxState(prev => ({ ...prev, isOpen: false }))}
          onPrev={() => setLightboxState(prev => ({
            ...prev,
            activeIndex: (prev.activeIndex - 1 + prev.photos.length) % prev.photos.length
          }))}
          onRight={() => setLightboxState(prev => ({
            ...prev,
            activeIndex: (prev.activeIndex + 1) % prev.photos.length
          }))}
        />
      )}

      <Footer setFilters={setFilters} />
    </>
  );
}

export async function getServerSideProps({ req }) {
  try {
    const { getCatalogProjects } = await import('../lib/projectsServer');
    const { getUsdRate } = await import('../lib/fx');
    const [properties, fx] = await Promise.all([getCatalogProjects(), getUsdRate().catch(() => ({ rate: null }))]);
    const { siteOrigin } = await import('../lib/siteOrigin');
    return { props: { initialProperties: properties || [], initialUsdRate: fx.rate || null, origin: siteOrigin(req) } };
  } catch (err) {
    console.error("Server-side properties fetch error:", err);
    return { props: { initialProperties: [] } };
  }
}
