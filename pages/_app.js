import { useEffect } from 'react';
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from 'next/font/google';
import '../styles/globals.css';
import '../styles/site.css';
import { installWhatsAppTracking } from '../lib/track';
import CookieConsent from '../components/CookieConsent';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { LOCALES, DEFAULT_LOCALE } from '../lib/i18n';

// Шрифт лежит на нашем сервере (к Google посетитель не обращается). В нём есть турецкие буквы и кириллица;
// арабская версия того же семейства подгружается только на арабских страницах.
const plex = IBM_Plex_Sans({ weight: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext', 'cyrillic'], display: 'swap' });
const plexArabic = IBM_Plex_Sans_Arabic({ weight: ['400', '500', '600', '700'], subsets: ['arabic'], display: 'swap', preload: false });

// Адрес сайта для ссылок на языковые версии (для Google)
const SITE = 'https://www.lansmanbul.com';

export default function App({ Component, pageProps }) {
  useEffect(() => { installWhatsAppTracking(); }, []);
  const { asPath, locale = DEFAULT_LOCALE } = useRouter();
  const path = (asPath || '/').split(/[?#]/)[0];
  const href = (loc) => `${SITE}${loc === DEFAULT_LOCALE ? '' : `/${loc}`}${path === '/' && loc !== DEFAULT_LOCALE ? '' : path}`;
  const isPrivate = path.startsWith('/admin') || path.startsWith('/gelistirici') || path.startsWith('/onay/');
  // /onay/[token]: адрес страницы — ключ застройщика, поэтому без аналитики (и баннер cookie там не нужен)
  const noAnalytics = path.startsWith('/onay/');
  const family = `${locale === 'ar' ? `${plexArabic.style.fontFamily}, ` : ''}${plex.style.fontFamily}, system-ui, -apple-system, sans-serif`;
  return (
    <>
      <style jsx global>{`html, body, button, input, select, textarea { font-family: ${family}; }`}</style>
      {!isPrivate && (
        <Head>
          {LOCALES.map((loc) => <link key={loc} rel="alternate" hrefLang={loc} href={href(loc)} />)}
          <link rel="alternate" hrefLang="x-default" href={href(DEFAULT_LOCALE)} />
          {/* У каждой языковой версии свой основной адрес — иначе Google оставит только турецкую */}
          <link rel="canonical" href={href(locale)} />
          <meta property="og:url" content={href(locale)} />
        </Head>
      )}
      <Component {...pageProps} />
      {!noAnalytics && <CookieConsent />}
    </>
  );
}
