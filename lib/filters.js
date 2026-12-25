// Единая логика фильтров каталога: используется и списком проектов, и счётчиками в боковой панели.
// Работает на «чистых» полях карточки (room_types, area_min/max, price_min/max, floor_count, credit_eligible…).

export const PRICE_MAX = 50000000; // ползунок до 50 млн = «50 млн и выше»
export const AREA_MAX = 500;
export const KAT_MAX = 40;

export const ANKARA_DISTRICTS = [
  'Akyurt', 'Altındağ', 'Ayaş', 'Bala', 'Beypazarı', 'Çamlıdere', 'Çankaya', 'Çubuk', 'Elmadağ',
  'Etimesgut', 'Evren', 'Gölbaşı', 'Güdül', 'Haymana', 'Kahramankazan', 'Kalecik', 'Keçiören',
  'Kızılcahamam', 'Mamak', 'Nallıhan', 'Polatlı', 'Pursaklar', 'Sincan', 'Şereflikoçhisar', 'Yenimahalle',
];

// Для поиска: «İncek», «INCEK» и «incek» — одно и то же; «golbasi» находит «Gölbaşı»
export function normSearch(v) {
  return String(v ?? '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/\s+/g, ' ').trim();
}
const DISTRICT_KEYS = new Set(ANKARA_DISTRICTS.map(normSearch));

export const DEFAULT_FILTERS = {
  selectedCity: 'Tümü',
  selectedPropertyType: 'all',
  selectedLocations: [],
  selectedRooms: [],
  selectedStatuses: [],
  selectedYears: [],
  areaRange: [0, AREA_MAX],
  katRange: [0, KAT_MAX],
  priceRange: [0, PRICE_MAX],
  activeFeatureFilters: [],
  activePaymentFilters: [],
  listingType: 'all',
};

// Удобства — единый список для кабинета застройщика, фильтров каталога и страницы проекта.
// id — ключ фильтра и значение в properties.amenities; label — как видит застройщик и покупатель;
// filterLabel — подпись в боковых фильтрах; rule — поиск по тексту для старых карточек без amenities
// (ищем по целым словам, чтобы «otopark» не считался «park», а месяц «Ocak» — «ocak» (плита)).
export const AMENITY_GROUPS = [
  { key: 'sosyal', title: 'Sosyal alanlar' },
  { key: 'bina', title: 'Bina ve güvenlik' },
  { key: 'daire', title: 'Daire içi', hint: 'En az bir daire tipinde varsa işaretleyin.' },
];

export const AMENITIES = [
  { id: 'Yüzme Havuzu', label: 'Yüzme havuzu', group: 'sosyal', rule: /havuz/ },
  { id: 'Spor Salonu', label: 'Spor salonu', group: 'sosyal', rule: /fitness|spor salonu|\bgym\b|spor alanı/ },
  { id: 'Sauna', label: 'Sauna / SPA', filterLabel: 'Sauna & Hamam', group: 'sosyal', rule: /sauna|hamam|buhar odası|\bspa\b/ },
  { id: 'Çocuk Oyun Alanı', label: 'Çocuk oyun alanı', filterLabel: 'Çocuk Oyun Parkı', group: 'sosyal', rule: /çocuk (oyun|park)|oyun (alanı|parkı)/ },
  { id: 'Peyzaj', label: 'Peyzaj / yeşil alan', filterLabel: 'Peyzaj & Yürüyüş Alanı', group: 'sosyal', rule: /peyzaj|yeşil alan|yürüyüş/ }, // «park» слишком общее
  { id: 'Site İçinde', label: 'Site içinde (site yönetimi)', filterLabel: 'Site İçinde (site yönetimi)', group: 'bina', rule: /site içi|site içinde|site yönetimi|kapalı site/ },
  { id: 'Asansör', label: 'Asansör', group: 'bina', rule: /asansör/ },
  { id: '24 Saat Güvenlik', label: '7/24 güvenlik', filterLabel: '24 Saat Güvenlik', group: 'bina', rule: /(24 saat|7\/24|7-24) güvenlik|güvenlik görevlisi|özel güvenlik|güvenlikli site/ },
  // «açık otopark» не считаем закрытой; просто «otopark» в старых текстах — как раньше
  { id: 'Kapalı Otopark', label: 'Kapalı otopark', group: 'bina', rule: (t) => /otopark/.test(t.replace(/açık otopark/g, '')) },
  { id: 'Açık Otopark', label: 'Açık otopark', group: 'bina', rule: /açık otopark/ },
  { id: 'Jeneratör', label: 'Jeneratör', group: 'bina', rule: /jeneratör/ },
  { id: 'Şarj İstasyonu', label: 'Elektrikli araç şarjı', filterLabel: 'Araç Şarj İstasyonu', group: 'bina', rule: /şarj|elektrikli araç/ },
  { id: 'Yerden Isıtma', label: 'Yerden ısıtma', group: 'daire', rule: /yerden ısıtma|zeminden ısıtma|alttan ısıtma/ },
  { id: 'Ankastre Mutfak', label: 'Ankastre mutfak', group: 'daire', rule: /ankastre|beyaz eşya|ankastre set/ },
  { id: 'Ebeveyn Banyosu', label: 'Ebeveyn banyosu', group: 'daire', rule: /ebeveyn banyo/ },
  { id: 'Depo', label: 'Depo / kiler', filterLabel: 'Depo / Kiler', group: 'daire', rule: /\bdepo\b|kiler/ },
  { id: 'Akıllı Ev', label: 'Akıllı ev sistemi', filterLabel: 'Akıllı Ev Sistemi', group: 'daire', rule: /akıllı ev|smart home|ev otomasyon/ },
];
export const AMENITY_IDS = AMENITIES.map((a) => a.id);
export const amenityLabel = (id) => AMENITIES.find((a) => a.id === id)?.label || id;

// «Ruhsatlı» — только по факту: застройщик загрузил yapı ruhsatı и мы его проверили (не по словам в тексте).
// «Deprem» — старый фильтр по тексту; в боковой панели больше не показывается, оставлен для старых ссылок.
export const PERMIT_KEY = 'Ruhsatlı';
export const VERIFIED_KEY = 'Onaylı'; // страницу подтвердила сама фирма
const LEGACY_RULES = { 'Deprem': /deprem|radye|zemin etüd/, [PERMIT_KEY]: () => false, [VERIFIED_KEY]: () => false };

export const FEATURE_RULES = {
  ...Object.fromEntries(AMENITIES.map((a) => [a.id, a.rule])),
  ...LEGACY_RULES,
};

const text = (p) => {
  const f = Array.isArray(p.Özellikler) ? p.Özellikler.join(', ') : (p.Özellikler || '');
  return `${f} ${p.Açıklama || ''}`.toLowerCase();
};

const testRule = (rule, t) => (typeof rule === 'function' ? rule(t) : rule.test(t));

export function hasFeature(p, key) {
  if (key === VERIFIED_KEY) return p.is_reference === false || p.listing_status === 'confirmed';
  if (key === PERMIT_KEY) return p.ruhsatli === true || p.has_building_permit === true;
  // Проект из кабинета: застройщик сам отметил удобства — верим только галочкам
  if (Array.isArray(p.amenities) && AMENITY_IDS.includes(key)) return p.amenities.includes(key);
  const rule = FEATURE_RULES[key];
  return rule ? testRule(rule, text(p)) : text(p).includes(String(key).toLowerCase());
}

// Галочки по старому свободному тексту (для черновиков, заполненных до появления галочек)
export function guessAmenities(str) {
  const t = String(str || '').toLowerCase();
  return t ? AMENITY_IDS.filter((id) => testRule(FEATURE_RULES[id], t)) : [];
}

// Планировка продана
export const isSoldLayout = (l) => l?.status === 'tukendi' || l?.status === 'sold';
// Все планировки проекта проданы
export const isSoldOut = (p) => Array.isArray(p.layouts) && p.layouts.length > 0 && p.layouts.every(isSoldLayout);

// Список планировок проекта в продаже: из room_types, а если нет — из таблицы layouts (без проданных)
export function roomsOf(p) {
  const fromTypes = Array.isArray(p.room_types) ? p.room_types : [];
  const fromLayouts = Array.isArray(p.layouts) ? p.layouts.filter((l) => !isSoldLayout(l)).map((l) => l?.rooms) : [];
  return Array.from(new Set([...fromTypes, ...fromLayouts].filter(Boolean).map((r) => String(r).trim())));
}

// Тип жилья проекта: daire / villa / karma (квартиры и виллы в одном проекте).
// Застройщик выбирает в кабинете; для старых карточек без типа — «villa» в названии, иначе daire.
export const PROPERTY_TYPES = ['Daire', 'Villa'];
export function projectType(p) {
  const t = String(p?.property_type || '').toLowerCase();
  if (['daire', 'villa', 'karma'].includes(t)) return t;
  return /villa/i.test(String(p?.testproje || p?.name || '')) ? 'villa' : 'daire';
}
// «Daire» находит daire и karma, «Villa» — villa и karma
export function typeMatches(p, wanted) {
  const t = projectType(p);
  const w = String(wanted || '').toLowerCase();
  return t === w || t === 'karma';
}

// «Быстрые» кнопки планировок в поиске; 5+ = пять комнат и больше
export const QUICK_ROOMS = [
  { value: '1+1', label: '1+1' }, { value: '2+1', label: '2+1' }, { value: '3+1', label: '3+1' },
  { value: '4+1', label: '4+1' }, { value: '5+1 ve üzeri', label: '5+' },
];

// Все планировки, реально встречающиеся в проектах, по порядку: 1+0, 1+1, 2+1, 2+2, 3+1…
export function existingRooms(projects) {
  const set = new Set();
  (projects || []).forEach((p) => roomsOf(p).forEach((r) => {
    const m = String(r).match(/^(\d+(?:[.,]5)?)\s*\+\s*(\d+)/); // «5.5+1» относится к 5+1
    if (m) set.add(`${Math.floor(parseFloat(m[1].replace(',', '.')))}+${Number(m[2])}`);
  }));
  return Array.from(set).sort((a, b) => {
    const [a1, a2] = a.split('+').map(Number);
    const [b1, b2] = b.split('+').map(Number);
    return a1 - b1 || a2 - b2;
  });
}

// «2+1» → {bed:2, salon:1}; «5+1 ve üzeri» → bed ≥ 5
export function roomMatches(roomStr, wanted) {
  const w = String(wanted).replace(/ve üzeri/i, '').trim();
  const orMore = /ve üzeri/i.test(String(wanted));
  const m = String(roomStr).match(/^(\d+(?:[.,]5)?)\s*\+\s*(\d+)/);
  const wm = w.match(/^(\d+)\s*\+\s*(\d+)/);
  if (!m || !wm) return String(roomStr).toLowerCase() === w.toLowerCase();
  const bed = parseFloat(m[1].replace(',', '.'));
  if (orMore) return bed >= Number(wm[1]);
  return Math.floor(bed) === Number(wm[1]) && Number(m[2]) === Number(wm[2]);
}

const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));

