// ВРЕМЕННАЯ ВЕТКА: вид на телефонах 390 px рядом; u — адреса через |, y — прокрутка через |
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
export default function K() {
  const { query } = useRouter(); const [ok, setOk] = useState(false);
  useEffect(() => { localStorage.setItem('lb_consent_v2', 'rejected'); setOk(true); }, []);
  if (!query.u || !ok) return null;
  const ys = String(query.y || '').split('|');
  const ready = (e, i) => { const w = e.currentTarget.contentWindow; try { const s = w.document.createElement('style'); s.textContent = '::-webkit-scrollbar{display:none}html{scroll-behavior:auto!important}'; w.document.head.append(s); setTimeout(() => w.scrollTo(0, Number(ys[i]) || 0), 1200); } catch { /* другой адрес */ } };
  return (<div style={{ display: 'flex', gap: 24, padding: 20, background: '#E9E6DE', minHeight: '100vh', boxSizing: 'border-box' }}>
    {String(query.u).split('|').map((u, i) => <iframe key={u + i} title={`telefon ${i + 1}`} src={u} onLoad={(e) => ready(e, i)} style={{ width: 390, height: Number(query.h) || 844, border: 0, flexShrink: 0, background: '#fff' }} />)}
  </div>);
}
