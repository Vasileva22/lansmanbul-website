import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useT } from '../lib/i18n';

const STATUSES = ['Lansman', 'Devam ediyor', 'Tamamlandı'];

export default function Footer({ setFilters }) {
  const router = useRouter();
  const { t } = useT();
  // Ссылки на районы — только там, где есть проекты (с количеством)
  const [districts, setDistricts] = useState([]);
  useEffect(() => {
    let alive = true;
    fetch('/api/districts').then((r) => r.json()).then((d) => { if (alive) setDistricts(d.districts || []); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  // Каталог с выбранным статусом. На главной фильтр меняется сразу, без перезагрузки.
  const openStatus = (status) => {
    if (setFilters) setFilters((prev) => ({ ...prev, selectedStatuses: [status] }));
    router.push(`/?durum=${encodeURIComponent(status)}`, undefined, { shallow: true });
  };

  return (
    <footer className="ft">
      <div className="ft-in">
        <div className="ft-cols">
          <div>
            <Link href="/" className="ft-logo">LANSMAN<b>BUL</b></Link>
            <p>{t('footer.about')}</p>
          </div>
          <div>
            <h4>{t('footer.projects')}</h4>
            <ul>
              {STATUSES.map((s) => <li key={s}><button type="button" onClick={() => openStatus(s)}>{t(`status.${s}`)}</button></li>)}
              <li><Link href="/nasil-calisir">{t('footer.howItWorks')}</Link></li>
              <li><Link href="/yabanci-alicilar">{t('footer.guide')}</Link></li>
            </ul>
          </div>
          <div>
            {districts.length > 0 && <h4>{t('footer.popularDistricts')}</h4>}
            {districts.length > 0 && <ul>{districts.map((d) => <li key={d.name}><Link href={`/?ilce=${encodeURIComponent(d.name)}`}>{t('footer.districtProjects', { name: d.name, count: d.count })}</Link></li>)}</ul>}
          </div>
          <div>
            <h4>{t('footer.privacyTitle')}</h4>
            <ul>
              <li><Link href="/kullanim-kosullari">{t('footer.terms')}</Link></li>
              <li><Link href="/kisisel-verilerin-korunmasi">{t('footer.kvkk')}</Link></li>
              <li><Link href="/cerez-politikasi">{t('footer.cookiePolicy')}</Link></li>
              <li><Link href="/gizlilik-politikasi">{t('footer.privacy')}</Link></li>
              <li><button type="button" onClick={() => window.dispatchEvent(new Event('lb-open-consent'))}>{t('footer.cookiePrefs')}</button></li>
            </ul>
          </div>
          <div>
            <h4>{t('footer.contact')}</h4>
            <ul>
              <li><a href="tel:+905459418536"><bdi dir="ltr">+90 545 941 85 36</bdi></a></li>
              <li><a href="https://wa.me/905459418536" target="_blank" rel="noopener noreferrer">{t('nav.writeWhatsApp')}</a></li>
              <li><a href="mailto:info@lansmanbul.com">info@lansmanbul.com</a></li>
            </ul>
            <h4>{t('footer.forDevelopers')}</h4>
            <ul>
              <li><Link href="/gelistirici/kayit">{t('nav.addProject')}</Link></li>
              <li><Link href="/gelistirici">{t('nav.developerLogin')}</Link></li>
            </ul>
          </div>
        </div>
        <p className="ft-note">{t('footer.disclaimer')}</p>
      </div>
    </footer>
  );
}
