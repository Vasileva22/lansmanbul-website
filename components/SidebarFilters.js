import { hasFeature, FEATURE_RULES, AMENITIES, PERMIT_KEY, matchProject, DEFAULT_FILTERS } from '../lib/filters';
import { useT } from '../lib/i18n';
import { useEffect, useRef, useState, useMemo } from 'react';

export default function SidebarFilters({
  filteredProperties,
  allProperties = [],
  totalCount,
  filters,
  setFilters,
  onClearFilters,
  isMobileSidebarOpen,
  setIsMobileSidebarOpen,
  isSidebarHidden,
  isForeigner,
  setIsForeigner,
  usdRate,
  uniqueYears = [],
  uniqueFeatures = []
}) {
  const { ymapsLang, t, num: fmtNum } = useT();const sidebarContainerRef = useRef(null);
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const mapLoaded = useRef(false);

  const areaSliderRef = useRef(null);
  const katSliderRef = useRef(null);
  const priceSliderRef = useRef(null);

  const areaSliderInst = useRef(null);
  const katSliderInst = useRef(null);
  const priceSliderInst = useRef(null);

  const [isTagsExpanded, setIsTagsExpanded] = useState(false);

  // Автоматический расчет прилипания низа сайдбара к низу экрана
  useEffect(() => {
    if (typeof window === 'undefined') return;

    function calcSticky() {
      if (!sidebarContainerRef.current || window.innerWidth <= 1024) return;
      const wH = window.innerHeight;
      const sH = sidebarContainerRef.current.offsetHeight || 0;

      if (sH > wH - 110) {
        sidebarContainerRef.current.style.setProperty('--sidebar-sticky-top', `${wH - sH - 20}px`);
      } else {
        sidebarContainerRef.current.style.setProperty('--sidebar-sticky-top', '100px');
      }
    }

    const timer = setTimeout(calcSticky, 100);
    window.addEventListener('resize', calcSticky);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calcSticky);
    };
  }, [isTagsExpanded]);

  // === Безопасный Emlakjet Smart Sticky (после объявления всех useState) ===
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateStickyPosition = () => {
      if (!sidebarContainerRef.current || window.innerWidth <= 1024) return;
      const windowHeight = window.innerHeight;
      const sidebarHeight = sidebarContainerRef.current.offsetHeight || 0;

      if (sidebarHeight > windowHeight - 110) {
        const bottomStickyTop = windowHeight - sidebarHeight - 15;
        sidebarContainerRef.current.style.setProperty('--sidebar-sticky-top', `${bottomStickyTop}px`);
      } else {
        sidebarContainerRef.current.style.setProperty('--sidebar-sticky-top', '100px');
      }
    };

    // Запускаем через requestAnimationFrame, чтобы DOM успел полностью отрисоваться
    const rafId = requestAnimationFrame(updateStickyPosition);
    window.addEventListener('resize', updateStickyPosition);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateStickyPosition);
    };
  }, [filteredProperties?.length, isTagsExpanded]);
  // СВЕРХБЫСТРЫЙ КЭШ ПОДСЧЕТА ВСЕХ УДОБСТВ ЗА ОДИН ПРОХОД
  const featureCounts = useMemo(() => {
    const counts = {};
    Object.keys(FEATURE_RULES).forEach((k) => { counts[k] = (filteredProperties || []).filter((p) => hasFeature(p, k)).length; });
    return counts;
  }, [filteredProperties]);

  // Сколько проектов с этим вариантом во всём каталоге: варианты с нулём не показываем (кроме уже выбранных)
  const PAY_VALUES = ['Krediye uygun', 'Taksit imkanı', 'Faizsiz taksit'];
  const allCounts = useMemo(() => {
    const counts = {};
    Object.keys(FEATURE_RULES).forEach((k) => { counts[k] = allProperties.filter((p) => hasFeature(p, k)).length; });
    PAY_VALUES.forEach((v) => { counts[`pay:${v}`] = allProperties.filter((p) => matchProject(p, { ...DEFAULT_FILTERS, activePaymentFilters: [v] })).length; });
    return counts;
  }, [allProperties]);
  const payCounts = useMemo(() => {
    const counts = {};
    PAY_VALUES.forEach((v) => { counts[v] = (filteredProperties || []).filter((p) => matchProject(p, { ...DEFAULT_FILTERS, activePaymentFilters: [v] })).length; });
    return counts;
  }, [filteredProperties]);
  const visibleFeature = (id) => filters.activeFeatureFilters.includes(id) || (allCounts[id] || 0) > 0;
  const siteItems = AMENITIES.filter((x) => x.group !== 'daire' && visibleFeature(x.id));
  const flatItems = AMENITIES.filter((x) => x.group === 'daire' && visibleFeature(x.id));
  const payItems = [
    { label: t('filters.payCredit'), value: 'Krediye uygun' },
    { label: t('filters.payInstallment'), value: 'Taksit imkanı' },
    { label: t('filters.payNoInterest'), value: 'Faizsiz taksit' },
  ].filter((x) => filters.activePaymentFilters.includes(x.value) || (allCounts[`pay:${x.value}`] || 0) > 0);
  // Локальные состояния для Цены
  const [minPriceInput, setMinPriceInput] = useState(filters.priceRange[0]);
  const [maxPriceInput, setMaxPriceInput] = useState(filters.priceRange[1]);

  // Локальные состояния для Площади
  const [minAreaInput, setMinAreaInput] = useState(filters.areaRange[0]);
  const [maxAreaInput, setMaxAreaInput] = useState(filters.areaRange[1]);

  // Локальные состояния для Этажей
  const [minKatInput, setMinKatInput] = useState(filters.katRange[0]);
  const [maxKatInput, setMaxKatInput] = useState(filters.katRange[1]);

  // Синхронизация Цены при изменениях извне (например, при сбросе фильтров)
  useEffect(() => {
    setMinPriceInput(filters.priceRange[0]);
    setMaxPriceInput(filters.priceRange[1]);
  }, [filters.priceRange]);

  // Синхронизация Площади при изменениях извне
  useEffect(() => {
    setMinAreaInput(filters.areaRange[0]);
    setMaxAreaInput(filters.areaRange[1]);
  }, [filters.areaRange]);

  // Синхронизация Этажей при изменениях извне
  useEffect(() => {
    setMinKatInput(filters.katRange[0]);
    setMaxKatInput(filters.katRange[1]);
  }, [filters.katRange]);

  // Обработчик выбора года
  const handleYearToggle = (year) => {
    const activeYears = filters.selectedYears || [];
    const updated = activeYears.includes(year)
      ? activeYears.filter((y) => y !== year)
      : [...activeYears, year];
    
    setFilters((prev) => ({ ...prev, selectedYears: updated }));
  };

