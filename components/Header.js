import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import LanguageSwitcher from './LanguageSwitcher';
import { useT } from '../lib/i18n';

const WA = 'https://wa.me/905459418536';
const Icon = ({ d, fill = 'none', size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const HEART = 'M19.5 12.6 12 20l-7.5-7.4a5 5 0 0 1 7.5-6.6 5 5 0 0 1 7.5 6.6z';
const CHAT = 'M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1 1 21 12z';
const CLOSE = 'M6 6l12 12M18 6 6 18';

const favCount = () => {
  try { return JSON.parse(localStorage.getItem('kb-favorites') || '[]').length; } catch { return 0; }
};

export default function Header() {
  const { t } = useT();
  const { asPath } = useRouter();
  const [menu, setMenu] = useState(false);
  const [addOpen, setAddOpen] = useState(false); // окно «Projenizi ekleyin»
  const [favs, setFavs] = useState(0);
  const here = String(asPath || '/').split(/[?#]/)[0];

  useEffect(() => {
    const update = () => setFavs(favCount());
    update();
    window.addEventListener('favorites-updated', update);
    return () => window.removeEventListener('favorites-updated', update);
  }, []);
  useEffect(() => {
    document.body.style.overflow = menu || addOpen ? 'hidden' : '';
    const esc = (e) => { if (e.key === 'Escape') { setMenu(false); setAddOpen(false); } };
    document.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', esc); };
  }, [menu, addOpen]);

  const links = [['/#projeler', t('nav.projects')], ['/nasil-calisir', t('nav.howItWorks')], ['/yabanci-alicilar', t('nav.foreign')]];
  // «Projeler»: на главной — сразу к списку, выбранные фильтры не сбрасываем
  const toList = (e) => {
    const list = here === '/' && document.getElementById('projeler');
    if (list) { e.preventDefault(); setTimeout(() => list.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
  };
  const isHere = (href) => (here === href.split('#')[0] ? 'page' : undefined);
  const openAdd = () => { setMenu(false); setAddOpen(true); };

  return (
    <>
      <header className="hd">
        <div className="hd-in">
          <Link href="/" className="hd-logo">LANSMAN<b>BUL</b></Link>
          <nav className="hd-nav">
            {links.map(([href, label]) => <Link key={href} href={href} onClick={href === '/#projeler' ? toList : undefined} aria-current={isHere(href)}>{label}</Link>)}
          </nav>
          <div className="hd-side">
            <button type="button" className="hd-add" onClick={openAdd}>{t('nav.addProject')}</button>
            <a href={WA} target="_blank" rel="noopener noreferrer" className="hd-ic" title={t('nav.writeWhatsApp')} aria-label={t('nav.writeWhatsApp')}><Icon d={CHAT} /></a>
            <Link href="/favorites" className="hd-ic" title={t('nav.favorites')} aria-label={t('nav.favorites')}>
              <Icon d={HEART} fill={favs > 0 ? 'currentColor' : 'none'} />{favs > 0 && <b>{favs}</b>}
            </Link>
            <LanguageSwitcher />
            <button type="button" className="hd-ic hd-burger" onClick={() => setMenu(true)} aria-label={t('nav.menu')} aria-expanded={menu}><Icon d="M4 7h16M4 12h16M4 17h16" size={22} /></button>
          </div>
        </div>
      </header>

      {menu && (
        <>
          <div className="hd-back" onClick={() => setMenu(false)} />
          <div className="hd-menu" role="dialog" aria-label={t('nav.menu')}>
            <button type="button" className="hd-x" onClick={() => setMenu(false)} aria-label={t('nav.close')}><Icon d={CLOSE} size={22} /></button>
            {links.map(([href, label]) => <Link key={href} href={href} onClick={(e) => { setMenu(false); if (href === '/#projeler') toList(e); }}>{label}</Link>)}
            <Link href="/favorites" onClick={() => setMenu(false)}>{t('nav.favorites')}{favs > 0 && <span>{favs}</span>}</Link>
            <Link href="/gelistirici" onClick={() => setMenu(false)}>{t('nav.developerLogin')}</Link>
            <a href={WA} target="_blank" rel="noopener noreferrer">{t('nav.writeWhatsApp')}</a>
            <button type="button" className="pc-btn" onClick={openAdd}>{t('nav.addProject')}</button>
            <LanguageSwitcher variant="list" onPicked={() => setMenu(false)} />
          </div>
        </>
      )}

      {addOpen && (
        <div className="hd-modal" onClick={() => setAddOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label={t('addModal.title')} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="hd-x" onClick={() => setAddOpen(false)} aria-label={t('nav.close')}><Icon d={CLOSE} size={22} /></button>
            <h3>{t('addModal.title')}</h3>
            <p>{t('addModal.text')}</p>
            <a href="/gelistirici/kayit" className="pc-btn wa">{t('addModal.register')}</a>
            <div>
              <a href="/gelistirici/giris">{t('addModal.login')}</a>
              <a href={`${WA}?text=${encodeURIComponent(t('addModal.waText'))}`} target="_blank" rel="noopener noreferrer">{t('addModal.askWhatsApp')}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
