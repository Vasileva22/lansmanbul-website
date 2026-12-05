import Head from 'next/head';
import Header from './Header';
import Footer from './Footer';
import { useT } from '../lib/i18n';

// Общая обёртка для юридических страниц (единый вид, дата обновления, пометка о турецкой версии)
export const H2 = ({ children }) => <h2 className="text-lg font-bold text-slate-900 pt-4">{children}</h2>;
export const UL = ({ children }) => <ul className="list-disc pl-6 space-y-2">{children}</ul>;

const UPDATED = { tr: 'Son güncelleme', en: 'Last updated', ru: 'Обновлено', ar: 'آخر تحديث' };
const BINDING = {
  en: 'This is a courtesy translation. The Turkish version of this text is the legally binding one.',
  ru: 'Это перевод для удобства. Юридическую силу имеет турецкая версия текста.',
  ar: 'هذه ترجمة للتيسير فقط. النسخة التركية من هذا النص هي النسخة المُلزِمة قانونًا.',
};

// updated — ISO-дата (YYYY-MM-DD), показывается на языке страницы
export default function LegalPage({ title, description, updated, children }) {
  const { locale, date } = useT();
  return (
    <>
      <Head>
        <title>{`${title} | lansmanbul.com`}</title>
        <meta name="description" content={description} />
      </Head>
      <Header setFilters={() => {}} />
      <main className="bg-slate-50 min-h-screen pt-6 md:pt-10 pb-16 text-slate-800 antialiased">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-12">
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 border-b border-slate-100 pb-4 mb-2 uppercase tracking-wide">{title}</h1>
            <p className="text-xs text-slate-400 mb-6">{UPDATED[locale] || UPDATED.tr}: {date(updated, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            {BINDING[locale] && (
              <p className="text-sm mb-8" style={{ background: '#E1F5EE', color: '#085041', borderRadius: 12, padding: '10px 14px' }}>{BINDING[locale]}</p>
            )}
            <div className="space-y-5 text-sm md:text-base leading-relaxed text-slate-600">{children}</div>
          </div>
        </div>
      </main>
      <Footer setFilters={() => {}} />
    </>
  );
}