// Пересечение диапазонов с учётом «и выше» на верхней границе ползунка
function rangeHit(lo, hi, range, max) {
  const [rMin, rMax] = range[0] <= range[1] ? range : [range[1], range[0]];
  const unlimited = rMax >= max;
  if (lo === null && hi === null) return null; // неизвестно
  const a = lo ?? hi;
  const b = hi ?? lo;
  return b >= rMin && (unlimited || a <= rMax);
}

export const isDefaultRange = (range, max) => range[0] <= 0 && range[1] >= max;

export function deliveryYear(p) {
  if (p.delivery_year) return String(p.delivery_year);
  const m = String(p.Teslim_Yili || '').match(/20\d{2}/);
  return m ? m[0] : '';
}
export const isReady = (p) => p.project_status === 'Tamamlandı' || p.konutcesit === 'Tamamlandı' || p.construction_stage === 'teslim';

// Место: «Sincan» — район, «Sincan/Saraycık» — квартал в районе. Старые ссылки с одним названием квартала тоже работают.
// Сравниваем названия целиком: «Saray» не должен находить «Saraycık», а «Ayaş» — проект на «Ayaş Yolu».
export const areaKey = (v) => normSearch(v).replace(/\s+(mahallesi|mah\.?)$/, '');
export const mahalleOf = (p) => { const m = p.neighborhood || p.mahalle || ''; return areaKey(m) && areaKey(m) !== areaKey(p.district) ? String(m).replace(/\s+(Mahallesi|Mah\.?)$/i, '') : ''; };
export const locationLabel = (loc) => String(loc).split('/').pop();
function locationMatches(p, loc) {
  const district = areaKey(p.district);
  const hood = areaKey(mahalleOf(p));
  const [a, b] = String(loc).split('/').map(areaKey);
  if (b) return district === a && hood === b;
  if (DISTRICT_KEYS.has(a)) return district === a;
  if (hood) return hood === a;
  return [p['İlçe/Semt'], p.address].some((x) => ` ${areaKey(x).replace(/[,/|]/g, ' ')} `.includes(` ${a} `));
}

