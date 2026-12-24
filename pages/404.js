import Head from 'next/head';
import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useT } from '../lib/i18n';

// Страница «не найдено»: на языке страницы и с выходом обратно в каталог (ссылки на районы — в подвале)
const TXT = {
  tr: { title: 'Sayfa bulunamadı', h: 'Aradığınız sayfa bulunamadı', p: "Proje kaldırılmış ya da bağlantı hatalı olabilir. Ankara'daki güncel yeni konut projelerine katalogdan göz atabilirsiniz.", btn: 'Tüm projeleri gör' },
  en: { title: 'Page not found', h: 'We couldn’t find that page', p: 'The project may have been removed or the link may be wrong. Browse current new-build projects in Ankara in the catalogue.', btn: 'See all projects' },
  ru: { title: 'Страница не найдена', h: 'Такой страницы нет', p: 'Возможно, проект снят с публикации или ссылка с ошибкой. Актуальные новостройки Анкары — в каталоге.', btn: 'Все проекты' },
  ar: { title: 'الصفحة غير موجودة', h: 'لم نعثر على الصفحة المطلوبة', p: 'ربما أُزيل المشروع أو أن الرابط غير صحيح. تصفّح مشاريع الإسكان الجديدة الحالية في أنقرة من الكتالوج.', btn: 'عرض كل المشاريع' },
};

export default function NotFound() {
  const { locale } = useT();
  const x = TXT[locale] || TXT.tr;
  return (
    <>
      <Head>
        <title>{`${x.title} | LansmanBul`}</title>
        <meta name="robots" content="noindex" />
      </Head>
      <Header setFilters={() => {}} />
      <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
        <div style={{ maxWidth: 520, textAlign: 'center' }}>
          <div style={{ fontSize: 44, fontWeight: 600, color: '#14564C', lineHeight: 1 }}>404</div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: '#1B2B29', margin: '14px 0 8px' }}>{x.h}</h1>
          <p style={{ color: '#55645F', fontSize: 15, lineHeight: 1.6, margin: '0 0 24px' }}>{x.p}</p>
          <Link href="/" style={{ display: 'inline-block', background: '#14564C', color: '#fff', fontWeight: 600, padding: '13px 26px', borderRadius: 6, textDecoration: 'none' }}>
            {x.btn}
          </Link>
        </div>
      </main>
      <Footer setFilters={() => {}} />
    </>
  );
}
