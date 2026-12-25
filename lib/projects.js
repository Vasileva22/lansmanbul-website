// Единая точка чтения проектов из базы.
// Берёт НОВЫЕ чистые поля (name, price_min, delivery_year ...) и отдаёт объект
// в том виде, к которому привыкли компоненты сайта (testproje, Fiyat, Teslim_Yili ...).
// Благодаря этому старые колонки в базе можно будет удалить, не ломая сайт.

import { amenityLabel, isSoldOut } from './filters';
import { todayTR } from './cabinetProject';
import { areaOf } from './areas';
import { prettyName } from './names';
import { topActive } from './firmProfile';

// Пока работаем только по Анкаре
export const LAUNCH_CITY = 'Ankara';

// Какие карточки показываются на сайте. Архив не показываем никогда.
// После запуска админки здесь останутся только 'reference' и 'confirmed'.
export const PUBLIC_STATUS_FILTER = 'listing_status=neq.archived';

const MONTHS_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function formatTL(value) {
  if (value === null || value === undefined || value === '') return '';
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return '';
  return n.toLocaleString('tr-TR') + ' TL';
}

export function formatDelivery(year, month) {
  if (!year) return '';
  return month ? `${MONTHS_TR[month - 1]} ${year}` : String(year);
}

// Подтверждена ли карточка застройщиком (только тогда показываем цены, фото и контакты)
export function isConfirmed(row) {
  return row?.listing_status === 'confirmed';
}

// Справочная карточка: убираем всё, что делает её объявлением о продаже.
// Данные вырезаются ещё на сервере — в браузер они вообще не попадают.
function stripCommercial(row, { keepPhotos = false, keepPrices = false, reference = false } = {}) {
  const layouts = Array.isArray(row.layouts) ? row.layouts : [];
  return {
    ...row,
    property_images: keepPhotos ? row.property_images : [],
    price_min: keepPrices ? row.price_min : null,
    price_max: keepPrices ? row.price_max : null,
    price_numeric: keepPrices ? row.price_numeric : null,
    down_payment_percent: keepPrices ? row.down_payment_percent : null,
    installment_months: keepPrices ? row.installment_months : null,
    interest_free: keepPrices ? row.interest_free : null,
    credit_eligible: keepPrices ? row.credit_eligible : null,
    campaign_text: keepPrices ? row.campaign_text : null,
    campaign_until: keepPrices ? row.campaign_until : null,
    // связь с отделом продаж показываем у любого подтверждённого проекта, даже если фирма скрыла цены
    contact_whatsapp: reference ? null : row.contact_whatsapp,
    contact_phone: reference ? null : row.contact_phone,
    // Справочная карточка: описание могло прийти из чужого объявления — не отдаём его даже в служебных данных
    ...(reference ? { description: null } : {}),
    // Справочная карточка: свойства из чужих источников не показываем, пока не проверены по первоисточнику
    ...(reference && row.features_verified !== true ? { features: null, amenities: null } : {}),
    layouts: layouts.map((l) => ({
      rooms: l?.rooms,
      area: l?.area,
      status: l?.status,
      ...(keepPrices ? { price: l?.price, price_str: l?.price_str } : {}),
      ...(keepPhotos ? { plan_image: l?.plan_image } : {}),
    })),
  };
}

// Что уходит в браузер покупателя. Всё, чего нет в списке (ссылка на источник, путь к документу ruhsat,
// старые колонки с чужими текстами), остаётся на сервере. Новое поле для карточки — добавить сюда.
const PUBLIC_FIELDS = [
  'id', 'name', 'city', 'district', 'neighborhood', 'address', 'latitude', 'longitude', 'location_verified',
  'listing_status', 'is_reference', 'is_project', 'property_type', 'project_status', 'construction_stage', 'stage_updated_at',
  'delivery_year', 'delivery_month', 'floor_count', 'block_count', 'unit_count', 'room_types', 'layouts', 'area_min', 'area_max',
  'price_min', 'price_max', 'price_numeric', 'down_payment_percent', 'installment_months', 'interest_free', 'credit_eligible',
  'campaign', 'amenities', 'has_building_permit', 'ruhsatli', 'deed_type', 'deed_by_developer', 'sold_out', 'is_top', 'created_at', 'updated_at', 'bumped_at',
  'testproje', 'İlçe/Semt', 'mahalle', 'Açıklama', 'Özellikler', 'card odalar', 'card-area', 'Fiyat', 'konutcesit', 'Teslim_Yili',
  'area', 'ref_price', 'Kat Sayısı', 'Ilk_Pesinat', 'Vade_Secenegi', 'Faizsiz', 'Kredi_Durumu', 'Tapu', 'WhatsApp', 'Telefon',
];
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
function publicCard(card) {
  const out = pick(card, PUBLIC_FIELDS);
  out.property_images = (card.property_images || []).map((i) => pick(i, ['image_url', 'Construction', 'planfoto']));
  // Профиль фирмы: в браузер идёт только проверенное (published)
  out.developer = card.developer ? { ...pick(card.developer, ['name', 'is_verified', 'website']), profile: card.developer.is_verified ? card.developer.profile?.published || null : null } : null;
  // Точка справочной карточки, не проверенная по адресу, может быть просто центром города — не отдаём её вовсе
  if (card.is_reference && card.location_verified !== true) { out.latitude = null; out.longitude = null; }
  return out;
}