// Яндекс.Карты (отложенная мягкая загрузка, освобождающая главный поток)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const timer = setTimeout(() => {
      const initMapInstance = () => {
        if (window.ymaps && !mapInstance.current && mapRef.current) {
          window.ymaps.ready(() => {
            mapInstance.current = new window.ymaps.Map(mapRef.current, {
              center: [39.9334, 32.8597],
              zoom: 10,
              controls: [],
            });
            mapLoaded.current = true;
            drawMapPlacemarks();
          });
        }
      };

      if (!window.ymaps && !document.getElementById('yandex-maps-script')) {
        const script = document.createElement('script');
        script.id = 'yandex-maps-script';
        script.src = 'https://api-maps.yandex.ru/2.1/?apikey=' + (process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY || '') + '&lang=' + ymapsLang;
        script.type = 'text/javascript';
        script.onload = initMapInstance;
        document.head.appendChild(script);
      } else {
        initMapInstance();
      }
    }, 400); // 400ms задержка дает странице мгновенно отрисоваться без фризов!

    return () => {
      clearTimeout(timer);
      if (mapInstance.current) {
        mapInstance.current.destroy();
        mapInstance.current = null;
        mapLoaded.current = false;
      }
    };
  }, []);

  const drawMapPlacemarks = () => {
    if (!mapInstance.current || !mapLoaded.current) return;

    mapInstance.current.geoObjects.removeAll();

    filteredProperties.forEach((property) => {
      let lat = parseFloat(property.latitude);
      let lon = parseFloat(property.longitude);

      if (isNaN(lat) || isNaN(lon)) {
        const coordRaw = property.Koordinat || property['`Koordinat`'];
        if (coordRaw) {
          const parts = String(coordRaw).split(',');
          if (parts.length === 2) {
            lat = parseFloat(parts[0].trim());
            lon = parseFloat(parts[1].trim());
          }
        }
      }

      if (!isNaN(lat) && !isNaN(lon)) {
        const title = property.testproje || "Konut Projesi";
        const priceFormatted = property.Fiyat 
          ? t('card.priceFrom', { price: fmtNum(String(property.Fiyat).replace(/[^0-9]/g, '')) + ' TL' })
          : t('filters.mapNoPrice');

        const placemark = new window.ymaps.Placemark([lat, lon], {
          balloonContentHeader: '<strong>' + title + '</strong>',
          balloonContentBody: priceFormatted,
          hintContent: title,
        }, {
          preset: 'islands#dotIcon',
          iconColor: '#0F6E56',
        });

        mapInstance.current.geoObjects.add(placemark);
      }
    });

    if (mapInstance.current.geoObjects.getLength() > 0) {
      mapInstance.current.setBounds(mapInstance.current.geoObjects.getBounds(), {
        checkZoomRange: true,
        zoomMargin: 15,
      });
    }
  };

  useEffect(() => {
    drawMapPlacemarks();
  }, [filteredProperties]);

  // Клиентский импорт noUiSlider и привязка к событию 'slide'
  useEffect(() => {
    if (typeof window === 'undefined') return;

    import('nouislider').then((noUiSliderModule) => {
      const noUiSlider = noUiSliderModule.default || noUiSliderModule;

      // Инициализация слайдера площади
      if (areaSliderRef.current && !areaSliderInst.current) {
        areaSliderInst.current = noUiSlider.create(areaSliderRef.current, {
          start: [filters.areaRange[0], filters.areaRange[1]],
          connect: true,
          range: { min: 0, max: 500 },
          step: 1,
        });

        areaSliderInst.current.on('slide', (values) => {
          const range = values.map(Math.round);
          setFilters((prev) => ({ ...prev, areaRange: range }));
        });
      }

      // Инициализация слайдера этажей
      if (katSliderRef.current && !katSliderInst.current) {
        katSliderInst.current = noUiSlider.create(katSliderRef.current, {
          start: [filters.katRange[0], filters.katRange[1]],
          connect: true,
          range: { min: 0, max: 40 },
          step: 1,
        });

        katSliderInst.current.on('slide', (values) => {
          const range = values.map(Math.round);
          setFilters((prev) => ({ ...prev, katRange: range }));
        });
      }

      // Инициализация слайдера цен
      if (priceSliderRef.current && !priceSliderInst.current) {
        priceSliderInst.current = noUiSlider.create(priceSliderRef.current, {
          start: [filters.priceRange[0], filters.priceRange[1]],
          connect: true,
          range: { min: 0, max: 50000000 },
          step: 1000,
        });

        priceSliderInst.current.on('slide', (values) => {
          const range = values.map(Math.round);
          setFilters((prev) => ({ ...prev, priceRange: range }));
        });
      }
    }).catch(err => {
      console.error("nouislider yukleme hatasi:", err);
    });

    return () => {
      if (areaSliderInst.current) { areaSliderInst.current.destroy(); areaSliderInst.current = null; }
      if (katSliderInst.current) { katSliderInst.current.destroy(); katSliderInst.current = null; }
      if (priceSliderInst.current) { priceSliderInst.current.destroy(); priceSliderInst.current = null; }
    };
  }, []);

  // Синхронизация ползунков слайдеров
  useEffect(() => {
    if (areaSliderInst.current) {
      const current = areaSliderInst.current.get().map(Math.round);
      if (current[0] !== filters.areaRange[0] || current[1] !== filters.areaRange[1]) {
        areaSliderInst.current.set(filters.areaRange);
      }
    }
    if (katSliderInst.current) {
      const current = katSliderInst.current.get().map(Math.round);
      if (current[0] !== filters.katRange[0] || current[1] !== filters.katRange[1]) {
        katSliderInst.current.set(filters.katRange);
      }
    }
    if (priceSliderInst.current) {
      const current = priceSliderInst.current.get().map(Math.round);
      if (current[0] !== filters.priceRange[0] || current[1] !== filters.priceRange[1]) {
        priceSliderInst.current.set(filters.priceRange);
      }
    }
  }, [filters.areaRange, filters.katRange, filters.priceRange]);



  const handleTagToggle = (tag) => {
    const isSelected = filters.activeFeatureFilters.includes(tag);
    const updated = isSelected
      ? filters.activeFeatureFilters.filter((t) => t !== tag)
      : [...filters.activeFeatureFilters, tag];
    
    setFilters((prev) => ({ ...prev, activeFeatureFilters: updated }));
  };

  const handlePaymentToggle = (payment) => {
    const isChecked = filters.activePaymentFilters.includes(payment);
    const updated = isChecked
      ? filters.activePaymentFilters.filter((p) => p !== payment)
      : [...filters.activePaymentFilters, payment];

    setFilters((prev) => ({ ...prev, activePaymentFilters: updated }));
  };

  const handleManualPriceApply = () => {
    setFilters((prev) => ({
      ...prev,
      priceRange: [minPriceInput, maxPriceInput],
    }));
  };
