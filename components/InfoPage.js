import Head from 'next/head';
import Link from 'next/link';
import Header from './Header';
import Footer from './Footer';
import { useT } from '../lib/i18n';
import { jsonLd } from '../lib/safeHtml';

// Общая вёрстка справочных страниц («Nasıl çalışır», «Yabancı alıcılar rehberi»).
// Содержимое — структурой (заголовки, шаги, таблицы, вопросы), тексты на 4 языках в content/pages/*. Стили — .ip в styles/site.css.
const A = ({ href, children }) => (href.startsWith('http')
  ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
  : <Link href={href}>{children}</Link>);

const SOURCE = { tr: 'Kaynak', en: 'Source', ru: 'Источник', ar: 'المصدر' };
const Src = ({ src, label }) => (src ? <span className="ip-src">{label}: <A href={src.url}>{src.label}</A></span> : null);

function Block({ b, src }) {
  switch (b.type) {
    case 'p':
      return <p>{b.text} <Src src={b.src} label={src} /></p>;
    case 'steps':
      return <ol className="ip-steps">{b.items.map((it, i) => <li key={i}><div><b>{it.t}</b>{it.d && <span>{it.d}</span>}</div></li>)}</ol>;
    case 'cards':
      return <div className="ip-cards">{b.items.map((it, i) => <div key={i}><b>{it.t}</b><p>{it.d}</p><p>{it.s}</p></div>)}</div>;
    case 'list':
      return <ul className="ip-list">{b.items.map((it, i) => <li key={i}>{it.t && <b>{it.t} </b>}{it.d} <Src src={it.src} label={src} /></li>)}</ul>;
    case 'table':
      return (
        <div>
          <table className="ip-table"><tbody>{b.rows.map((r, i) => <tr key={i}><th scope="row">{r[0]}</th><td>{r[1]}</td></tr>)}</tbody></table>
          <Src src={b.src} label={src} />
        </div>
      );
    case 'faq':
      return (
        <div className="ip-qg">
          {b.h && <h3>{b.h}</h3>}
          {b.items.map((it, i) => (
            <details key={i} className="ip-q">
              <summary>{it.q}</summary>
              <div className="ip-a">
                {[].concat(it.a).map((x, j) => <p key={j}>{x}</p>)}
                {it.link && <p><A href={it.link.href}>{it.link.label}</A></p>}
                {it.src && <p><Src src={it.src} label={src} /></p>}
              </div>
            </details>
          ))}
        </div>
      );
    case 'note':
      return <p className="ip-note">{b.text}</p>;
    case 'cta':
      return <Link href={b.href} className="ip-cta">{b.label}</Link>;
    default:
      return null;
  }
}

export default function InfoPage({ content }) {
  const { locale } = useT();
  const c = content[locale] || content.tr;
  // Вопросы и ответы отдаём Google в понятном ему виде
  const faq = c.sections.flatMap((s) => s.blocks.filter((b) => b.type === 'faq').flatMap((b) => b.items));
  return (
    <>
      <Head>
        <title>{`${c.title} | LansmanBul`}</title>
        <meta name="description" content={c.description} />
        {faq.length > 0 && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
            '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: locale,
            mainEntity: faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: [].concat(x.a).join(' ') } })),
          }) }} />
        )}
      </Head>
      <Header setFilters={() => {}} />
      <main className="ip">
        <div className="ip-hero"><div><h1>{c.title}</h1><p>{c.subtitle}</p></div></div>
        <div className="ip-body">
          {c.sections.map((s, i) => (
            <section key={i} id={s.id} className="ip-sec">
              {s.h && <h2>{s.h}</h2>}
              <div>{s.blocks.map((b, j) => <Block key={j} b={b} src={SOURCE[locale] || SOURCE.tr} />)}</div>
            </section>
          ))}
        </div>
      </main>
      <Footer setFilters={() => {}} />
    </>
  );
}
