import { useState } from 'react';
import { useT } from '../lib/i18n';

// Кусочек карты вместо фото: обычные картинки-плитки OpenStreetMap, без скриптов и ключей.
// Плитки грузятся, только когда карточка появляется на экране, и одинаковые кварталы берут их из кэша браузера.
// Условия: видимая подпись «© OpenStreetMap», плитки не скачиваем заранее и не храним у себя
// (operations.osmfoundation.org/policies/tiles). Бесплатный API Яндекса хранить и выкладывать картинки карты не разрешает.
const TILE = 256;
const ZOOM = { point: 15, mahalle: 14, ilce: 12 };
const RADIUS_M = 700; // круг «примерно этот квартал»

const project = (lat, lng, z) => {
  const n = 2 ** z;
  const r = (lat * Math.PI) / 180;
  return [((lng + 180) / 360) * n, ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n];
};

// width/height — самый большой размер окна карты: по нему считаем, сколько плиток нужно
export default function AreaMap({ area, label, width = 460, height = 200, linked = false }) {
  const { t } = useT();
  const [failed, setFailed] = useState(false);
  if (!area) return null;
  const z = ZOOM[area.kind] || 13;
  const [x, y] = project(area.lat, area.lng, z);
  const tiles = [];
  for (let tx = Math.floor(x - width / 2 / TILE); tx <= Math.floor(x + width / 2 / TILE); tx += 1) {
    for (let ty = Math.floor(y - height / 2 / TILE); ty <= Math.floor(y + height / 2 / TILE); ty += 1) {
      tiles.push({ tx, ty, left: Math.round((tx - x) * TILE), top: Math.round((ty - y) * TILE) });
    }
  }
  const metersPerPx = (156543.03 * Math.cos((area.lat * Math.PI) / 180)) / 2 ** z;
  const r = Math.round(RADIUS_M / metersPerPx);
  const credit = '© OpenStreetMap';

  return (
    <div className="am" dir="ltr" role="img" aria-label={t(`area.${area.kind}Aria`, { place: label })}>
      {!failed && (
        <div className="am-tiles" aria-hidden="true">
          {tiles.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={`${p.tx}-${p.ty}`} src={`https://tile.openstreetmap.org/${z}/${p.tx}/${p.ty}.png`} width={TILE} height={TILE} loading="lazy" decoding="async" alt=""
              referrerPolicy="strict-origin-when-cross-origin" onError={() => setFailed(true)} style={{ left: p.left, top: p.top }} />
          ))}
        </div>
      )}
      {area.kind === 'mahalle' && <span className="am-circle" style={{ width: r * 2, height: r * 2 }} aria-hidden="true" />}
      {area.kind === 'point' && (
        <svg className="am-pin" width="30" height="38" viewBox="0 0 30 38" aria-hidden="true"><path d="M15 37S2 23.5 2 14.5a13 13 0 0 1 26 0C28 23.5 15 37 15 37z" fill="#0D3B36" stroke="#fff" strokeWidth="2" /><circle cx="15" cy="14.5" r="4.5" fill="#D9BF8F" /></svg>
      )}
      <span className="am-label" dir="auto">{label}</span>
      {!failed && (linked
        ? <a className="am-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">{credit}</a>
        : <span className="am-credit">{credit}</span>)}
    </div>
  );
}
