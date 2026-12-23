import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useT } from '../lib/i18n';
import PropertyCard from './PropertyCard';
import { areaKey, mahalleOf } from '../lib/filters';
import { escapeHtml } from '../lib/safeHtml';

const X = ({ onClick, label }) => (
  <button type="button" className="mp-x" onClick={onClick} aria-label={label}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
);

// Карта каталога. Проект с проверенным адресом — своя метка; остальные собраны в метку квартала («Saraycık · 14»):
// точного места мы не знаем и не выдаём центр квартала за адрес проекта.
export default function CatalogMapView({ properties = [] }) {
  const { ymapsLang, t, num } = useT();
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const [picked, setPicked] = useState(null); // метка, которую открыли

  const { pins, hidden } = useMemo(() => {
    const groups = new Map();
    let without = 0;
    properties.forEach((p) => {
      const a = p.area;
      if (!a || a.kind === 'ilce') { without += 1; return; }
      const id = a.kind === 'point' ? `p${p.id}` : `m${areaKey(p.district)}/${areaKey(mahalleOf(p))}`;
      const g = groups.get(id) || { id, kind: a.kind, lat: a.lat, lng: a.lng, name: mahalleOf(p), district: p.district, items: [] };
      g.items.push(p);
      groups.set(id, g);
    });
    return { pins: Array.from(groups.values()), hidden: without };
  }, [properties]);

  useEffect(() => {
    let alive = true;
    const draw = () => {
      if (!window.ymaps || !boxRef.current) return;
      window.ymaps.ready(() => {
        if (!alive || !boxRef.current) return;
        const map = new window.ymaps.Map(boxRef.current, { center: [39.93, 32.8], zoom: 10, controls: ['zoomControl', 'fullscreenControl'] });
        mapRef.current = map;
        const Pin = window.ymaps.templateLayoutFactory.createClass('<div class="mp-pin $[properties.cls]">$[properties.iconContent]</div>');
        pins.forEach((g) => {
          const p = g.items[0];
          const price = Number(p.price_min) || 0;
          const text = g.kind === 'mahalle' ? `${g.name} · ${g.items.length}` : price ? `${num(Math.round(price / 100000) / 10)} ${t('card.mln')}` : p.testproje;
          const mark = new window.ymaps.Placemark([g.lat, g.lng], { iconContent: escapeHtml(text), cls: g.kind === 'mahalle' ? 'area' : '', hintContent: escapeHtml(g.kind === 'mahalle' ? `${g.name}, ${g.district}` : p.testproje) }, {
            iconLayout: Pin, iconPane: 'overlaps', iconShape: { type: 'Rectangle', coordinates: [[-60, -38], [60, 2]] },
          });
          mark.events.add('click', () => setPicked(g));
          map.geoObjects.add(mark);
        });
        if (pins.length) map.setBounds(map.geoObjects.getBounds(), { checkZoomRange: true, zoomMargin: 50 });
      });
    };
    let script = document.getElementById('yandex-maps-script');
    if (window.ymaps) draw();
    else {
      if (!script) {
        script = document.createElement('script');
        script.id = 'yandex-maps-script';
        script.src = `https://api-maps.yandex.ru/2.1/?apikey=${process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY || ''}&lang=${ymapsLang}`;
        document.head.appendChild(script);
      }
      script.addEventListener('load', draw);
    }
    setPicked(null);
    return () => {
      alive = false;
      script?.removeEventListener('load', draw);
      if (mapRef.current) { mapRef.current.destroy(); mapRef.current = null; }
    };
  }, [pins]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => setPicked(null);
  return (
    <div className="mp">
      <div ref={boxRef} className="mp-map" />
      {/* Пояснение вверху: внизу логотип Яндекса, его закрывать нельзя */}
      {properties.length > 0 && !picked && (pins.length === 0 || hidden > 0 || pins.some((g) => g.kind === 'mahalle')) && (
        <div className="mp-note">{pins.length === 0 ? t('filters.mapNoneVerified') : [pins.some((g) => g.kind === 'mahalle') && t('filters.mapAreas'), hidden > 0 && t('filters.mapSomeHidden', { n: hidden })].filter(Boolean).join(' ')}</div>
      )}
      {picked && picked.items.length === 1 && <div className="mp-pop"><X onClick={close} label={t('nav.close')} /><PropertyCard property={picked.items[0]} /></div>}
      {picked && picked.items.length > 1 && (
        <div className="mp-pop mp-list">
          <X onClick={close} label={t('nav.close')} />
          <h3>{picked.name}</h3><p>{picked.district} · {t('hero.projectsCount', { n: picked.items.length })}</p>
          {picked.items.map((p) => <Link key={p.id} href={`/properties/${p.id}`}>{p.testproje}<small>{[p.developer?.name, (p.room_types || []).join(', ')].filter(Boolean).join(' · ')}</small></Link>)}
        </div>
      )}
    </div>
  );
}
