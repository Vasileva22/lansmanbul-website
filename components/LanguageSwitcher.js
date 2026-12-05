import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { LOCALES, LOCALE_NAMES, LOCALE_SHORT } from '../lib/i18n';

// Переключатель языка: «TR ▾» в шапке; в мобильном меню — список (variant="list").
// Меняет язык на той же странице (Next.js i18n: /, /en, /ru, /ar).
export default function LanguageSwitcher({ variant = 'pill', onPicked }) {
  const router = useRouter();
  const current = router.locale || 'tr';
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const pick = (loc) => {
    setOpen(false);
    if (onPicked) onPicked();
    if (loc === current) return;
    try { document.cookie = `NEXT_LOCALE=${loc}; path=/; max-age=31536000; samesite=lax`; } catch { /* без cookie тоже работает */ }
    router.push(router.asPath, router.asPath, { locale: loc, scroll: false });
  };

  if (variant === 'list') {
    return (
      <div role="group" aria-label="Dil / Language" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginTop: 16 }}>
        {LOCALES.map((loc) => (
          <button key={loc} type="button" lang={loc} onClick={() => pick(loc)} aria-current={loc === current ? 'true' : undefined}
            style={{ minHeight: 44, borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit',
              border: `1.5px solid ${loc === current ? '#0F6E56' : '#cbd5e1'}`, background: loc === current ? '#E1F5EE' : '#fff', color: loc === current ? '#085041' : '#334155' }}>
            {LOCALE_NAMES[loc]}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open} aria-label="Dil / Language"
        style={{ height: 38, minWidth: 54, padding: '0 10px', borderRadius: 999, border: 'none', background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.9)', fontWeight: 800, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, fontFamily: 'inherit' }}>
        {LOCALE_SHORT[current]}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
      </button>
      {open && (
        <ul role="listbox" aria-label="Dil / Language"
          style={{ position: 'absolute', top: 44, insetInlineEnd: 0, zIndex: 50, listStyle: 'none', margin: 0, padding: 6, background: '#fff', borderRadius: 12, boxShadow: '0 10px 30px rgba(4,52,44,.2)', minWidth: 150 }}>
          {LOCALES.map((loc) => (
            <li key={loc} role="option" aria-selected={loc === current}>
              <button type="button" lang={loc} onClick={() => pick(loc)}
                style={{ width: '100%', textAlign: 'start', padding: '10px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: loc === current ? 800 : 600, background: loc === current ? '#E1F5EE' : 'transparent', color: '#0f172a' }}>
                {LOCALE_NAMES[loc]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
