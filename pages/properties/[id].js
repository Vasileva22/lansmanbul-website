import FirmProfileBlock from '../../components/firm/FirmProfileBlock';
import { useState, useEffect, useRef } from 'react';
import { track } from '../../lib/track';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { toCardShape } from '../../lib/projects';
import { isSoldLayout, AMENITIES } from '../../lib/filters';
import { LISTING_STATUSES } from '../../lib/adminFields';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import NearbyBlock from '../../components/NearbyBlock';
import PriceAlert from '../../components/PriceAlert';
import InstallmentCalc from '../../components/InstallmentCalc';
import { useT } from '../../lib/i18n';
import { jsonLd, escapeHtml } from '../../lib/safeHtml';
import { backToCatalogHref } from '../../lib/catalogPlace';
import { FEATURE_WORDS, featureKey } from '../../lib/i18nCatalog';
const FEATURE_INDEX = Object.fromEntries(Object.entries(FEATURE_WORDS).map(([k, v]) => [featureKey(k), v]));
// --- НАЧАЛО ВСТАВКИ: Иконки и парсинг ---
const transportIcons = {
  walk: <span style={{fontSize: '18px'}}>🚶</span>,
  drive: <span style={{fontSize: '18px'}}>🚗</span>
};

const parseNewLocation = (str) => {
  if (!str || str === 'EMPTY' || str.includes('::')) return [];
  return str.split(',').map(item => {
    const parts = item.split('|');
    if (parts.length < 2) return null;
    return {
      name: parts[0]?.trim(),
      time: parts[1]?.trim(),
      type: parts[2]?.trim().toLowerCase() === 'drive' ? 'drive' : 'walk'
    };
  }).filter(Boolean);
};
// --- КОНЕЦ ВСТАВКИ ---

import PropertyCard from '../../components/PropertyCard';

