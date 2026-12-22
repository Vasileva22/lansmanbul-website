import { useEffect } from 'react';
import '../styles/globals.css';
import { installWhatsAppTracking } from '../lib/track';
import CookieConsent from '../components/CookieConsent';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { LOCALES, DEFAULT_LOCALE } from '../lib/i18n';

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
  return (
    <>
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