// Цена на справочной карточке — только если её опубликовала сама фирма и мы сохранили источник и дату.
// Ссылка на источник и дата в браузер не уходят: до запуска покупатель видит только «firmanın yayınladığı fiyat».
function refPrice(row) {
  const min = Number(row.ref_price_min) || 0;
  return min > 0 && row.ref_price_date && row.ref_price_source ? { min } : null;
}

// Новые поля → привычный компонентам вид
// options.preview = true — закрытый предпросмотр для застройщика: показываем всё собранное
export function toCardShape(rawRow, options = {}) {
  if (!rawRow) return rawRow;
  const confirmed = options.preview || isConfirmed(rawRow);
  // У подтверждённой карточки показываем только то, что разрешил застройщик
  const row = options.preview
    ? rawRow
    : confirmed
      ? stripCommercial(rawRow, { keepPhotos: rawRow.publish_photos === true, keepPrices: rawRow.publish_prices === true })
      : stripCommercial(rawRow, { reference: true });

  const priceMin = row.price_min ? Number(row.price_min) : null;
  const priceMax = row.price_max ? Number(row.price_max) : null;
  const priceText = priceMin
    ? formatTL(priceMin) + (priceMax && priceMax > priceMin ? " 'den itibaren" : '')
    : '';

  const district = row.district || '';
  // если микрорайон совпадает с районом ("Polatlı Polatlı"), не повторяем
  const neighborhood = row.neighborhood && row.neighborhood !== district ? row.neighborhood : '';

  // Удобства: у проектов из кабинета — галочки + «Diğer», у старых карточек — свободный текст
  const extra = String(row.features || '').split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
  const features = Array.isArray(row.amenities) ? [...row.amenities.map(amenityLabel), ...extra] : (row.features || '');

  // Акция показывается только до даты окончания (включительно)
  const campaign = confirmed && row.campaign_text && row.campaign_until && String(row.campaign_until) >= todayTR()
    ? { text: row.campaign_text, until: String(row.campaign_until) }
    : null;

  const deedText = row.deed_type === 'kat_mulkiyeti' ? 'Kat mülkiyeti (iskanlı)' : row.deed_type === 'kat_irtifaki' ? 'Kat irtifakı' : '';

  const card = {
    ...row,
    // название и адрес
    testproje: confirmed ? row.name || '' : prettyName(row.name),
    'İlçe/Semt': [district, neighborhood].filter(Boolean).join(' '),
    mahalle: neighborhood,
    adress: row.address || [district, row.city].filter(Boolean).join(', '),
    // описание и удобства
    Açıklama: row.description || '',
    Özellikler: features,
    // планировки, площадь, цена
    'card odalar': Array.isArray(row.room_types) ? row.room_types.join(', ') : '',
    'card-area': row.area_min || null,
    Fiyat: priceText,
    price_numeric: priceMin,
    // статус и сроки
    konutcesit: row.project_status || '',
    Teslim_Yili: formatDelivery(row.delivery_year, row.delivery_month),
    'Kat Sayısı': row.floor_count ? String(row.floor_count) : '',
    'Santiye Tarihi': null, // старое поле с выдуманной датой — больше не показываем
    // оплата
    Ilk_Pesinat: row.down_payment_percent ? `%${row.down_payment_percent}` : '',
    Vade_Secenegi: row.installment_months ? `${row.installment_months} Ay Vade` : '',
    Faizsiz: row.interest_free === true ? 'vade farksız' : '',
    Kredi_Durumu: row.credit_eligible === true ? 'Krediye uygun' : '',
    campaign,
    // тапу: у проектов из кабинета это слова застройщика
    Tapu: deedText,
    deed_by_developer: Boolean(deedText) && (rawRow.created_via === 'cabinet' || confirmed),
    sold_out: isSoldOut(row),
    // контакты и тип
    WhatsApp: row.contact_whatsapp || '',
    Telefon: row.contact_phone || '',
    is_project: row.listing_kind === 'project',
    // для иностранцев: пусто = не проверено (фильтры скрывают только явное false)
    // старые флаги иностранцев не используем: честная информация в поле foreign (lib/fx.js)
    is_citizenship_eligible: undefined,
    is_residence_eligible: undefined,
    is_open_area: undefined,
    // «Ruhsatlı»: разрешение на строительство проверено командой LansmanBul
    ruhsatli: rawRow.has_building_permit === true,
    // место в начале «Önerilen» за проверенный профиль фирмы
    is_top: confirmed && topActive(rawRow.top_until),
    // режим карточки
    is_reference: !confirmed,
    // кусочек карты вместо фото: точка — только у проверенного адреса, иначе квартал или район
    area: areaOf({ district, neighborhood: row.neighborhood, latitude: row.latitude, longitude: row.longitude, exact: row.location_verified === true || confirmed }),
    ref_price: confirmed ? null : refPrice(rawRow),
    // старые текстовые поля тоже не должны «протекать» в справочную карточку
    ...(confirmed && (options.preview || rawRow.publish_prices) ? {} : { Fiyat: '', Ilk_Pesinat: '', Vade_Secenegi: '', Faizsiz: '', Kredi_Durumu: '', campaign: null }),
  };
  return options.preview ? card : publicCard(card);
}

// Браузер получает проекты только через наш сервер (/api/catalog)
export async function fetchCatalogProjects() {
  const res = await fetch('/api/catalog');
  if (!res.ok) throw new Error('Catalog error: ' + res.status);
  return res.json();
}

export async function fetchProjectsByIds(ids) {
  const clean = (ids || []).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (!clean.length) return [];
  const res = await fetch('/api/catalog?ids=' + clean.join(','));
  if (!res.ok) throw new Error('Catalog error: ' + res.status);
  return res.json();
}