// Сколько фильтров включено — для цифры на кнопке «Фильтры»
export function countFilters(f) {
  return f.selectedLocations.length + f.selectedRooms.length + f.selectedStatuses.length + f.selectedYears.length
    + f.activeFeatureFilters.length + f.activePaymentFilters.length
    + (f.selectedPropertyType && f.selectedPropertyType !== 'all' ? 1 : 0)
    + (isDefaultRange(f.priceRange, PRICE_MAX) ? 0 : 1) + (isDefaultRange(f.areaRange, AREA_MAX) ? 0 : 1) + (isDefaultRange(f.katRange, KAT_MAX) ? 0 : 1);
}

// Фильтр и сортировка по цене имеют смысл, когда цены есть хотя бы у нескольких проектов
export const MIN_PRICED = 5;
export const pricedCount = (list) => list.filter((p) => num(p.price_min) != null).length;

// Главная функция: проходит ли проект фильтры. ctx.isForeigner — режим «Yabancılar için».
export function matchProject(p, f, ctx = {}) {
  if (f.listingType === 'project' && p.is_project !== true) return false;
  if (f.listingType === 'apartment' && p.is_project === true) return false;

  if (f.selectedLocations?.length && !f.selectedLocations.some((loc) => locationMatches(p, loc))) return false;

  if (f.selectedPropertyType && f.selectedPropertyType !== 'all') {
    if (!typeMatches(p, f.selectedPropertyType)) return false;
  }

  if (f.selectedRooms?.length) {
    const rooms = roomsOf(p);
    if (!f.selectedRooms.some((w) => rooms.some((r) => roomMatches(r, w)))) return false;
  }

  if (f.selectedYears?.length) {
    const y = deliveryYear(p);
    if (!f.selectedYears.some((s) => (s === 'Hazır' ? isReady(p) : y === s))) return false;
  }

  if (f.selectedStatuses?.length) {
    const st = String(p.project_status || p.konutcesit || '').trim();
    if (!f.selectedStatuses.includes(st)) return false;
  }

  // Площадь, этажность, цена: неизвестное значение исключаем только когда фильтр реально задан
  if (!isDefaultRange(f.areaRange, AREA_MAX)) {
    const hit = rangeHit(num(p.area_min), num(p.area_max), f.areaRange, AREA_MAX);
    if (hit !== true) return false;
  }
  if (!isDefaultRange(f.katRange, KAT_MAX)) {
    const k = num(p.floor_count);
    const hit = rangeHit(k, k, f.katRange, KAT_MAX);
    if (hit !== true) return false;
  }
  if (!isDefaultRange(f.priceRange, PRICE_MAX)) {
    const hit = rangeHit(num(p.price_min), num(p.price_max), f.priceRange, PRICE_MAX);
    if (hit !== true) return false;
  }

  const physical = (f.activeFeatureFilters || []).filter((x) => x !== 'Vatandaşlığa Uygun' && x !== 'İkamete Uygun');
  if (physical.length && !physical.every((k) => hasFeature(p, k))) return false;

  if (f.activePaymentFilters?.length) {
    const ok = f.activePaymentFilters.some((pay) => {
      if (pay === 'Krediye uygun') return p.credit_eligible === true;
      if (pay === 'Taksit imkanı') return Number(p.installment_months) > 0;
      if (pay === 'Faizsiz taksit') return p.interest_free === true;
      return false;
    });
    if (!ok) return false;
  }

  if (ctx.isForeigner) {
    const fr = p.foreign || {};
    const wantCit = f.activeFeatureFilters.includes('Vatandaşlığa Uygun');
    const wantRes = f.activeFeatureFilters.includes('İkamete Uygun');
    if (wantCit && fr.citizenship !== true) return false;
    if (wantRes && fr.residence !== true) return false;
  }
  return true;
}

