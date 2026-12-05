import Document, { Html, Head, Main, NextScript } from 'next/document';

// lang и направление текста зависят от языка страницы (арабский — справа налево)
export default class MyDocument extends Document {
  render() {
    const locale = this.props.__NEXT_DATA__?.locale || 'tr';
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    return (
      <Html lang={locale} dir={dir}>
        <Head>
          {/* Подтверждение владения сайтом в Google Search Console */}
          <meta name="google-site-verification" content="kt4785N-a5epCOOTg4dtYq7owAatQwKyun20dmDX8Oc" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
          <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
          {/* Арабский шрифт подгружается только на арабской версии */}
          {locale === 'ar' && (
            <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
          )}
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
