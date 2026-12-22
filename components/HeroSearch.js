import { useState, useEffect, useRef, useMemo } from 'react';

// Бюджет: реальные диапазоны новостроек Анкары. Верхняя граница 50 млн = «и выше» (см. lib/filters.js)
const BUDGETS = [
  { key: 'a', lk: 'hero.budgetUpTo', v: { a: 5 }, range: [0, 5000000] },
  { key: 'b', lk: 'hero.budgetRange', v: { a: 5, b: 10 }, range: [5000000, 10000000] },
  { key: 'c', lk: 'hero.budgetRange', v: { a: 10, b: 20 }, range: [10000000, 20000000] },
  { key: 'd', lk: 'hero.budgetRange', v: { a: 20, b: 35 }, range: [20000000, 35000000] },
  { key: 'e', lk: 'hero.budgetFrom', v: { a: 35 }, range: [35000000, 50000000] },
];
import { useRouter } from 'next/router';
import { useT } from '../lib/i18n';
import { PROPERTY_TYPES, typeMatches, existingRooms, QUICK_ROOMS, roomsOf, roomMatches, normSearch } from '../lib/filters';

export default function HeroSearch({
  filters,
  setFilters,
  uniqueRooms = [],
  uniqueStatuses = [],
  properties = [],
  onSearch,
}) {
  const { t } = useT();
  const router = useRouter();
  const [activeDropdown, setActiveDropdown] = useState(null); // 'location', 'room', 'status'
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDistricts, setExpandedDistricts] = useState([]); // <--- ДОБАВИТЬ ЭТУ СТРОЧКУ
  const dropdownRef = useRef(null);

  // Текущий выбранный город из фильтра (по умолчанию Ankara)
  const currentCity = filters.selectedCity || 'Ankara';

  // Закрытие выпадающего окна при клике вне его
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Блокировка фонового скролла на мобильных при открытом меню
  useEffect(() => {
    if (activeDropdown && window.innerWidth <= 1024) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeDropdown]);

  // Фильтр от спама и мусорных строк парсера
  const isCleanString = (str) => {
    if (!str || typeof str !== 'string') return false;
    const lower = str.toLowerCase().trim();
    if (lower.length < 2) return false;
    const spamWords = ['müşteri', 'hizmet', 'sahibinden', 'emlakjet', 'telefon', 'call', 'center', '054', '055', 'danışman'];
    return !spamWords.some(w => lower.includes(w));
  };