// Сколько проектов исключено только из-за того, что у них неизвестна цена/площадь
export function unknownPriceCount(list, f, ctx) {
  if (isDefaultRange(f.priceRange, PRICE_MAX)) return 0;
  const rest = { ...f, priceRange: DEFAULT_FILTERS.priceRange }; // остальные фильтры действуют
  return list.filter((p) => p.price_min == null && p.price_max == null && matchProject(p, rest, ctx)).length;
}

export const SORTS = [
  { value: 'recommended', label: 'Önerilen' },
  { value: 'price_asc', label: 'Fiyat: düşükten yükseğe' },
  { value: 'price_desc', label: 'Fiyat: yüksekten düşüğe' },
  { value: 'delivery', label: 'Teslim tarihi: en yakın' },
  { value: 'newest', label: 'En yeni eklenen' },
];

export function sortProjects(list, sort) {
  const arr = [...list];
  // Полностью проданные проекты — в конце любого списка
  const soldLast = (a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b));
  const confirmedFirst = (a, b) => Number(b.listing_status === 'confirmed') - Number(a.listing_status === 'confirmed');
  const price = (p) => num(p.price_min);
  const deliv = (p) => (isReady(p) ? 0 : (Number(deliveryYear(p)) || 9999) * 12 + (Number(p.delivery_month) || 12));
  const nulls = (a, b, fn, dir = 1) => {
    const x = fn(a); const y = fn(b);
    if (x == null && y == null) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    return (x - y) * dir;
  };
  if (sort === 'price_asc') return arr.sort((a, b) => soldLast(a, b) || nulls(a, b, price, 1) || confirmedFirst(a, b));
  if (sort === 'price_desc') return arr.sort((a, b) => soldLast(a, b) || nulls(a, b, price, -1) || confirmedFirst(a, b));
  if (sort === 'delivery') return arr.sort((a, b) => soldLast(a, b) || deliv(a) - deliv(b) || confirmedFirst(a, b));
  if (sort === 'newest') return arr.sort((a, b) => soldLast(a, b) || String(b.created_at || '').localeCompare(String(a.created_at || '')));
  // «Önerilen»: 30 дней за проверенный профиль фирмы, затем подтверждённые, затем справочные; внутри групп — кого обновили последним; проданные в конце.
  // Порядок описан для покупателей на /nasil-calisir#siralama — менять вместе.
  const topFirst = (a, b) => Number(b.is_top === true) - Number(a.is_top === true);
  const when = (p) => String(p.bumped_at || p.created_at || '');
  const freshFirst = (a, b) => when(b).localeCompare(when(a));
  return arr.sort((a, b) => soldLast(a, b) || topFirst(a, b) || confirmedFirst(a, b) || freshFirst(a, b));
}

