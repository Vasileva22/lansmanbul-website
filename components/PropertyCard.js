import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { isSoldLayout, roomMatches, mahalleOf } from '../lib/filters';
import { track } from '../lib/track';
import { useT } from '../lib/i18n';
import AreaMap from './AreaMap';
import { CheckedBadge, firmFacts } from './firm/FirmProfileBlock';

// Этапы стройки
const STAGE_ORDER = ['lansman', 'temel', 'kaba_insaat', 'ince_isler', 'teslim'];
function daysAgoText(iso, t) {
  if (!iso) return '';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return t('stage.today');
  if (days === 1) return t('stage.yesterday');
  if (days < 30) return t('stage.daysAgo', { n: days });
  return t('stage.monthsAgo', { n: Math.floor(days / 30) });
}

// Шкала стройки: только когда застройщик указал точный этап. Неизвестный этап не рисуем.
export function StageBar({ stage, updatedAt }) {
  const { t } = useT();
  const idx = STAGE_ORDER.indexOf(stage);
  if (idx < 0) return null;
  return (
    <div className="pc-stage" title={t('stage.title')}>
      <div className="pc-stage-bar" aria-hidden="true">{STAGE_ORDER.map((st, i) => <i key={st} className={i <= idx ? 'on' : ''} />)}</div>
      <div className="pc-stage-text">{[t(`stage.${stage}`), daysAgoText(updatedAt, t)].filter(Boolean).join(' · ')}</div>
    </div>
  );
}

const digits = (v) => parseInt(String(v ?? '').replace(/\D/g, ''), 10) || 0;
const roomKey = (r) => String(r || '').replace(/[\r\n]+/g, ' ').trim().split(/[-–\s]/)[0].trim();
const range = (list) => (list.length ? (Math.min(...list) === Math.max(...list) ? `${Math.min(...list)}` : `${Math.min(...list)}–${Math.max(...list)}`) : '');

function photosOf(property) {
  const parse = (v) => {
    if (!v) return [];
    let list = v;
    if (typeof v === 'string') {
      const s = v.trim();
      if (s.startsWith('[')) { try { list = JSON.parse(s); } catch { list = []; } } else list = s.split(/[\s,]+/);
    }
    return (Array.isArray(list) ? list : []).filter((x) => typeof x === 'string' && x.trim() && x !== 'EMPTY');
  };
  return (property?.property_images || []).flatMap((img) => parse(img?.image_url));
}

const readFavs = () => {
  try { return JSON.parse(localStorage.getItem('kb-favorites') || '[]'); } catch { return []; }
};

