/** @type {import('next').NextConfig} */

// До официального запуска сайт закрыт от поисковиков (Google, Yandex и др.).
// Чтобы открыть: в Vercel добавить переменную SITE_INDEXING=on и пересобрать сайт.
const indexingOn = String(process.env.SITE_INDEXING || '').trim() === 'on';

const nextConfig = {
  // Языки: турецкий основной (без префикса), остальные — /en, /ru, /ar.
  // Автоматически по браузеру не перенаправляем: язык выбирает человек (и Google видит все версии).
  i18n: {
    locales: ['tr', 'en', 'ru', 'ar'],
    defaultLocale: 'tr',
    localeDetection: false,
  },
  async headers() {
    if (indexingOn) return [];
    return [
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

module.exports = nextConfig;