// ---------- Фильтры в адресе страницы ----------
// Короткие турецкие ключи: ссылкой на подборку можно поделиться, «назад» в браузере не сбрасывает выбор.
const LIST_KEYS = { ilce: 'selectedLocations', oda: 'selectedRooms', durum: 'selectedStatuses', yil: 'selectedYears', ozellik: 'activeFeatureFilters', odeme: 'activePaymentFilters' };
const RANGE_KEYS = { fiyat: ['priceRange', PRICE_MAX], alan: ['areaRange', AREA_MAX], kat: ['katRange', KAT_MAX] };

export function filtersToQuery(f, sort) {
  const q = {};
  for (const [k, field] of Object.entries(LIST_KEYS)) if (f[field]?.length) q[k] = f[field].join(',');
  for (const [k, [field, max]] of Object.entries(RANGE_KEYS)) {
    const [a, b] = f[field] || [0, max];
    if (a > 0 || b < max) q[k] = `${a > 0 ? a : ''}-${b < max ? b : ''}`;
  }
  if (f.selectedPropertyType && f.selectedPropertyType !== 'all') q.tip = String(f.selectedPropertyType).toLowerCase();
  if (sort && sort !== 'recommended') q.sira = sort;
  return q;
}

export function queryToFilters(query) {
  const f = { ...DEFAULT_FILTERS };
  const get = (k) => (Array.isArray(query[k]) ? query[k][0] : query[k]);
  for (const [k, field] of Object.entries(LIST_KEYS)) {
    const v = get(k);
    if (v) f[field] = String(v).split(',').map((x) => x.trim()).filter(Boolean).slice(0, 30);
  }
  if (!get('durum') && get('status')) f.selectedStatuses = [String(get('status'))]; // старые ссылки ?status=
  for (const [k, [field, max]] of Object.entries(RANGE_KEYS)) {
    const v = get(k);
    if (!v) continue;
    const [a, b] = String(v).split('-');
    const lo = Math.max(0, Number(a) || 0);
    const hi = b === '' || b === undefined ? max : Math.min(max, Number(b) || max);
    f[field] = [Math.min(lo, hi), Math.max(lo, hi)];
  }
  const tip = String(get('tip') || '');
  if (PROPERTY_TYPES.some((x) => x.toLowerCase() === tip.toLowerCase())) f.selectedPropertyType = PROPERTY_TYPES.find((x) => x.toLowerCase() === tip.toLowerCase());
  const sira = get('sira');
  const sort = SORTS.some((s) => s.value === sira) ? sira : 'recommended';
  return { filters: f, sort };
}