const Arrow = ({ dir }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={dir === 'prev' ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'} /></svg>
);

export default function PropertyCard({ property, onImageClick, selectedRooms = [] }) {
  const { t, num: fmtNum, monthYear, date } = useT();
  const router = useRouter();
  const [slide, setSlide] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [open, setOpen] = useState(false); // раскрыты ли планировки

  useEffect(() => { if (property?.id) setIsFavorite(readFavs().includes(property.id)); }, [property?.id]);

  const isReference = property?.is_reference === true;
  const photos = isReference ? [] : photosOf(property);
  const name = property?.testproje?.trim() || t('card.newProject');
  const place = [mahalleOf(property || {}), property?.district || property?.city || 'Ankara'].filter(Boolean).join(', ');

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!property?.id) return;
    const favs = readFavs();
    const has = favs.includes(property.id);
    localStorage.setItem('kb-favorites', JSON.stringify(has ? favs.filter((id) => id !== property.id) : [...favs, property.id]));
    setIsFavorite(!has);
    if (!has) track('favorite', property.id);
    window.dispatchEvent(new Event('favorites-updated')); // шапка обновит счётчик
  };
  const move = (e, step) => { e.preventDefault(); e.stopPropagation(); setSlide((s) => (s + step + photos.length) % photos.length); };

  // Планировки: в продаже / проданные; при выбранном фильтре комнат показываем только подходящие
  const layouts = Array.isArray(property?.layouts) ? property.layouts : [];
  const forSale = layouts.filter((l) => !isSoldLayout(l));
  const soldOut = property?.sold_out === true || (layouts.length > 0 && forSale.length === 0);
  const wanted = selectedRooms.length ? forSale.filter((l) => selectedRooms.some((w) => roomMatches(roomKey(l.rooms), w))) : [];
  const base = wanted.length ? wanted : (forSale.length ? forSale : layouts);
  const byRooms = (a, b) => parseFloat(a.replace(',', '.')) - parseFloat(b.replace(',', '.'));
  const uniq = (list) => Array.from(new Set(list.map(roomKey).filter(Boolean))).sort(byRooms);
  const allRooms = uniq([...(wanted.length ? [] : property?.room_types || []), ...base.map((l) => l.rooms)]);
  const roomsText = allRooms.length > 5 ? `${allRooms.slice(0, 4).join(', ')} +${allRooms.length - 4}` : allRooms.join(', ');
  const areas = base.map((l) => digits(l.area)).filter(Boolean);
  const areaText = range(areas) || range([property?.area_min, property?.area_max].map(Number).filter(Boolean));

  const prices = base.filter((l) => !isSoldLayout(l)).map((l) => digits(l.price)).filter(Boolean);
  const priceNum = prices.length ? Math.min(...prices) : (wanted.length ? 0 : digits(property?.price_min || property?.Fiyat)); // цену другой планировки не подставляем
  const money = (n) => t('card.priceFrom', { price: `${fmtNum(n)} TL` });

  const status = String(property?.konutcesit || '').trim().toLocaleLowerCase('tr-TR');
  const isCompleted = status.includes('tamam');
  const statusLabel = soldOut ? t('card.soldOut') : isCompleted ? t('status.Tamamlandı') : status.includes('lansman') ? t('status.Lansman') : status.includes('devam') ? t('status.Devam ediyor') : '';
  const deliveryRaw = String(property?.Teslim_Yili || '').trim();
  const delivery = deliveryRaw ? monthYear(deliveryRaw) : (isCompleted ? t('card.deliveryReady') : '');

  const campaign = !isReference && !soldOut && property?.campaign ? property.campaign : null;
  const payment = !isReference && [
    property?.down_payment_percent ? t('card.downPayment', { n: property.down_payment_percent }) : null,
    [property?.installment_months ? t('card.months', { n: property.installment_months }) : null, property?.Faizsiz ? t('card.noInterest') : null].filter(Boolean).join(' '),
    property?.Kredi_Durumu ? t('card.credit') : null,
  ].filter(Boolean).join(' · ');

  // Таблица планировок у подтверждённого проекта: тип, площадь, цена «от»
  const groups = Object.values(layouts.reduce((acc, l) => {
    const k = roomKey(l.rooms);
    if (!k) return acc;
    const g = acc[k] || (acc[k] = { room: k, areas: [], prices: [], sold: true });
    const sold = isSoldLayout(l);
    if (digits(l.area)) g.areas.push(digits(l.area));
    if (!sold && digits(l.price)) g.prices.push(digits(l.price));
    g.sold = g.sold && sold;
    return acc;
  }, {})).sort((a, b) => byRooms(a.room, b.room));

  const wa = String(property?.WhatsApp || '');
  const waLink = wa.startsWith('http') ? wa : (wa.replace(/\D/g, '').length >= 10 ? `https://wa.me/${wa.replace(/\D/g, '')}` : null);
  const href = `/properties/${property?.id}${selectedRooms.length === 1 ? `?room=${encodeURIComponent(selectedRooms[0])}` : ''}`;
  // Клик по карточке — тот же язык сайта; с Ctrl/⌘ — в новой вкладке, как обычная ссылка
  const openDetail = (e) => {
    if (e?.ctrlKey || e?.metaKey) { window.open(`${router.locale && router.locale !== router.defaultLocale ? `/${router.locale}` : ''}${href}`, '_blank', 'noopener'); return; }
    router.push(href);
  };
  const canZoom = photos.length > 0 && Boolean(onImageClick);
  const stop = (e) => e.stopPropagation();

  const facts = [
    roomsText && [t('card.factRooms'), roomsText],
    areaText && [t('card.factArea'), `${areaText} m²`],
    delivery && [t('card.factDelivery'), delivery],
    property?.developer?.name && [t('card.factDeveloper'), property.developer.name],
  ].filter(Boolean);

  return (
    <article className={`pc${isReference ? ' is-ref' : ' is-ok'}`} data-id={property?.id}>
      <div className="pc-cover" onClick={(e) => (canZoom ? onImageClick(photos, slide) : openDetail(e))} title={canZoom ? t('card.bigPhoto') : undefined} style={canZoom ? { cursor: 'zoom-in' } : undefined}>
        {photos.length > 0
          // eslint-disable-next-line @next/next/no-img-element
          ? <img className="pc-photo" src={photos[slide]} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          : <AreaMap area={property?.area} label={place} />}

        {statusLabel && <span className={`pc-tag${soldOut ? ' sold' : ''}`}>{statusLabel}</span>}
        <button type="button" className={`pc-fav${isFavorite ? ' on' : ''}`} onClick={toggleFavorite} aria-pressed={isFavorite}
          title={isFavorite ? t('card.favRemove') : t('card.favAdd')} aria-label={isFavorite ? t('card.favRemove') : t('card.favAdd')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M19.5 12.6 12 20l-7.5-7.4a5 5 0 0 1 7.5-6.6 5 5 0 0 1 7.5 6.6z" /></svg>
        </button>
        {photos.length > 1 && (
          <>
            <button type="button" className="pc-arrow prev" onClick={(e) => move(e, -1)} aria-label={t('card.prevPhoto')}><Arrow dir="prev" /></button>
            <button type="button" className="pc-arrow next" onClick={(e) => move(e, 1)} aria-label={t('card.nextPhoto')}><Arrow dir="next" /></button>
            <span className="pc-count" dir="ltr">{slide + 1} / {photos.length}</span>
          </>
        )}
      </div>

      <div className="pc-body" onClick={openDetail}>
        <h3 className="pc-title"><Link href={href} onClick={stop}>{name}</Link></h3>
        <p className="pc-place">
          <span>{place}</span>
          {isReference ? <em>{t('card.reference')}</em> : <em className="ok">{t('card.verified')}</em>}
          {property?.ruhsatli && <em className="ok" title={t('card.ruhsatTitle')}>{t('card.ruhsat')}</em>}
        </p>

        {facts.length > 0 && (
          <dl className="pc-facts">
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        )}
        {property?.developer?.is_verified && (
          <p className="pc-firm"><CheckedBadge style={{ fontWeight: 600 }} />{firmFacts(property.developer.profile, t) && <span>{firmFacts(property.developer.profile, t)}</span>}</p>
        )}

        {property?.construction_stage !== 'teslim' && <StageBar stage={property?.construction_stage} updatedAt={property?.stage_updated_at} />}

        {campaign && <p className="pc-campaign">{campaign.text} <span>{t('card.lastDay', { date: date(campaign.until) })}</span></p>}
        {payment && <p className="pc-pay">{payment}</p>}

        {!isReference && groups.length >= 2 && (
          <button type="button" className="pc-more" aria-expanded={open} onClick={(e) => { stop(e); setOpen(!open); }}>{t('card.showPlansPrices')}</button>
        )}
        {open && (
          <div className="pc-plans" onClick={stop}>
            {groups.map((g) => (
              <div key={g.room} className={selectedRooms.some((w) => roomMatches(g.room, w)) ? 'on' : ''}>
                <b>{g.room}</b><span>{g.areas.length ? `${range(g.areas)} m²` : ''}</span>
                <span>{g.sold ? t('card.soldOut') : g.prices.length ? `${fmtNum(Math.min(...g.prices))} TL` : t('card.askPrice')}</span>
              </div>
            ))}
          </div>
        )}

        <div className="pc-foot">
          <div className="pc-price">
            {isReference ? (
              property?.ref_price
                ? <><b>{money(property.ref_price.min)}</b><small>{t('card.refPriceNote')}</small></>
                : <span>{t('card.refNote')}</span>
            ) : (
              <><b className={soldOut ? 'sold' : ''}>{soldOut ? t('card.allSold') : priceNum ? money(priceNum) : t('card.askPrice')}</b>
                {selectedRooms.length === 1 && priceNum > 0 && !soldOut && <small>{t('card.forRoom', { room: selectedRooms[0].includes('ve üzeri') ? '5+' : selectedRooms[0] })}</small>}</>
            )}
          </div>
          <div className="pc-actions">
            {!isReference && waLink && <a href={waLink} data-lb-project={property?.id} target="_blank" rel="noopener noreferrer" className="pc-btn wa" onClick={stop}>WhatsApp</a>}
            <Link href={href} className="pc-btn" onClick={stop}>{t('card.details')}</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