return (
    <>
      <div 
        className={'sidebar-mobile-overlay ' + (isMobileSidebarOpen ? 'show' : '')}
        onClick={() => setIsMobileSidebarOpen(false)}
      ></div>

      <aside 
        ref={sidebarContainerRef}
        className={'sb ' + (isSidebarHidden ? 'sidebar-hidden' : '') + ' ' + (isMobileSidebarOpen ? 'sidebar-mobile-show' : '')} 
        id="sb"
        aria-label={t('filters.title')}
      >
        {/* ШАПКА ФИЛЬТРА СТРОГО ПО ПРОТОТИПУ */}
        <div className="sbh">
          <div className="t">
            <h2>{t('filters.title')}</h2>
            <button 
              type="button" 
              className="sbx" 
              onClick={() => setIsMobileSidebarOpen(false)} 
              aria-label={t('nav.close')}
            >
              ×
            </button>
          </div>
          <p>
            {t('filters.listed', { n: totalCount })} ·{' '}
            <button type="button" className="clr" onClick={onClearFilters}>
              {t('filters.clear')}
            </button>
          </p>
        </div>

        {/* ТЕЛО САЙДБАРА С АККОРДЕОНАМИ DETAILS/SUMMARY */}
        <div className="sbb">
          
          {/* Иностранным покупателям: всегда на виду, без скрытого «режима» */}
            <details>
              <summary>{t('filters.foreign')}</summary>
              <div className="dl">
                {[
                  { tag: 'Vatandaşlığa Uygun', label: t('filters.citizenship'), usd: 400000 },
                  { tag: 'İkamete Uygun', label: t('filters.residence'), usd: 200000 },
                ].map((o) => (
                  <label key={o.tag} className="row">
                    <input type="checkbox" checked={filters.activeFeatureFilters.includes(o.tag)} onChange={() => handleTagToggle(o.tag)} />
                    <span>
                      {o.label}
                      <small style={{ display: 'block', color: '#5B6B68', fontSize: 11.5 }}>
                        {`${fmtNum(o.usd)} $ `}
                        {usdRate ? t('filters.approxTl', { n: fmtNum(Math.round((o.usd * usdRate) / 100000) / 10) }) : t('filters.andAbove')}
                      </small>
                    </span>
                  </label>
                ))}
                <p style={{ fontSize: 11.5, color: '#5B6B68', lineHeight: 1.45, margin: '6px 0 0' }}>
                  {t('filters.foreignNote')}
                </p>
              </div>
            </details>

          {/* Доверие: проверенное разрешение на строительство (показываем, когда такие проекты есть) */}
          {visibleFeature(PERMIT_KEY) && (
            <div className="dl" style={{ padding: '4px 0 2px' }}>
              <label className="row" title={t('filters.permitHint')} style={{ opacity: !filters.activeFeatureFilters.includes(PERMIT_KEY) && !featureCounts[PERMIT_KEY] ? 0.45 : 1 }}>
                <input type="checkbox" checked={filters.activeFeatureFilters.includes(PERMIT_KEY)} onChange={() => handleTagToggle(PERMIT_KEY)} />
                <span style={{ fontWeight: 700 }}>📄 {t('filters.permit')}</span>
                <em>{featureCounts[PERMIT_KEY] || 0}</em>
              </label>
            </div>
          )}

          {/* 1. СТАТУС ПРОЕКТА */}
          <details open>
            <summary>{t('filters.status')}</summary>
            <div className="chips">
              {['Lansman', 'Devam ediyor', 'Tamamlandı'].map((st) => {
                const isSelected = (filters.selectedStatuses || []).includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    className="chip"
                    aria-pressed={isSelected}
                    onClick={() => {
                      const updated = isSelected
                        ? (filters.selectedStatuses || []).filter((s) => s !== st)
                        : [...(filters.selectedStatuses || []), st];
                      setFilters((prev) => ({ ...prev, selectedStatuses: updated }));
                    }}
                  >
                    {t(`status.${st}`)}
                  </button>
                );
              })}
            </div>
          </details>

          {/* 2. ГОД СДАЧИ */}
          {uniqueYears.length > 0 && (
            <details open>
              <summary>{t('filters.year')}</summary>
              <div className="chips">
                {uniqueYears.map((year) => {
                  const isActive = (filters.selectedYears || []).includes(year);
                  return (
                    <button
                      key={year}
                      type="button"
                      className="chip"
                      aria-pressed={isActive}
                      onClick={() => handleYearToggle(year)}
                    >
                      {year === 'Hazır' ? t('filters.readyNow') : year}
                    </button>
                  );
                })}
              </div>
            </details>
          )}

          {/* 3. МЕТРАЖ */}
          <details open>
            <summary>{t('filters.area')}</summary>
            <div className="rng">
              <input 
                type="text"
                inputMode="numeric"
                placeholder={t('filters.min')}
                value={minAreaInput === 0 ? '' : minAreaInput}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  setMinAreaInput(val);
                  const num = parseInt(val);
                  if (!isNaN(num)) setFilters((prev) => ({ ...prev, areaRange: [num, prev.areaRange[1]] }));
                }}
                onBlur={() => {
                  if (minAreaInput === "" || isNaN(parseInt(minAreaInput))) {
                    setMinAreaInput(0);
                    setFilters((prev) => ({ ...prev, areaRange: [0, prev.areaRange[1]] }));
                  }
                }}
              />
              <span>–</span>
              <input 
                type="text" 
                inputMode="numeric"
                placeholder={t('filters.max')}
                value={maxAreaInput === 500 ? '' : maxAreaInput}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  setMaxAreaInput(val);
                  const num = parseInt(val);
                  if (!isNaN(num)) setFilters((prev) => ({ ...prev, areaRange: [prev.areaRange[0], num] }));
                }}
                onBlur={() => {
                  if (maxAreaInput === "" || isNaN(parseInt(maxAreaInput))) {
                    setMaxAreaInput(500);
                    setFilters((prev) => ({ ...prev, areaRange: [prev.areaRange[0], 500] }));
                  }
                }}
              />
            </div>
            <div ref={areaSliderRef} className="luxe-slider-track"></div>
          </details>

          {/* 4. ЭТАЖНОСТЬ */}
          <details>
            <summary>{t('filters.floors')}</summary>
            <div className="rng">
              <input 
                type="text" 
                inputMode="numeric"
                placeholder={t('filters.min')}
                value={minKatInput === 0 ? '' : minKatInput}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  setMinKatInput(val);
                  const num = parseInt(val);
                  if (!isNaN(num)) setFilters((prev) => ({ ...prev, katRange: [num, prev.katRange[1]] }));
                }}
                onBlur={() => {
                  if (minKatInput === "" || isNaN(parseInt(minKatInput))) {
                    setMinKatInput(0);
                    setFilters((prev) => ({ ...prev, katRange: [0, prev.katRange[1]] }));
                  }
                }}
              />
              <span>–</span>
              <input 
                type="text" 
                inputMode="numeric"
                placeholder={t('filters.max')}
                value={maxKatInput === 40 ? '' : maxKatInput}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  setMaxKatInput(val);
                  const num = parseInt(val);
                  if (!isNaN(num)) setFilters((prev) => ({ ...prev, katRange: [prev.katRange[0], num] }));
                }}
                onBlur={() => {
                  if (maxKatInput === "" || isNaN(parseInt(maxKatInput))) {
                    setMaxKatInput(40);
                    setFilters((prev) => ({ ...prev, katRange: [prev.katRange[0], 40] }));
                  }
                }}
              />
            </div>
            <div ref={katSliderRef} className="luxe-slider-track"></div>
          </details>

          {/* 5. ЦЕНА */}
          <details open>
            <summary>{t('filters.price')}</summary>
            <div className="rng">
              <input 
                type="text"
                placeholder={t('filters.minTl')}
                value={minPriceInput ? fmtNum(minPriceInput) : ''}
                onChange={(e) => {
                  const num = parseInt(e.target.value.replace(/\D/g, '')) || 0;
                  setMinPriceInput(num);
                }}
                onBlur={handleManualPriceApply}
              />
              <span>–</span>
              <input 
                type="text"
                placeholder={t('filters.maxTl')}
                value={maxPriceInput ? fmtNum(maxPriceInput) : ''}
                onChange={(e) => {
                  const num = parseInt(e.target.value.replace(/\D/g, '')) || 0;
                  setMaxPriceInput(num);
                }}
                onBlur={handleManualPriceApply}
              />
            </div>
            <div ref={priceSliderRef} className="luxe-slider-track"></div>
          </details>

          {/* 6. УДОБСТВА ЖК */}
          {siteItems.length > 0 && (
          <details>
            <summary>{t('filters.site')}</summary>
            <div className="dl">
              {siteItems.map((x) => ({ id: x.id, label: t(`amenity.${x.id}`) })).map((item) => {
                const isChecked = filters.activeFeatureFilters.includes(item.id);
                const matchCount = featureCounts[item.id] || 0;
                return (
                  <label key={item.id} className="row" style={{ opacity: !isChecked && !matchCount ? 0.45 : 1 }}>
                    <input 
                      type="checkbox" 
                      checked={isChecked}
                      onChange={() => handleTagToggle(item.id)}
                    />
                    <span>{item.label}</span>
                    <em>{matchCount}</em>
                  </label>
                );
              })}
            </div>
          </details>

          )}

          {/* 7. ВНУТРЕННИЕ ОСОБЕННОСТИ КВАРТИРЫ */}
          {flatItems.length > 0 && (
          <details>
            <summary>{t('filters.flat')}</summary>
            <div className="dl">
              {flatItems.map((x) => ({ id: x.id, label: t(`amenity.${x.id}`) })).map((item) => {
                const isChecked = filters.activeFeatureFilters.includes(item.id);
                const matchCount = featureCounts[item.id] || 0;
                return (
                  <label key={item.id} className="row" style={{ opacity: !isChecked && !matchCount ? 0.45 : 1 }}>
                    <input 
                      type="checkbox" 
                      checked={isChecked}
                      onChange={() => handleTagToggle(item.id)}
                    />
                    <span>{item.label}</span>
                    <em>{matchCount}</em>
                  </label>
                );
              })}
            </div>
          </details>

          )}

          {/* 8. ОПЛАТА */}
          {payItems.length > 0 && (
          <details>
            <summary>{t('filters.payment')}</summary>
            <div className="dl">
              {payItems.map((pay) => {
                const isChecked = filters.activePaymentFilters.includes(pay.value);
                return (
                  <label key={pay.value} className="row" style={{ opacity: !isChecked && !payCounts[pay.value] ? 0.45 : 1 }}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handlePaymentToggle(pay.value)}
                    />
                    <span>{pay.label}</span>
                    <em>{payCounts[pay.value] || 0}</em>
                  </label>
                );
              })}
            </div>
          </details>
          )}

        </div>
      </aside>
    </>
  );
}
