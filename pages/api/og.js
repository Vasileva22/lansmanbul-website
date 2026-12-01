// Картинка-превью для ссылок (WhatsApp, Telegram, соцсети): 1200×630
import { ImageResponse } from 'next/og';

export const config = { runtime: 'edge' };

const clip = (v, n) => String(v || '').slice(0, n);

export default function handler(req) {
  const { searchParams } = new URL(req.url);
  const title = clip(searchParams.get('t'), 70) || "Ankara'nın yeni konut projeleri";
  const place = clip(searchParams.get('d'), 60);
  const status = clip(searchParams.get('s'), 30);
  const rooms = clip(searchParams.get('r'), 40);
  const isHome = !searchParams.get('t');

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0B3B2E', padding: '64px 72px', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: '#0F6E56', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800 }}>L</div>
          <div style={{ display: 'flex', fontSize: 34, letterSpacing: 1 }}>
            <span style={{ fontWeight: 500 }}>LANSMAN</span>
            <span style={{ fontWeight: 900, color: '#D9C39A' }}>BUL</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {status ? (
            <div style={{ display: 'flex' }}>
              <div style={{ background: '#D9C39A', color: '#0B3B2E', fontSize: 26, fontWeight: 800, padding: '8px 20px', borderRadius: 999 }}>{status}</div>
            </div>
          ) : null}
          <div style={{ fontSize: title.length > 34 ? 62 : 78, fontWeight: 900, lineHeight: 1.05 }}>{title}</div>
          {place ? <div style={{ fontSize: 36, color: '#BFE3D6' }}>{place}</div> : null}
          {rooms ? <div style={{ fontSize: 30, color: '#E1F5EE' }}>{rooms}</div> : null}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: '#BFE3D6' }}>
          <span>{isHome ? 'Alıcıdan komisyon yok · Onaylı projeler' : 'Ankara yeni konut projeleri'}</span>
          <span>lansmanbul.com</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' } }
  );
}
