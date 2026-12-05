import Head from 'next/head';
import Link from 'next/link';
import Header from './Header';
import Footer from './Footer';
import { useT } from '../lib/i18n';

// Общая вёрстка справочных страниц («Nasıl çalışır», «Yabancı alıcılar rehberi»).
// Содержимое — структурой (заголовки, шаги, таблицы, вопросы), тексты на 4 языках в content/pages/*.
const A = ({ href, children }) =>
  href.startsWith('http') ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">{children}</a>
  ) : (
    <Link href={href} className="text-emerald-700 underline">{children}</Link>
  );

function Block({ b }) {
  switch (b.type) {
    case 'p':
      return <p>{b.text}{b.src && <> <A href={b.src.url}>{b.src.label}</A></>}</p>;
    case 'steps':
      return (
        <ol className="info-steps">
          {b.items.map((it, i) => (
            <li key={i}>
              <span className="info-num" aria-hidden="true">{i + 1}</span>
              <div><strong>{it.t}</strong>{it.d && <div className="text-slate-600">{it.d}</div>}</div>
            </li>
          ))}
        </ol>
      );
    case 'cards':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {b.items.map((it, i) => (
            <div key={i} className="rounded-2xl border border-slate-100 p-4" style={{ background: i === 0 ? '#E1F5EE' : '#F8FAF9' }}>
              <div className="font-extrabold text-slate-900 mb-1">{it.t}</div>
              <div className="text-sm text-slate-700 mb-2">{it.d}</div>
              <div className="text-sm text-slate-500">{it.s}</div>
            </div>
          ))}
        </div>
      );
    case 'list':
      return (
        <ul className="list-disc pl-6 space-y-2">
          {b.items.map((it, i) => <li key={i}>{it.t && <strong>{it.t} </strong>}{it.d}{it.src && <> (<A href={it.src.url}>{it.src.label}</A>)</>}</li>)}
        </ul>
      );
    case 'table':
      return (
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-sm">
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className={i % 2 ? 'bg-slate-50' : 'bg-white'}>
                  <th scope="row" className="text-start align-top font-bold text-slate-800 p-3" style={{ width: '38%' }}>{r[0]}</th>
                  <td className="align-top text-slate-600 p-3">{r[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {b.src && <div className="text-xs text-slate-400 px-3 py-2"><A href={b.src.url}>{b.src.label}</A></div>}
        </div>
      );
    case 'faq':
      return (
        <div className="flex flex-col gap-2">
          {b.items.map((it, i) => (
            <details key={i} className="info-faq rounded-xl border border-slate-100 bg-white">
              <summary className="font-bold text-slate-800 p-4 cursor-pointer">{it.q}</summary>
              <div className="px-4 pb-4 text-slate-600">
                {it.a}
                {it.link && <> <A href={it.link.href}>{it.link.label}</A></>}
              </div>
            </details>
          ))}
        </div>
      );
    case 'note':
      return <p className="text-sm rounded-xl p-4" style={{ background: '#FFF7E6', color: '#7A4B00' }}>{b.text}</p>;
    case 'cta':
      return (
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href={b.href} className="inline-block font-extrabold rounded-xl px-6 py-3" style={{ background: '#0F6E56', color: '#fff' }}>{b.label}</Link>
        </div>
      );
    default:
      return null;
  }
}

export default function InfoPage({ content }) {
  const { locale } = useT();
  const c = content[locale] || content.tr;
  return (
    <>
      <Head>
        <title>{`${c.title} | LansmanBul`}</title>
        <meta name="description" content={c.description} />
      </Head>
      <Header setFilters={() => {}} />
      <main className="bg-slate-50 min-h-screen pt-6 md:pt-10 pb-16 text-slate-800 antialiased">
        <div className="max-w-3xl mx-auto px-4 md:px-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-10">
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 mb-2">{c.title}</h1>
            <p className="text-slate-500 mb-6">{c.subtitle}</p>
            <div className="flex flex-col gap-8 text-sm md:text-base leading-relaxed text-slate-700">
              {c.sections.map((s, i) => (
                <section key={i} id={s.id} className="flex flex-col gap-3">
                  {s.h && <h2 className="text-lg md:text-xl font-extrabold text-slate-900">{s.h}</h2>}
                  {s.blocks.map((b, j) => <Block key={j} b={b} />)}
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer setFilters={() => {}} />
      <style jsx global>{`
        .info-steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
        .info-steps li { display: flex; gap: 12px; align-items: flex-start; }
        .info-num { flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; background: #0F6E56; color: #fff; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; }
        .info-faq summary { list-style: none; }
        .info-faq summary::-webkit-details-marker { display: none; }
        .info-faq summary::after { content: '+'; float: inline-end; color: #0F6E56; font-weight: 800; }
        .info-faq[open] summary::after { content: '–'; }
      `}</style>
    </>
  );
}
