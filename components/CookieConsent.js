import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useT } from '../lib/i18n';
import { getConsent, setConsent, loadAnalytics, disableAnalytics } from '../lib/analytics';

// Согласие на cookie на всех страницах. Аналитика — только после «Kabul et».
// Открыть снова можно ссылкой «Çerez tercihleri» в подвале (событие lb-open-consent).
// Вид: компактная карточка в цветах сайта; «Reddet» и «Kabul et» одинакового веса
// (отказаться так же легко, как согласиться). На ПК — в углу, ничего не закрывает.
export default function CookieConsent() {
  const [show, setShow] = useState(false);
  const { t } = useT();
  const { pathname } = useRouter();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) return undefined; // в админке не спрашиваем и не считаем
    const c = getConsent();
    if (c === 'accepted') loadAnalytics();
    if (!c) {
      const t = setTimeout(() => setShow(true), 1200);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isAdmin]);

  useEffect(() => {
    const open = () => setShow(true);
    window.addEventListener('lb-open-consent', open);
    return () => window.removeEventListener('lb-open-consent', open);
  }, []);

  if (!show || isAdmin) return null;

  const accept = () => { setConsent('accepted'); loadAnalytics(); setShow(false); };
  const reject = () => { setConsent('rejected'); disableAnalytics(); setShow(false); };

  return (
    <div className="lb-consent" role="dialog" aria-label={t('cookie.aria')}>
      <div className="lb-consent-title">{t('cookie.title')}</div>
      <p className="lb-consent-text">
        {t('cookie.text')}{' '}
        <Link href="/cerez-politikasi">{t('cookie.policy')}</Link>
      </p>
      <div className="lb-consent-buttons">
        <button type="button" className="lb-consent-btn lb-consent-reject" onClick={reject}>{t('cookie.reject')}</button>
        <button type="button" className="lb-consent-btn lb-consent-accept" onClick={accept}>{t('cookie.accept')}</button>
      </div>
      <style jsx>{`
        .lb-consent {
          position: fixed;
          z-index: 2147483000;
          left: 12px;
          right: 12px;
          bottom: 12px;
          background: #fff;
          border: 1px solid #e2e8e6;
          border-radius: 16px;
          box-shadow: 0 8px 30px rgba(4, 52, 44, 0.18);
          padding: 16px;
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #0f172a;
          box-sizing: border-box;
          animation: lb-consent-in 0.3s ease-out;
        }
        @media (min-width: 768px) {
          .lb-consent { inset-inline-end: auto; inset-inline-start: 20px; bottom: 20px; width: 380px; }
        }
        .lb-consent-title { font-size: 15px; font-weight: 800; margin-bottom: 6px; }
        .lb-consent-text { font-size: 13px; line-height: 1.5; color: #334155; margin: 0 0 12px; }
        .lb-consent-text :global(a) { color: #0f6e56; font-weight: 700; text-decoration: underline; }
        .lb-consent-buttons { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .lb-consent-btn {
          min-height: 44px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 800;
          font-family: inherit;
          cursor: pointer;
        }
        .lb-consent-reject { background: #fff; color: #04342c; border: 1.5px solid #04342c; }
        .lb-consent-reject:hover { background: #f1f5f4; }
        .lb-consent-accept { background: #04342c; color: #fff; border: 1.5px solid #04342c; }
        .lb-consent-accept:hover { background: #0f6e56; border-color: #0f6e56; }
        @keyframes lb-consent-in { from { transform: translateY(16px); opacity: 0; } to { transform: none; opacity: 1; } }
      `}</style>
    </div>
  );
}