// Блок для иностранных покупателей: честно, без гарантий
function ForeignBuyerBlock({ foreign, isReference, district }) {
  const { t } = useT();
  if (!foreign) return null;
  const { citizenship, residence, residencePriceOk, residenceZone, citizenshipNear, residenceNear, citizenshipRooms = [], residenceRooms = [] } = foreign;
  if (citizenship == null && residenceZone !== 'closed') return null;
  const rooms = (list) => (!isReference && list.length ? ` (${list.join(', ')})` : '');
  const Row = ({ ok, title, text }) => (
    <div className="flex gap-3 items-start py-2">
      <span className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${ok ? 'bg-[#E1F5EE] text-[#0F6E56]' : 'bg-slate-100 text-slate-500'}`}>{ok ? '✓' : '–'}</span>
      <div>
        <div className="text-sm font-bold text-slate-800">{title}</div>
        <div className="text-xs text-slate-500 leading-relaxed">{text}</div>
      </div>
    </div>
  );
  let resText;
  if (residenceZone === 'closed') resText = t('foreign.closedZone');
  else if (isReference) resText = t('foreign.refPending');
  else if (residence) resText = t('foreign.resYes', { rooms: rooms(residenceRooms) }) + (residenceZone === 'unknown' ? ' ' + t('foreign.zoneUnknown', { district }) : '') + (residenceNear ? ' ' + t('foreign.near') : '');
  else if (residencePriceOk === false) resText = t('foreign.resNo');
  else resText = t('foreign.noPrice');
  let citText;
  if (isReference) citText = t('foreign.refPending');
  else if (citizenship) citText = t('foreign.citYes', { rooms: rooms(citizenshipRooms) }) + (citizenshipNear ? ' ' + t('foreign.near') : '');
  else if (citizenship === false) citText = t('foreign.citNo');
  else citText = t('foreign.noPrice');
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 md:p-6 shadow-sm">
      <div className="flex items-baseline justify-between gap-3 flex-wrap mb-2">
        <h2 className="text-lg font-extrabold text-slate-900" style={{ margin: 0 }}>{t('foreign.title')}</h2>
        <Link href="/yabanci-alicilar" className="text-sm font-bold" style={{ color: '#0F6E56' }}>{t('foreign.guideLink')}</Link>
      </div>
      <Row ok={!isReference && residence === true} title={t('foreign.residence')} text={resText} />
      <Row ok={!isReference && citizenship === true} title={t('foreign.citizenship')} text={citText} />
      <p className="text-[11.5px] text-slate-400 leading-relaxed mt-2 border-t border-slate-100 pt-3">
        {t('foreign.disclaimer')}
      </p>
    </div>
  );
}

export default function PropertyDetail({ property, similar = [], error, adminPreview = false, foreign, nearby = null, origin = '' }) {
  const router = useRouter();
  const { t, locale, ymapsLang, num, date, monthYear } = useT();
  const statusLabel = (v) => { const k = { lansman: 'Lansman', 'devam ediyor': 'Devam ediyor', 'tamamlandı': 'Tamamlandı' }[String(v || '').toLocaleLowerCase('tr-TR').trim()]; return k ? t(`status.${k}`) : v; };
  // Удобства из кабинета переводим по списку фильтров; свободный текст застройщика оставляем как есть
  const amenityText = (f) => { const a = AMENITIES.find((x) => x.label === f || x.filterLabel === f || x.id === f); if (locale === 'tr') return f; if (a) return t(`amenity.${a.id}`); const w = FEATURE_INDEX[featureKey(f)]; return (w && w[locale]) || f; };
  const deedLabel = (v) => v === 'Kat irtifakı' ? t('detail.deedKatIrtifaki') : v === 'Kat mülkiyeti (iskanlı)' ? t('detail.deedKatMulkiyeti') : v;

  // Безопасный парсинг фото
  const parseJsonbPhotos = (value) => {
    if (!value) return [];
    
    if (Array.isArray(value)) {
      return value.filter(val => typeof val === 'string' && val.trim() !== '' && val !== 'EMPTY');
    }
    
    if (typeof value === 'string') {
      const trimmed = value.trim();
      
      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            return parsed.filter(val => typeof val === 'string' && val.trim() !== '' && val !== 'EMPTY');
          }
        } catch (e) {
          console.error("JSON parsing error inside PropertyDetail:", e);
        }
      }
      
      return trimmed.split(/[\s,]+/).filter(val => val !== '' && val !== 'EMPTY');
    }
    
    return [];
  };

  // Вспомогательная функция сопоставления иконок у удобств
  const getFeatureIcon = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
  );


  const [shareCopied, setShareCopied] = useState(false);
  const [showAllFeatures, setShowAllFeatures] = useState(false);
  const shareProject = async () => {
    const url = typeof window !== 'undefined' ? window.location.href.split('?')[0] : '';
    const title = `${property?.testproje || 'Proje'} | LansmanBul`;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch { /* пользователь закрыл меню «Поделиться» */ }
  };

  // Состояния для интерактивной галереи и лайтбокса
 const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    photos: [],
    activeIndex: 0,
  });

  // === НОВОЕ: Получаем активную планировку из URL для авто-раскрытия ===
  const { room: queryRoom } = router.query;
  const [activeAccordion, setActiveAccordion] = useState('');

  useEffect(() => {
    if (queryRoom) {
      setActiveAccordion(String(queryRoom).trim());
    }
  }, [queryRoom]);
  // ===================================================================

  // Учёт просмотра страницы (анонимно, один раз за сеанс вкладки; админский предпросмотр не считаем)
  useEffect(() => {
    if (property?.id && !adminPreview) track('view', property.id);
  }, [property?.id, adminPreview]);

  // «Каталога dön»: в ту же подборку (фильтры, страница), откуда пришёл покупатель
  const [backHref, setBackHref] = useState(`/?scrollto=${property?.id || ''}`);
  useEffect(() => { if (property?.id) setBackHref(backToCatalogHref(property.id)); }, [property?.id]);

  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  // Карта Яндекса
  useEffect(() => {
    if (typeof window === 'undefined' || !property) return;
    const lat = parseFloat(property.latitude);
    const lng = parseFloat(property.longitude);

    if (isNaN(lat) || isNaN(lng)) return;

    const initMap = () => {
      if (window.ymaps && !mapInstance.current && mapRef.current) {
        window.ymaps.ready(() => {
          mapInstance.current = new window.ymaps.Map(mapRef.current, {
            center: [lat, lng],
            zoom: property.is_reference ? 13 : 15,
            controls: ['zoomControl'],
          });

          const placemark = new window.ymaps.Placemark([lat, lng], {
            hintContent: escapeHtml(property.testproje),
            balloonContent: escapeHtml(property.testproje),
          }, {
            preset: 'islands#dotIcon',
            iconColor: '#0F6E56',
          });

          mapInstance.current.geoObjects.add(placemark);
        });
      }
    };

    if (!window.ymaps && !document.getElementById('yandex-maps-script')) {
      const script = document.createElement('script');
      script.id = 'yandex-maps-script';
      script.src = `https://api-maps.yandex.ru/2.1/?apikey=${process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY || ''}&lang=${ymapsLang}`;
      script.type = 'text/javascript';
      script.onload = initMap;
      document.head.appendChild(script);
    } else {
      initMap();
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.destroy();
        mapInstance.current = null;
      }
    };
  }, [property]);

  // --- БЛОК БЕЗОПАСНОСТИ ---
  if (error || !property) {
    return (
      <>
        <Header setFilters={() => {}} />
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-black text-slate-800 mb-2">{t('detail.notFoundTitle')}</h2>
          <p className="text-slate-500 mb-6">{t('detail.notFoundText')}</p>
          <Link href="/" className="px-6 py-3 bg-[#0F6E56] text-white rounded-xl font-bold hover:bg-[#085041] transition">
            {t('detail.backHome')}
          </Link>
        </div>
      <Footer setFilters={() => {}} />
      </>
    );
  }

 // --- ВЫЧИСЛЕНИЯ ПЕРЕМЕННЫХ ИЗ БАЗЫ ---
  const images = property.property_images || [];
  const galleryPhotos = images.flatMap(img => parseJsonbPhotos(img?.image_url));
  const planPhotosList = images.flatMap(img => parseJsonbPhotos(img?.planfoto));
  const planPhoto = planPhotosList.length > 0 ? planPhotosList[0] : null;
  const constructionPhotos = images.flatMap(img => parseJsonbPhotos(img?.Construction));
  // Справочная карточка: без цен, фото и кнопок продажи (данные уже вырезаны на сервере)
  const isReference = property.is_reference === true;
  const claimWaLink = `https://wa.me/905459418536?text=${encodeURIComponent(`Merhaba, lansmanbul.com'daki "${property.testproje || ''}" projesinin yetkilisiyim. Sayfayı onaylamak ve fiyat/fotoğraf eklemek istiyorum.`)}`;

  // === НОВОЕ: Чтение JSON планировок из базы ===
  const layouts = (() => {
    if (!property?.layouts) return [];
    if (Array.isArray(property.layouts)) return property.layouts;
    if (typeof property.layouts === 'string') {
      try {
        return JSON.parse(property.layouts);
      } catch (e) {
        console.error("Layouts parsing error inside Detail page:", e);
      }
    }
    return [];
  })();
  // Справочная карточка: одинаковые планировки из чужих источников («2+1 Tek», «2+1 - A»)
  // показываем один раз — цены и планы у них всё равно скрыты
  const roomLabel = (r) => String(r || '').replace(/[\r\n]+/g, ' ').trim().split(/[\s\-–]+/)[0];
  const shownLayouts = isReference
    ? layouts.filter((l, i, arr) => arr.findIndex((x) => roomLabel(x.rooms) === roomLabel(l.rooms) && Number(x.area) === Number(l.area)) === i)
    : layouts;
  // ============================================

  const formatPrice = (val) => {
    if (!val) return t('card.askPrice');
    let numOnly = String(val).replace(/[^0-9]/g, '');
    return numOnly === '' || numOnly === '0'
      ? val
      : t('card.priceFrom', { price: num(Number(numOnly)) + ' TL' });
  };

  const parseFeatures = (featuresVal) => {
    if (!featuresVal) return [];
    if (Array.isArray(featuresVal)) return featuresVal;
    return String(featuresVal).split(/[\/,]/).map(s => s.trim()).filter(Boolean);
  };

  // Парсер смешивает удобства проекта и объекты рядом (cami, eczane, metro…) — разделяем
  const NEARBY_RE = /(cami|eczane|hastane|okul|lise|üniversite|anaokul|kreş|avm|alışveriş merkezi|market|metro|otobüs|durak|istasyon|banka|restoran|cafe|kafe|kuaför|kuru temizleme|park|karakol|itfaiye|postane|stadyum|doğa)/i;
  const allFeatures = parseFeatures(property.Özellikler);
  const featuresList = allFeatures.filter((f) => !NEARBY_RE.test(f) || /otopark|oyun parkı|çocuk park/i.test(f));
  const nearbyList = allFeatures.filter((f) => NEARBY_RE.test(f) && !/otopark|oyun parkı|çocuk park/i.test(f));

  const waNum = property.WhatsApp ? String(property.WhatsApp).replace(/\D/g, '') : '';
  // Без номера застройщика кнопки WhatsApp не показываем (не подменяем номером LansmanBul)
  const hasWa = waNum.length >= 10;

  // «Öne çıkan özellikler»: показываем только то, что известно (без «Belirtilmemiş»)
  const katSayisi = property['Kat Sayısı'] || property.Kat_Sayisi || property.katsayisi;
  const highlightTiles = [
    property.area_min && { label: t('detail.tileArea'), icon: 'M3 21 21 3M3 21h6M3 21v-6M7 17l2 2M11 13l2 2M15 9l2 2', value: property.area_max && property.area_max > property.area_min ? `${property.area_min}–${property.area_max} m²` : `${property.area_min} m²` },
    property['card odalar'] && { label: t('detail.tileRooms'), icon: 'M4 21h16M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M14 12h.01', value: property['card odalar'] },
    katSayisi && { label: t('detail.tileFloors'), icon: 'M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5M3 17l9 5 9-5', value: t('detail.floorsValue', { n: katSayisi }) },
    property.Teslim_Yili && { label: t('detail.tileDelivery'), icon: 'M3 5h18v16H3zM16 3v4M8 3v4M3 10h18', value: monthYear(property.Teslim_Yili) },
    property.konutcesit && { label: t('detail.tileStatus'), icon: 'M3 21h18M5 21V7l8-4v18M19 21V11l-6-4', value: statusLabel(property.konutcesit) },
  ].filter(Boolean);
  // Справочная карточка: карту и «рядом» показываем только если точка проверена по адресу
  const showMap = !isReference || property.location_verified === true;
  const formattedRoomType = property['card odalar'] || 'daire';
  
  const mainWaMsg = `Merhaba, lansmanbul.com portalında yer alan ${property.testproje || ''} projenizdeki ${formattedRoomType} daire tipi ile ilgileniyorum. Güncel boş kat listesini ve ödeme planını paylaşabilir misiniz?`;
  const planWaMsg = `Merhaba, lansmanbul.com portalında yer alan ${property.testproje || ''} projenizin ${formattedRoomType} planı için hangi katların şu an müsait olduğunu öğrenebilir miyim?`;

  const waBtnLink = `https://wa.me/${waNum}?text=${encodeURIComponent(mainWaMsg)}`;
  const waPlanBtnLink = `https://wa.me/${waNum}?text=${encodeURIComponent(planWaMsg)}`;

  const openLightbox = (photoArray, index) => {
    setLightboxState({
      isOpen: true,
      photos: photoArray,
      activeIndex: index,
    });
  };

  const nextPhoto = () => {
    if (galleryPhotos.length > 1) {
      setActivePhotoIndex((prev) => (prev + 1) % galleryPhotos.length);
    }
  };

  const prevPhoto = () => {
    if (galleryPhotos.length > 1) {
      setActivePhotoIndex((prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length);
    }
  };

  // Парсинг и форматирование даты стройки (например, "21.11.2026" -> "Kasım 2026")
  const rawSantiyeDate = property['Santiye Tarihi'] || property.Santiye_Tarihi || '';
  const formattedSantiyeDate = (() => {
    if (!rawSantiyeDate) return '';
    const parts = String(rawSantiyeDate).split('.');
    if (parts.length >= 3) {
      const monthIdx = parseInt(parts[1]) - 1;
      const year = parts[2].replace(/\D/g, ''); // очищаем от возможных точек на конце
      if (monthIdx >= 0 && monthIdx < 12 && year) {
        return date(`${year}-${String(monthIdx + 1).padStart(2, '0')}-01`, { month: 'long', year: 'numeric' });
      }
    }
    return rawSantiyeDate;
  })();

  // Описание для Google: у справочной карточки — своё нейтральное (не копируем чужой текст)
  const seoDesc = (!isReference && property.Açıklama)
    ? property.Açıklama.substring(0, 160)
    : [
        t('detail.seoDesc', { name: property.testproje || 'Proje', place: property.district ? `, ${property.district} / Ankara` : '' }),
        property['card odalar'] ? t('detail.seoRooms', { rooms: property['card odalar'] }) : '',
        property.Teslim_Yili ? t('detail.seoDelivery', { date: monthYear(property.Teslim_Yili) }) : '',
        t('detail.seoTail'),
      ].filter(Boolean).join(' ');

  return (
    <>
      <Head>
    <meta name="referrer" content="no-referrer" />
        <title>{`${property.testproje || t('detail.pageTitleFallback')} | LansmanBul`}</title>
        <meta name="description" content={seoDesc} />
        <meta property="og:title" content={`${property.testproje || t('detail.pageTitleFallback')} | LansmanBul`} />
        <meta property="og:description" content={seoDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="LansmanBul" />
        <meta name="twitter:card" content="summary_large_image" />
        {/* Превью ссылки: фото проекта, а если фото нет — фирменная карточка с названием и районом */}
        <meta property="og:image" content={galleryPhotos.length > 0 ? galleryPhotos[0] : `${origin}/api/og?${new URLSearchParams({ t: property.testproje || 'Proje', d: [property.mahalle && property.mahalle !== property.district ? property.mahalle : '', property.district, 'Ankara'].filter(Boolean).join(', '), s: property.konutcesit || '', r: property['card odalar'] || '' }).toString()}`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: t('detail.home'), item: origin ? `${origin}/` : undefined },
                property.district && { '@type': 'ListItem', position: 2, name: property.district, item: origin ? `${origin}/?ilce=${encodeURIComponent(property.district)}` : undefined },
                { '@type': 'ListItem', position: property.district ? 3 : 2, name: property.testproje || 'Proje' },
              ].filter(Boolean),
            },
            {
              '@type': 'Residence',
              name: property.testproje || 'Proje',
              description: seoDesc,
              url: origin ? `${origin}/properties/${property.id}` : undefined,
              address: { '@type': 'PostalAddress', addressLocality: property.district || undefined, addressRegion: 'Ankara', addressCountry: 'TR' },
              ...(showMap && property.latitude && property.longitude ? { geo: { '@type': 'GeoCoordinates', latitude: Number(property.latitude), longitude: Number(property.longitude) } } : {}),
              ...(galleryPhotos.length ? { image: galleryPhotos.slice(0, 3) } : {}),
            },
          ],
        }) }} />
      </Head>

      <Header setFilters={() => {}} />
      {adminPreview && (
        <div style={{ position: 'fixed', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 99999, background: '#064e3b', color: '#fff', padding: '10px 18px', borderRadius: 999, fontSize: 13, fontWeight: 700, boxShadow: '0 8px 30px rgba(0,0,0,.25)', display: 'flex', gap: 12, alignItems: 'center' }}>
          <span>Режим администратора · {property.is_reference ? 'справочная карточка (видна всем)' : `статус: ${(LISTING_STATUSES.find((x) => x.value === property.listing_status) || {}).label || property.listing_status}`}</span>
          <a href={'/admin/projects/' + property.id} style={{ color: '#e7d3a7', textDecoration: 'underline' }}>Изменить</a>
        </div>
      )}

      <div className="projeland-card-container bg-slate-50 text-slate-800 antialiased min-h-screen relative pt-5 md:pt-8 pb-12">
        <div className="max-w-[1400px] mx-auto px-5">
          
          {/* «Хлебные крошки»: понятно, где ты, и можно вернуться к району */}
          <nav aria-label="breadcrumb" className="text-sm text-slate-500 mb-3 flex flex-wrap items-center gap-1.5">
            <Link href="/" className="hover:text-[#0F6E56]">{t('detail.home')}</Link>
            {property.district && (<><span aria-hidden="true">›</span><Link href={`/?ilce=${encodeURIComponent(property.district)}`} className="hover:text-[#0F6E56]">{property.district}</Link></>)}
            <span aria-hidden="true">›</span><span className="text-slate-700 font-semibold">{property.testproje}</span>
          </nav>

          {/* ШАПКА КАРТОЧКИ */}
          <header className="mb-6">
            <div className="flex flex-col-reverse sm:flex-row sm:justify-between items-start gap-3 w-full">
              <div>
                {property.konutcesit && (
                  <span 
                    className="text-white text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider inline-block"
                    style={{ backgroundColor: property.konutcesit.toLowerCase() === 'lansman' ? '#FF9800' : '#0F6E56' }}
                  >
                    {statusLabel(property.konutcesit)}
                  </span>
                )}
                {property.ruhsatli && (
                  <span title={t('detail.ruhsatBadge')}
                    className="text-[11px] font-extrabold px-3 py-1 rounded-full inline-block ml-2"
                    style={{ color: '#085041', background: '#E1F5EE', border: '1px solid #9FE1CB' }}>
                    {t('detail.ruhsatBadge')}
                  </span>
                )}
                <h1 className="text-3xl font-black text-gray-900 mt-2" style={{ overflowWrap: 'anywhere' }}>
                  {property.testproje || ''}
                </h1>
                <p className="text-gray-500 mt-1 flex items-center gap-1 text-sm">
                  <span className="text-[#0F6E56] text-base leading-none">📍</span>
                  <span className="break-words max-w-full">
                    {property['İlçe/Semt'] ? `${property['İlçe/Semt']}, Ankara` : 'Ankara, Türkiye'}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={shareProject} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F6E56] border border-[#9FE1CB] bg-white rounded-full px-3.5 py-1.5 hover:bg-[#E1F5EE]" aria-label={t('detail.share')}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>
                {shareCopied ? t('detail.linkCopied') : t('detail.share')}
              </button>
              <Link href={backHref} className="back-button" id="back-button">
                {t('detail.backToCatalog')}
              </Link>
              </div>
            </div>
          </header>

          {/* КОЛОНКИ КОНТЕНТА */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* ЛЕВАЯ КОЛОНКА */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Справочная карточка: вместо фото — пояснение */}
              {isReference && (
                <section style={{ background: '#E1F5EE', color: '#085041', borderRadius: 16, padding: '36px 24px', textAlign: 'center' }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ margin: '0 auto 10px', display: 'block' }}>
                    <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
                  </svg>
                  <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>{property['İlçe/Semt'] || property.city}</div>
                  <div style={{ fontSize: 14, maxWidth: 460, margin: '0 auto', lineHeight: 1.5 }}>
                    {t('detail.refCover')}
                  </div>
                </section>
              )}

              {/* СЛАЙДЕР С ТАМБНЕЙЛАМИ */}
              {galleryPhotos.length > 0 && (
                <section className="space-y-3">
                  <div className="relative w-full h-[500px] rounded-2xl overflow-hidden bg-slate-950 group shadow-sm border border-slate-100">
                    <img 
  src={galleryPhotos[activePhotoIndex]} 
  referrerPolicy="no-referrer" 
  className="w-full h-full object-cover cursor-zoom-in" 
  alt={t('detail.photoAlt')} 
  onClick={() => openLightbox(galleryPhotos, activePhotoIndex)}
/>

                    {/* Кнопка во весь экран */}
                    <button 
                      onClick={() => openLightbox(galleryPhotos, activePhotoIndex)}
                      aria-label={t('detail.fullscreen')}
                      className="absolute top-4 right-4 bg-black/40 backdrop-blur-md hover:bg-black/60 text-white p-3 rounded-full transition shadow-md"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M20.25 3.75v4.5m0-4.5h-4.5m4.5 0L15 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 20.25v-4.5m0 4.5h-4.5m4.5 0L15 15" />
                      </svg>
                    </button>

                    {/* Стрелки */}
                    {galleryPhotos.length > 1 && (
                      <>
                        <button onClick={prevPhoto} aria-label={t('card.prevPhoto')} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white w-10 h-10 rounded-full flex items-center justify-center text-lg transition opacity-100 md:opacity-0 md:group-hover:opacity-100 shadow-md">❮</button>
                        <button onClick={nextPhoto} aria-label={t('card.nextPhoto')} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white w-10 h-10 rounded-full flex items-center justify-center text-lg transition opacity-100 md:opacity-0 md:group-hover:opacity-100 shadow-md">❯</button>
                      </>
                    )}

                    {/* Плавающие капсулы по центру внизу фото */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900/80 backdrop-blur-md p-1.5 rounded-full border border-white/10 shadow-lg text-xs font-bold text-white whitespace-nowrap">
                      {planPhoto && (
                        <button 
                          onClick={() => openLightbox(planPhotosList, 0)}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-800 hover:bg-slate-700 transition"
                        >
                          <span>📋</span>
                          <span>{t('detail.plan')}</span>
                        </button>
                      )}
                      <button 
                        onClick={() => openLightbox(galleryPhotos, activePhotoIndex)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-full hover:bg-slate-800 transition text-slate-300"
                      >
                        <span>📷</span>
                        <span>{t('detail.photos', { n: galleryPhotos.length })}</span>
                      </button>
                    </div>
                  </div>

                  {/* Горизонтальная лента миниатюр */}
                  {galleryPhotos.length > 1 && (
                    <div className="flex items-center gap-3 overflow-x-auto py-1 px-1 no-scrollbar">
                      {galleryPhotos.map((url, idx) => (
                        <div 
                          key={idx}
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`w-20 h-14 rounded-xl overflow-hidden cursor-pointer shrink-0 transition-all ${idx === activePhotoIndex ? 'border-2 border-[#0F6E56] scale-102' : 'border border-transparent opacity-70 hover:opacity-100'}`}
                        >
                          <img src={url} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* ХАРАКТЕРИСТИКИ ЖК С КРАСИВЫМИ ИКОНКАМИ */}
              <section className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-sm">
                <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 mb-6">{t('detail.highlights')}</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-6">
                  {highlightTiles.map((tile) => (
                    <div key={tile.label} className="flex items-start gap-3">
                      <svg className="mt-0.5 shrink-0" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={tile.icon} /></svg>
                      <div>
                        <div className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wide">{tile.label}</div>
                        <div className="text-base font-black text-slate-800">{tile.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

             {/* === НОВОЕ: Динамический Блок Планировок (Аккордеон) для ЖК === */}
              {property.is_project && layouts.length > 0 && (
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 mb-4">{t('detail.layoutsTitle')}</h2>
                  <p className="text-sm text-slate-500 mb-5">{t('detail.layoutsSub')}</p>
                  
                  <div className="space-y-3">
                    {shownLayouts.map((layout, idx) => {
                      const isExpanded = !isReference && activeAccordion === String(layout.rooms).trim(); // у справочной нет плана и цены — раскрывать нечего
                      const isSold = isSoldLayout(layout);
                      const planImage = layout.plan_image;

                      return (
                        <div 
                          key={idx} 
                          className={`border rounded-xl transition-all ${
                            isExpanded 
                              ? 'border-[#0F6E56] bg-slate-50/50 shadow-sm' 
                              : 'border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          {/* Заголовок вкладки */}
                          <div 
                            onClick={() => !isSold && !isReference && setActiveAccordion(isExpanded ? '' : String(layout.rooms).trim())}
                            className={`p-4 flex items-center justify-between select-none ${isSold ? 'opacity-50 cursor-not-allowed' : (isReference ? '' : 'cursor-pointer')}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-base font-extrabold text-slate-800">{isReference ? roomLabel(layout.rooms) : String(layout.rooms || '').replace(/\s*-\s*[A-Z]$/, '')}</span>
                              {layout.area ? <span className="text-xs text-slate-400 font-semibold">• {t('detail.fromArea', { n: layout.area })}</span> : null}
                              {(() => {
                                // Цена за м² — только когда застройщик указал и цену, и площадь
                                const pr = Number(String(layout.price ?? '').replace(/[^0-9]/g, ''));
                                const ar = Number(String(layout.area ?? '').replace(',', '.'));
                                if (isReference || isSold || !pr || !ar) return null;
                                return <span className="text-xs text-slate-500 font-semibold hidden sm:inline">· {t('detail.perM2', { n: num(Math.round(pr / ar / 100) * 100) })}</span>;
                              })()}
                            </div>

                            {!isReference && (<div className="flex items-center gap-4">
                              <span className={`text-sm font-black ${isSold ? 'text-red-500' : 'text-[#0F6E56]'}`}>
                                {isSold ? t('card.soldOut') : formatPrice(layout.price, true)}
                              </span>
                              {!isSold && (
                                <svg 
                                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[#0F6E56]' : ''}`} 
                                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"
                                >
                                  <polyline points="6 9 12 15 18 9"></polyline>
                                </svg>
                              )}
                            </div>)}
                          </div>

                          {/* Контент вкладки (Схема планировки Kat Planı) */}
                          {isExpanded && !isSold && (
                            <div className="p-4 border-t border-dashed border-slate-200 bg-white rounded-b-xl flex flex-col md:flex-row gap-6 items-center">
                              {planImage ? (
                                <div className="max-w-[180px] shrink-0">
                                  <img 
                                    src={planImage} 
                                    alt={t('detail.planAlt', { room: layout.rooms })}
                                    onClick={() => openLightbox([planImage], 0)}
                                    className="w-full h-auto max-h-40 object-contain rounded-lg cursor-zoom-in mix-blend-multiply"
                                  />
                                </div>
                              ) : (
                                <div className="w-32 h-24 bg-slate-50 border border-dashed rounded-lg flex items-center justify-center text-[10px] text-slate-400">
                                  {t('detail.noPlanImage')}
                                </div>
                              )}
                              
                              <div className="flex-1 space-y-3">
                                <h4 className="text-sm font-extrabold text-slate-800">{t('detail.planDetails', { room: layout.rooms })}</h4>
 <p className="text-xs text-slate-500 leading-relaxed">
                                  {t('detail.planText', { area: layout.area, price: formatPrice(layout.price, true) })}
                                </p>
                                {hasWa && (<a 
                                  data-lb-project={property.id}
                                  href={`https://wa.me/${waNum}?text=${encodeURIComponent(`Merhaba, ${property.testproje || ''} projesindeki ${layout.rooms} tipi daireler hakkında detaylı bilgi alabilir miyim?`)}`}
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#25D366] text-white text-xs font-bold rounded-lg hover:bg-[#20ba5a] transition text-decoration-none uppercase tracking-wider shadow-sm"
                                >
                                  {t('detail.askFloorsWa')}
                                </a>)}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Kat ve Daire Planları (Отображается только для одиночных готовых квартир Tek Daireler) */}
              {!property.is_project && planPhoto && (
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <h2>{t('detail.plansTitle')}</h2>
                  <p className="text-sm text-gray-500 mb-4">{t('detail.plansSub')}</p>
                  <div className="border border-gray-100 rounded-xl p-4 flex flex-col items-center bg-gray-50">
                    {property['card odalar'] && (
                      <span className="bg-[#0F6E56] text-white text-xs font-bold px-3 py-1 rounded mb-4 inline-block">
                        {t('detail.samplePlan', { room: property['card odalar'] })} {property['card-area'] ? `(${property['card-area']} m²)` : ''}
                      </span>
                    )}

                    <div className="max-w-xs md:max-w-sm w-full">
                      <img 
                        src={planPhoto} 
                        alt={t('detail.flatPlanAlt')} 
                        onClick={() => openLightbox([planPhoto], 0)}
                        className="w-full h-auto object-contain max-h-64 rounded-lg mix-blend-multiply cursor-zoom-in hover:opacity-95 transition duration-200" 
                      />
                    </div>
                    
                    <p className="text-center text-xs text-gray-400 mt-4 max-w-md leading-relaxed border-t border-gray-200/60 pt-3">
                      {t('detail.plansWaNote')}
                    </p>

                    {hasWa && (
                    <a id="whatsapp-plan-btn" data-lb-project={property.id} href={waPlanBtnLink} target="_blank" rel="noopener noreferrer" className="mt-4 px-6 py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-sm transition duration-200 w-full md:w-auto uppercase tracking-wider font-bold text-xs">
                      {t('detail.askAvailableWa')}
                    </a>
                    )}
                  </div>
                </div>
              )}

              {/* Кто строит: лицензия и сданные проекты — только проверенное */}
              <FirmProfileBlock developer={property.developer} />

              <ForeignBuyerBlock foreign={foreign} isReference={isReference} district={property.district} />

             {/* Что рядом: метро крупно + до 4 строк (только хорошее) */}
              <NearbyBlock nearby={nearby} />

             {/* Местоположение (карта) */}
              {showMap && (property.latitude || property.Harita_Link) && (
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <h2>{t('detail.locationTitle')}</h2>
                  <div className={`grid grid-cols-1 ${isReference && !nearby ? 'md:grid-cols-2' : ''} gap-6`}>
                    <div className="w-full h-full min-h-[280px] bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                      {property.latitude && property.longitude ? (
                        <div ref={mapRef} className="w-full h-full" />
                      ) : property.Harita_Link ? (
                        <iframe src={property.Harita_Link} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy"></iframe>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">{t('detail.mapArea')}</div>
                      )}
                    </div>

                    {isReference && !nearby ? (
                      <div className="flex flex-col justify-center gap-2 text-sm text-slate-500 leading-relaxed">
                        <p className="font-semibold text-slate-700">{t('detail.approxLocation')}</p>
                        <p>{t('detail.approxLocationText')}</p>
                        {nearbyList.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {nearbyList.map((n) => <span key={n} className="bg-slate-50 border border-slate-100 text-slate-600 text-xs font-semibold px-3 py-1.5 rounded-full">{n}</span>)}
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}

              {/* Описание */}
              {(property.Açıklama || featuresList.length > 0 || isReference) && (
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <h2>{isReference ? t('detail.featuresTitleRef') : t('detail.aboutTitle')}</h2>
                  {isReference ? (
                    <p className="text-sm text-slate-500 leading-relaxed">{featuresList.length ? t('detail.featuresRefText') : t('detail.featuresPending')}</p>
                  ) : (
                    <>
                    {locale !== 'tr' && <p className="text-xs text-slate-400 mb-2">{t('detail.descOriginal')}</p>}
                    <div lang="tr" dir="ltr" className="text-gray-600 leading-relaxed whitespace-pre-line break-words text-sm md:text-base">
                      {property.Açıklama}
                    </div>
                    </>
                  )}
                  {featuresList.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 mt-6">
                      {(showAllFeatures ? featuresList : featuresList.slice(0, 12)).map((feat, index) => (
                        <span key={index} className="bg-slate-100 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm border border-slate-200/40">
                          <span>{getFeatureIcon(feat)}</span>
                          <span>{amenityText(feat)}</span>
                        </span>
                      ))}
                      {featuresList.length > 12 && (
                        <button type="button" onClick={() => setShowAllFeatures((v) => !v)} className="text-xs font-extrabold px-3.5 py-2.5 rounded-full border border-[#0F6E56] text-[#0F6E56] bg-white">
                          {showAllFeatures ? t('detail.showLess') : t('detail.moreFeatures', { n: featuresList.length - 12 })}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Дневник Стройки */}
              {constructionPhotos.length > 0 && (
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <h2>{t('detail.siteDiary')} {formattedSantiyeDate ? `(${formattedSantiyeDate})` : ''}</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {constructionPhotos.map((url, index) => (
                      <div 
                        key={index} 
                        onClick={() => openLightbox(constructionPhotos, index)}
                        className="h-32 bg-cover bg-center rounded-lg cursor-zoom-in hover:opacity-95 transition shadow-sm" 
                        style={{ backgroundImage: `url('${url}')` }}
                      ></div>
                    ))}
                  </div>
                  {rawSantiyeDate && (
                    <p className="text-[11px] text-slate-400 mt-3 font-semibold flex items-center gap-1">
                      {t('detail.lastUpdate', { date: rawSantiyeDate })}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* ПРАВАЯ СТИКИ-КОЛОНКА (САЙДБАР) */}
            <div className="lg:col-span-1 luxe-sticky-sidebar">
              <div className="bg-white p-6 rounded-3xl shadow-[0_15px_45px_rgba(0,0,0,0.06)] border border-slate-100 space-y-6">
                {isReference ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">{t('detail.refLabel')}</span>
                      <div className="text-base font-bold text-slate-700 mt-2 leading-snug">{t('detail.refPrice')}</div>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      {t('detail.refText')}
                    </p>
                    <PriceAlert projectId={property.id} />
                    <a href={`/gelistirici/sahiplen/${property.id}`} className="block w-full text-center py-3 px-4 rounded-xl font-bold text-sm" style={{ border: '1.5px solid #0F6E56', color: '#0F6E56' }}>
                      {t('detail.claimConfirm')}
                    </a>
                    <a href={claimWaLink} target="_blank" rel="noopener noreferrer" className="block text-center text-xs" style={{ color: '#5B6B68' }}>
                      {t('detail.orWhatsApp')}
                    </a>
                  </div>
                ) : (
                <>
                <div>
                  <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">{t('detail.startPrice')}</span>
                  <div className="text-3xl font-black mt-1" style={{ color: property.sold_out ? '#9a3412' : '#0F6E56' }}>
                    {property.sold_out ? t('detail.allSold') : formatPrice(property.Fiyat)}
                  </div>
                </div>

                {/* Акция застройщика: только до даты окончания */}
                {property.campaign && !property.sold_out && (
                  <div style={{ background: '#fff4ec', border: '1px solid #fed7aa', borderRadius: 12, padding: '12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ background: '#9a3412', color: '#fff', fontSize: 11, fontWeight: 800, padding: '3px 9px', borderRadius: 999 }}>{t('detail.campaign')}</span>
                      <span style={{ fontSize: 12, color: '#9a3412', fontWeight: 700 }}>
                        {t('detail.lastDay', { date: date(property.campaign.until, { day: 'numeric', month: 'long', year: 'numeric' }) })}
                      </span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#431407', marginTop: 4 }}>{property.campaign.text}</div>
                    <div style={{ fontSize: 12, color: '#7c2d12', marginTop: 2 }}>{t('detail.campaignAsk')}</div>
                  </div>
                )}

                {/* Условия оплаты: показываем только то, что указал застройщик (без «Esnek Plan» и т. п.) */}
                {(() => {
                  const rows = [
                    property.Ilk_Pesinat && [t('detail.downPayment'), property.down_payment_percent ? (locale === 'tr' ? `%${property.down_payment_percent}` : `${property.down_payment_percent}%`) : property.Ilk_Pesinat],
                    (property.Vade_Secenegi || property.Faizsiz) && [t('detail.installment'), [property.installment_months ? t('detail.months', { n: property.installment_months }) : '', property.Faizsiz ? t('detail.noInterest') : ''].filter(Boolean).join(' · ')],
                    property.Kredi_Durumu && [t('detail.credit'), t('detail.creditOk'), '#0F6E56'],
                    property.Tapu && [t('detail.deed'), deedLabel(property.Tapu), null, property.deed_by_developer ? t('detail.deedNote') : null],
                  ].filter(Boolean);
                  if (!rows.length) return null;
                  return (
                    <div id="block-finance" className="space-y-3 border-t border-b border-gray-100 py-4">
                      <div className="text-sm font-black text-slate-800">{t('detail.paymentTitle')}</div>
                      {rows.map(([label, value, color, note]) => (
                        <div key={label} className="flex justify-between text-sm items-center gap-3">
                          <span className="text-gray-500 font-medium">{label}</span>
                          <span className="font-bold text-right" style={{ color: color || '#0f172a' }}>
                            {value}{note && <span className="font-medium text-xs text-slate-400"> · {note}</span>}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Калькулятор рассрочки — только если застройщик указал срок */}
                {!property.sold_out && Number(property.installment_months) >= 2 && (
                  <InstallmentCalc
                    layouts={layouts}
                    basePrice={property.Fiyat}
                    downPercent={property.down_payment_percent}
                    months={property.installment_months}
                    interestFree={!!property.Faizsiz}
                  />
                )}

                {/* Цены ещё нет — можно подписаться на уведомление */}
                {!property.sold_out && !Number(String(property.Fiyat ?? '').replace(/[^0-9]/g, '')) && <PriceAlert projectId={property.id} />}

                <div className="space-y-2">
                  {hasWa ? (
                  <a id="whatsapp-btn" data-lb-project={property.id} href={waBtnLink} target="_blank" rel="noopener noreferrer" className="w-full py-4 px-4 rounded-xl flex items-center justify-center gap-3 shadow-sm">
                    <span className="flex flex-col text-center leading-tight tracking-wider uppercase font-black">
                      <span className="text-xs text-white">{t('detail.waTop')}</span>
                      <span className="font-bold opacity-90 text-[10px] mt-0.5 text-white">{t('detail.waBottom')}</span>
                    </span>
                  </a>
                  ) : (
                    <p className="text-center text-sm text-slate-500 py-3">{t('detail.contactSoon')}</p>
                  )}

                </div>
                </>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ЛАЙТБОКС */}
      {lightboxState.isOpen && (
        <div id="custom-lightbox" className="active-lightbox" onClick={() => setLightboxState(prev => ({ ...prev, isOpen: false }))}>
          <button 
            aria-label={t('detail.close')}
            className="lightbox-close absolute top-6 right-6 text-white text-4xl font-light hover:scale-110 transition"
            onClick={() => setLightboxState(prev => ({ ...prev, isOpen: false }))}
          >
            &times;
          </button>
          
          {lightboxState.photos.length > 1 && (
            <button 
              className="lightbox-arrow l-prev absolute left-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full w-12 h-12 flex items-center justify-center text-2xl transition"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxState(prev => ({
                  ...prev,
                  activeIndex: (prev.activeIndex - 1 + prev.photos.length) % prev.photos.length
                }));
              }}
            >
              &#10094;
            </button>
          )}

          <div className="lightbox-content max-w-[85vw] max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxState.photos[lightboxState.activeIndex]} className="object-contain max-w-full max-h-[80vh] rounded-lg shadow-2xl" alt={t('detail.photoAltBig')} />
          </div>

          {lightboxState.photos.length > 1 && (
            <button 
              className="lightbox-arrow l-next absolute right-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full w-12 h-12 flex items-center justify-center text-2xl transition"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxState(prev => ({
                  ...prev,
                  activeIndex: (prev.activeIndex + 1) % prev.photos.length
                }));
              }}
            >
              &#10095;
            </button>
          )}

          <div className="absolute bottom-6 text-white/70 text-sm font-medium">
            {lightboxState.activeIndex + 1} / {lightboxState.photos.length}
          </div>
        </div>
      )}

      {similar.length > 0 && (
        <section className="bg-slate-50 pb-14">
          <div className="max-w-[1400px] mx-auto px-5">
            <h2 className="text-xl font-black text-slate-800 mb-1">{t('detail.similarTitle')}</h2>
            <p className="text-sm text-slate-500 mb-5">{property.district ? t('detail.similarSubDistrict', { district: property.district }) : t('detail.similarSub')}</p>
            <div className="grid-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {similar.map((p) => (
                <div key={p.id} className="similar-item flex flex-col gap-2 w-full">
                  {p.hints?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5" aria-label={t('detail.diffsAria')}>
                      {p.hints.map((h) => (
                        <span key={h.k} className="text-[11.5px] font-bold px-2.5 py-1 rounded-full bg-[#E1F5EE] text-[#0F6E56]">{t(`detail.${h.k}`, h)}</span>
                      ))}
                    </div>
                  )}
                  <PropertyCard property={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Телефон: кнопка связи всегда под рукой (только у подтверждённых проектов) */}
      {!isReference && hasWa && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-4 py-3 flex items-center gap-3" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{t('detail.stickyFrom')}</div>
            <div className="text-base font-black text-[#0F6E56] truncate">{formatPrice(property.Fiyat)}</div>
          </div>
          <a href={waBtnLink} data-lb-project={property.id} target="_blank" rel="noopener noreferrer" className="shrink-0 bg-[#25D366] text-white font-extrabold text-sm px-5 py-3 rounded-xl">
            {t('detail.stickyAsk')}
          </a>
        </div>
      )}
      <div className="md:hidden" style={{ height: !isReference && hasWa ? 72 : 0 }} aria-hidden="true" />

      <Footer setFilters={() => {}} />

      {/* ЛОКАЛЬНЫЕ ИЗОЛИРОВАННЫЕ СТИЛИ СТРАНИЦЫ */}
      <style jsx global>{`

        .projeland-card-container h2 {
          border-bottom: 1px solid #E5E7EB !important;
          padding-bottom: 8px !important;
          margin-bottom: 16px !important;
          font-size: 1.25rem !important;
          font-weight: 700 !important;
          color: #111827 !important;
        }

        #back-button {
          color: #64748B !important;
          font-weight: 700 !important;
          font-size: 0.875rem !important;
          text-decoration: none !important;
          display: inline-flex !important;
          align-items: center !important;
          gap: 0.25rem !important;
          transition: color 0.2s ease !important;
        }
        #back-button:hover {
          color: #111827 !important;
        }
        
        .luxe-sticky-sidebar {
          position: sticky !important;
          top: 130px !important;
          z-index: 20 !important;
        }

        html, body, .projeland-card-container {
          overflow: visible !important;
        }

        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        #whatsapp-btn {
          background-color: #0F6E56 !important;
          border: 2px solid #0F6E56 !important;
          color: #ffffff !important;
          transition: all 0.25s ease !important;
        }
        #whatsapp-btn:hover {
          background-color: #085041 !important;
          border-color: #085041 !important;
          color: #ffffff !important;
        }

        #whatsapp-plan-btn {
          background-color: #0F6E56 !important;
          border: 2px solid #0F6E56 !important;
          color: #ffffff !important;
          transition: all 0.25s ease !important;
        }
        #whatsapp-plan-btn:hover {
          background-color: #085041 !important;
          border-color: #085041 !important;
          color: #ffffff !important;
        }

        .active-lightbox {
          display: flex !important;
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.95);
          z-index: 9999999999;
          justify-content: center;
          align-items: center;
          user-select: none;
        }
      `}</style>
    </>
  );
}

export async function getServerSideProps(context) {
  const { id } = context.params;

  // Администратор видит любую карточку (черновики, архив) — для предпросмотра
  const { isAdminRequest } = await import('../../lib/adminAuth');
  const { getProjectRow } = await import('../../lib/projectsServer');
  const adminPreview = isAdminRequest(context.req);

  try {
    const property = await getProjectRow(Number(id), { includeHidden: adminPreview });
    if (!property) { context.res.statusCode = 404; return { props: { property: null, error: true } }; } // поисковик и ссылки должны видеть «нет страницы»
    // Похожие: тот же район, затем близкие по цене/планировкам; подтверждённые первыми
    let similar = [];
    try {
      const { getCatalogProjects } = await import('../../lib/projectsServer');
      const all = (await getCatalogProjects()).filter((p) => p.id !== property.id);
      const sameDistrict = all.filter((p) => p.district && p.district === property.district);
      const rooms = new Set(property.room_types || []);
      const others = all.filter((p) => !sameDistrict.includes(p)).sort((a, b) =>
        (b.room_types || []).filter((r) => rooms.has(r)).length - (a.room_types || []).filter((r) => rooms.has(r)).length);
      similar = [...sameDistrict, ...others].slice(0, 3);
      // Подсказки отличий относительно текущего проекта (по публичным данным карточек)
      const { deliveryYear, isReady } = await import('../../lib/filters');
      const cur = toCardShape(property);
      const curPrice = Number(cur.price_min) || null;
      const curYear = Number(deliveryYear(cur)) || null;
      const curReady = isReady(cur);
      similar = similar.map((p) => {
        const hints = [];
        const pr = Number(p.price_min) || null;
        if (curPrice && pr && pr < curPrice * 0.95) hints.push({ k: 'hintCheaper', n: Math.round((1 - pr / curPrice) * 100) });
        const y = Number(deliveryYear(p)) || null;
        if (isReady(p) && !curReady) hints.push({ k: 'hintReady' });
        else if (!curReady && curYear && y && y < curYear) hints.push({ k: 'hintEarlier', n: curYear - y });
        if (p.district && p.district === property.district) hints.push({ k: 'hintSameDistrict' });
        if (p.has_building_permit === true && property.has_building_permit !== true) hints.push({ k: 'hintPermit' });
        const sharedRooms = (p.room_types || []).filter((r) => (property.room_types || []).includes(r));
        if (hints.length < 3 && sharedRooms.length) hints.push({ k: 'hintSameRooms', rooms: sharedRooms.slice(0, 2).join(', ') });
        return { ...p, hints: hints.slice(0, 3) };
      });
    } catch { similar = []; }
    let foreign = null;
    try {
      const { foreignFor } = await import('../../lib/projectsServer');
      foreign = await foreignFor(property);
    } catch { foreign = null; }
    // «Yakın çevre»: только для проверенной точки; кэш в properties.nearby.
    // На превью (не продакшен) можно проверить любую точку: ?nearbyTest=1[&lat=..&lng=..] — без сохранения.
    let nearby = null;
    try {
      const testMode = process.env.VERCEL_ENV !== 'production' && context.query.nearbyTest === '1';
      const lat = Number(testMode && context.query.lat ? context.query.lat : property.latitude);
      const lng = Number(testMode && context.query.lng ? context.query.lng : property.longitude);
      if ((property.location_verified === true || testMode) && Number.isFinite(lat) && Number.isFinite(lng) && lat && lng) {
        const { computeNearby, nearbyIsFresh } = await import('../../services/nearbyService');
        const { getSupabaseAdmin } = await import('../../lib/supabaseAdmin');
        const db = getSupabaseAdmin();
        if (!testMode) {
          const { data } = await db.from('properties').select('nearby').eq('id', property.id).single();
          if (nearbyIsFresh(data?.nearby, lat, lng)) nearby = data.nearby;
        }
        if (!nearby) {
          nearby = await computeNearby({ lat, lng });
          if (!testMode) await db.from('properties').update({ nearby }).eq('id', property.id);
        }
      }
    } catch (e) {
      console.error('[nearby]', e.message || e);
      nearby = null;
    }
    const { siteOrigin } = await import('../../lib/siteOrigin');
    let shaped = toCardShape(property);
    // Превью (не продакшен): ?payTest=1 — пример условий оплаты, чтобы проверить калькулятор и цену за м²
    if (process.env.VERCEL_ENV !== 'production' && context.query.payTest === '1') {
      shaped = { ...shaped, is_reference: false, Fiyat: '4250000', down_payment_percent: 30, Ilk_Pesinat: '%30', installment_months: 24, Vade_Secenegi: '24 Ay Vade', Faizsiz: 'Vade farksız',
        layouts: [{ rooms: '2+1', area: 95, price: 4250000 }, { rooms: '3+1', area: 130, price: 5600000 }, { rooms: '4+1', area: 165, price: 7100000, status: 'tukendi' }] };
    }
    if (process.env.VERCEL_ENV !== 'production' && context.query.payTest === 'noprice') {
      shaped = { ...shaped, is_reference: false, Fiyat: '', layouts: [] };
    }
    return { props: { property: shaped, similar, foreign, nearby, error: false, adminPreview, origin: siteOrigin(context.req) } };
  } catch (err) {
    console.error('Server side props error:', err);
    context.res.statusCode = 500;
    return { props: { property: null, error: true } };
  }
}
