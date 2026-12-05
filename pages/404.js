import Head from 'next/head';
import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useT } from '../lib/i18n';

// Страница «не найдено»: на языке страницы и с выходом обратно в каталог
const DISTRICTS = ['Çankaya', 'Etimesgut', 'Gölbaşı', 'Keçiören', 'Polatlı'];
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
      <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '110px 20px 60px', background: '#F5F4EF' }}>
        <div style={{ maxWidth: 520, textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: '#0F6E56', lineHeight: 1 }}>404</div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1E293B', margin: '14px 0 8px' }}>{x.h}</h1>
          <p style={{ color: '#64748B', fontSize: 15, lineHeight: 1.6, margin: '0 0 24px' }}>{x.p}</p>
          <Link href="/" style={{ display: 'inline-block', background: '#0F6E56', color: '#fff', fontWeight: 800, padding: '13px 26px', borderRadius: 12, textDecoration: 'none' }}>
            {x.btn}
          </Link>
          <div style={{ marginTop: 26, display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {DISTRICTS.map((d) => (
              <Link key={d} href={`/?ilce=${encodeURIComponent(d)}`} style={{ fontSize: 13, fontWeight: 700, color: '#0F6E56', background: '#E1F5EE', padding: '7px 13px', borderRadius: 999, textDecoration: 'none' }}>
                {d}
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer setFilters={() => {}} />
    </>
  );
}