// Проекты текущего города
  const cityProps = useMemo(() => properties.filter((p) => {
    const pCity = (p.city || 'Ankara').toLowerCase();
    return currentCity === 'Tümü' || pCity.includes(currentCity.toLowerCase());
  }), [properties, currentCity]);

  // Типы жилья, которые реально есть (кнопки «Daire / Villa» показываем, только если вилл > 0)
  const typeCounts = useMemo(() => Object.fromEntries(
    PROPERTY_TYPES.map((t) => [t, cityProps.filter((p) => typeMatches(p, t)).length])
  ), [cityProps]);
  const showTypes = PROPERTY_TYPES.filter((t) => typeCounts[t] > 0).length > 1;

  // Планировки, которые РЕАЛЬНО есть у проектов выбранного типа: 1 салон и 2+ салона
  const availableRoomsForType = useMemo(() => {
    const type = filters.selectedPropertyType;
    const scoped = !type || type === 'all' ? cityProps : cityProps.filter((p) => typeMatches(p, type));
    const rooms = existingRooms(scoped);
    return {
      hasProjects: scoped.length > 0,
      salons1: rooms.filter((r) => Number(r.split('+')[1]) <= 1),
      salons2: rooms.filter((r) => Number(r.split('+')[1]) >= 2),
    };
  }, [cityProps, filters.selectedPropertyType]);

  // Быстрые кнопки — только те, для которых есть проекты
  const quickRooms = useMemo(() => QUICK_ROOMS.filter((q) => cityProps.some((p) => roomsOf(p).some((r) => roomMatches(r, q.value)))), [cityProps]);

  // 1. ДИНАМИЧЕСКИЙ РАСЧЕТ ГОРОДОВ И КОЛИЧЕСТВА ПРОЕКТОВ ИЗ БАЗЫ
  const availableCities = useMemo(() => {
    const targetCities = ['Ankara', 'İstanbul', 'Antalya'];
    
    return targetCities.map((cityName) => {
      const count = properties.filter((p) => {
        const c = (p.city || 'Ankara').toLowerCase();
        return c.includes(cityName.toLowerCase());
      }).length;

      return {
        name: cityName,
        count: count,
        isAvailable: count > 0,
      };
    });
  }, [properties]);

  // 2. ДИНАМИЧЕСКИЙ СПИСОК РАЙОНОВ ТЕКУЩЕГО ГОРОДА (В АЛФАВИТНОМ ПОРЯДКЕ С ПОДСЧЕТОМ)
 const cityDistrictsWithCount = useMemo(() => {
    const map = new Map();

    properties.forEach((p) => {
      const pCity = (p.city || 'Ankara').toLowerCase();
      if (currentCity !== 'Tümü' && !pCity.includes(currentCity.toLowerCase())) {
        return;
      }

      const rawDistrict = p.district || (p['İlçe/Semt'] ? p['İlçe/Semt'].split(/\s+/)[0] : '');
      if (!isCleanString(rawDistrict)) return;

      // Извлекаем микрорайон
      let subArea = p.mahalle || '';
      if (!subArea && p['İlçe/Semt'] && p['İlçe/Semt'].includes(rawDistrict)) {
        subArea = p['İlçe/Semt'].replace(rawDistrict, '').trim();
      }

      // Отсекаем дубли (если микрорайон называется так же, как и район)
      if (subArea.toLowerCase() === rawDistrict.toLowerCase()) {
        subArea = '';
      }

      if (!map.has(rawDistrict)) {
        map.set(rawDistrict, { name: rawDistrict, count: 0, subMap: new Map() });
      }

      const item = map.get(rawDistrict);
      item.count += 1;
      if (subArea && isCleanString(subArea)) {
        item.subMap.set(subArea, (item.subMap.get(subArea) || 0) + 1);
      }
    });

    return Array.from(map.values())
      .map((item) => ({
        name: item.name,
        count: item.count,
        subAreas: Array.from(item.subMap.entries()).map(([subName, subCount]) => ({ name: subName, count: subCount })),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  }, [properties, currentCity]);

  // 3. УМНЫЙ ПОИСК (OMNIBOX) ПРИ ВВОДЕ ТЕКСТА
  const searchResults = useMemo(() => {
    const q = normSearch(searchQuery); // «incek» находит «İncek», «golbasi» — «Gölbaşı»

    if (!q) {
      return {
        matchedCities: [],
        matchedDistricts: cityDistrictsWithCount,
        matchedMahalles: [],
        matchedProjects: [],
      };
    }

    // Совпадения по городам
    const matchedCities = availableCities.filter(c => normSearch(c.name).includes(q));

    // Совпадения по районам
    const matchedDistricts = cityDistrictsWithCount.filter(d => normSearch(d.name).includes(q));

    // Совпадения по махалле (микрорайонам)
    const mahalleMap = new Map();
    properties.forEach(p => {
      const m = p.mahalle;
      if (isCleanString(m) && normSearch(m).includes(q)) {
        const districtName = p.district || p['İlçe/Semt'] || '';
        const cityName = p.city || 'Ankara';
        const key = `${m} (${districtName} / ${cityName})`;
        mahalleMap.set(key, { mahalle: m, district: districtName, city: cityName });
      }
    });
    const matchedMahalles = Array.from(mahalleMap.values()).slice(0, 4);

    // Совпадения по названиям конкретных ЖК
    const matchedProjects = properties
      .filter(p => normSearch(p.testproje).includes(q))
      .slice(0, 6);

    return {
      matchedCities,
      matchedDistricts,
      matchedMahalles,
      matchedProjects,
    };
  }, [searchQuery, cityDistrictsWithCount, availableCities, properties]);

  // Переключение города
  const handleCitySelect = (cityName) => {
    setFilters((prev) => ({
      ...prev,
      selectedCity: cityName,
      selectedLocations: [], // сбрасываем старые районы при смене города
    }));
    setSearchQuery('');
  };

  // Переключение выбора района
  const handleLocationToggle = (locName) => {
    const isSelected = filters.selectedLocations.includes(locName);
    const updated = isSelected
      ? filters.selectedLocations.filter((item) => item !== locName)
      : [...filters.selectedLocations, locName];

    setFilters((prev) => ({ ...prev, selectedLocations: updated }));
  };

  const handleRoomToggle = (room) => {
    const isSelected = filters.selectedRooms.includes(room);
    const updated = isSelected
      ? filters.selectedRooms.filter((item) => item !== room)
      : [...filters.selectedRooms, room];

    setFilters((prev) => ({ ...prev, selectedRooms: updated }));
  };

  const handleStatusToggle = (status) => {
    const isSelected = filters.selectedStatuses.includes(status);
    const updated = isSelected
      ? filters.selectedStatuses.filter((item) => item !== status)
      : [...filters.selectedStatuses, status];

    setFilters((prev) => ({ ...prev, selectedStatuses: updated }));
  };

  const formatPriceMini = (val) => {
    if (!val) return '';
    const num = parseInt(String(val).replace(/\D/g, ''));
    if (isNaN(num) || num === 0) return '';
    return num.toLocaleString('tr-TR') + " TL'den";
  };

  const getDropdownLabel = (type) => {
    if (type === 'location') {
      const count = filters.selectedLocations.length;
      if (count === 0) return t('hero.locationPlaceholder');
      if (count === 1) return filters.selectedLocations[0];
      return t('hero.locationsSelected', { n: count });
    }
    if (type === 'room') {
      const count = filters.selectedRooms.length;
      if (count === 0) return t('hero.roomsPlaceholder');
      if (count === 1) return filters.selectedRooms[0];
      return t('hero.roomsSelected', { n: count });
    }
    if (type === 'status') {
      const count = filters.selectedStatuses.length;
      if (count === 0) return t('hero.statusPlaceholder');
      if (count === 1) return t(`status.${filters.selectedStatuses[0]}`);
      return t('hero.statusesSelected', { n: count });
    }
  };

return (
    <>
      {/* 1. ИЗУМРУДНЫЙ БЛОК HERO: ЗАГОЛОВОК И ПОИСКОВАЯ ПАНЕЛЬ ПОЛНОСТЬЮ ВНУТРИ */}
      <section className="hero" ref={dropdownRef}>
        <div className="w">
          <h1>{t('hero.title')}</h1>

          <div className="search" role="search">
            
            {/* ОТСЕК 1: ЛОКАЦИЯ (ВСПЛЫВАЮЩЕЕ ОКНО .pop) */}
            <div 
              className="fld" 
              id="locBox"
              onClick={(e) => {
                e.stopPropagation();
                setActiveDropdown(activeDropdown === 'location' ? null : 'location');
              }}
            >
              <button type="button" className="locbtn" aria-expanded={activeDropdown === 'location'}>
                <small>{t('hero.location')}</small>
                <span>{getDropdownLabel('location')}</span>
              </button>

              {activeDropdown === 'location' && (
                <div className="pop" onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="search" 
                    placeholder={t('hero.searchPlaceholder')} 
                    aria-label={t('hero.searchAria')} 
                    autoComplete="off"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                  <div className="plist">
                    {searchResults.matchedDistricts.length > 0 && (
                      <div>
                        <div className="gh">{t('hero.districts')}</div>
                        {searchResults.matchedDistricts.map((d) => {
                          const isChecked = filters.selectedLocations.includes(d.name);
                          return (
                            <label key={d.name} className="row" onClick={() => handleLocationToggle(d.name)}>
                              <input 
                                type="checkbox" 
                                checked={isChecked}
                                onChange={() => {}}
                              />
                              <span>{d.name}</span>
                              <em>{t('hero.projectsCount', { n: d.count })}</em>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {searchResults.matchedMahalles.length > 0 && (
                      <div>
                        <div className="gh">{t('hero.mahalles')}</div>
                        {searchResults.matchedMahalles.map((m) => (
                          <label key={`${m.mahalle}-${m.district}`} className="row" onClick={() => handleLocationToggle(m.mahalle)}>
                            <input type="checkbox" checked={filters.selectedLocations.includes(m.mahalle)} onChange={() => {}} />
                            <span>{m.mahalle}</span>
                            <em>{m.district}</em>
                          </label>
                        ))}
                      </div>
                    )}

                    {searchResults.matchedProjects.length > 0 && (
                      <div>
                        <div className="gh">{t('nav.projects')}</div>
                        {searchResults.matchedProjects.map((p) => (
                          <div 
                            key={p.id} 
                            className="row"
                            onClick={() => router.push(`/properties/${p.id}`)}
                          >
                            <span>{p.testproje}</span>
                            <em>{p.district || p['İlçe/Semt']}</em>
                          </div>
                        ))}
                      </div>
                    )}
                    {searchQuery.trim() && !searchResults.matchedDistricts.length && !searchResults.matchedMahalles.length && !searchResults.matchedProjects.length && (
                      <div style={{ padding: '10px 12px', fontSize: 14, color: '#5B6B68' }}>{t('hero.nothingFound')}</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ОТСЕК 2: ПЛАНИРОВКИ В СТРОКУ + КНОПКА + TÜMÜ С ТАБЛИЦЕЙ */}
            <div className="fld" style={{ position: 'relative' }}>
              <small>{t('hero.rooms')}</small>
              <div className="chips" id="pl">
                {quickRooms.map(({ value, label }) => {
                  const isSelected = (filters.selectedRooms || []).includes(value);
                  return (
                    <button
                      key={value}
                      type="button"
                      className="chip"
                      aria-pressed={isSelected}
                      onClick={() => handleRoomToggle(value)}
                    >
                      {label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  className="chip"
                  aria-pressed={activeDropdown === 'room' || (filters.selectedPropertyType && filters.selectedPropertyType !== 'all') || (filters.selectedRooms || []).some((r) => !QUICK_ROOMS.some((q) => q.value === r))}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveDropdown(activeDropdown === 'room' ? null : 'room');
                  }}
                  title={t('hero.allRoomsTitle')}
                >
                  {filters.selectedPropertyType && filters.selectedPropertyType !== 'all'
                    ? (filters.selectedPropertyType === 'Villa' ? t('hero.typeVilla') : t('hero.typeFlat'))
                    : t('hero.all')}
                </button>
              </div>

              {/* ПОЛНАЯ ТАБЛИЦА В ГАРМОНИИ С ДИЗАЙНОМ ПРОТОТИПА */}
              {activeDropdown === 'room' && (
                <div 
                  className="pop" 
                  style={{ width: '420px', maxWidth: '90vw', padding: '16px' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{t('hero.roomPanelTitle')}</span>
                    <button 
                      type="button"
                      style={{ background: 'none', border: 0, fontSize: 12, color: 'var(--muted)', cursor: 'pointer', textDecoration: 'underline' }}
                      onClick={() => setFilters(prev => ({ ...prev, selectedRooms: [], selectedPropertyType: 'all' }))}
                    >
                      {t('hero.reset')}
                    </button>
                  </div>

                  {showTypes && (
                    <div style={{ marginBottom: 14 }}>
                      <div className="chips" style={{ gap: 4 }}>
                        {[{ id: 'all', label: t('hero.all') }, { id: 'Daire', label: t('hero.typeFlat') }, { id: 'Villa', label: t('hero.typeVilla') }]
                          .filter((pt) => pt.id === 'all' || typeCounts[pt.id] > 0)
                          .map((pt) => (
                            <button
                              key={pt.id}
                              type="button"
                              className="chip"
                              aria-pressed={(filters.selectedPropertyType || 'all') === pt.id}
                              onClick={() => setFilters(prev => ({ ...prev, selectedPropertyType: pt.id, selectedRooms: [] }))}
                            >
                              {pt.label}{pt.id !== 'all' ? ` · ${typeCounts[pt.id]}` : ''}
                            </button>
                          ))}
                      </div>
                    </div>
                  )}

                  {availableRoomsForType.salons1.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <div className="gh" style={{ padding: '0 0 6px 0' }}>{t('hero.oneLiving')}</div>
                      <div className="chips">
                        {availableRoomsForType.salons1.map((room) => (
                          <button
                            key={room}
                            type="button"
                            className="chip"
                            aria-pressed={(filters.selectedRooms || []).includes(room)}
                            onClick={() => handleRoomToggle(room)}
                          >
                            {room}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {availableRoomsForType.salons2.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <div className="gh" style={{ padding: '0 0 6px 0' }}>{t('hero.twoLiving')}</div>
                      <div className="chips">
                        {availableRoomsForType.salons2.map((room) => (
                          <button
                            key={room}
                            type="button"
                            className="chip"
                            aria-pressed={(filters.selectedRooms || []).includes(room)}
                            onClick={() => handleRoomToggle(room)}
                          >
                            {room}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    style={{ width: '100%', padding: '10px', background: 'var(--btn)', color: 'var(--btn-text)', border: 0, borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => setActiveDropdown(null)}
                  >
                    {t('hero.apply')}
                  </button>
                </div>
              )}
            </div>

            {/* ОТСЕК 3: БЮДЖЕТ */}
            <div className="fld">
              <small>{t('hero.budget')}</small>
              <select
                id="budget"
                aria-label={t('hero.budget')}
                value={(() => {
                  const [lo, hi] = filters.priceRange;
                  const hit = BUDGETS.find((x) => x.range[0] === lo && x.range[1] === hi);
                  return hit ? hit.key : '';
                })()}
                onChange={(e) => {
                  const hit = BUDGETS.find((x) => x.key === e.target.value);
                  setFilters((prev) => ({ ...prev, priceRange: hit ? hit.range : [0, 50000000] }));
                }}
              >
                <option value="">{t('hero.budgetAll')}</option>
                {BUDGETS.map((x) => <option key={x.key} value={x.key}>{t(x.lk, x.v)}</option>)}
              </select>
            </div>

            {/* КНОПКА ПОИСКА ИЗ ПРОТОТИПА */}
            <button className="go" onClick={onSearch}>{t('hero.search')}</button>

          </div>
        </div>
      </section>

      {/* 2. ЦВЕТНАЯ ПЛАШКА ПРЕИМУЩЕСТВ СТРОГО ПО ПРОТОТИПУ (ТОЛЬКО ЗАГОЛОВКИ В ОДИН РЯД) */}
      <section className="trust">
        <div className="w">
          <div className="tr">
            <i>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9"/>
                <path d="m8 12 3 3 5-6"/>
              </svg>
            </i>
            <b>{t('hero.trustNoFee')}</b>
          </div>

          <div className="tr">
            <i>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/>
              </svg>
            </i>
            <b>{t('hero.trustVerified')}</b>
          </div>

          <div className="tr">
            <i>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1 1 21 12z"/>
              </svg>
            </i>
            <b>{t('hero.trustStage')}</b>
          </div>
        </div>
      </section>
    </>
  );
}
