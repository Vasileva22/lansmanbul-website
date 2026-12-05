import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { fetchProjectsByIds } from '../lib/projects';

const FAV_KEY = 'kb-favorites';
const readFavs = () => {
  try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]').map(Number).filter(Boolean); } catch { return []; }
};
const parseIds = (v) => String(v || '').split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 50);

// Избранное хранится в этом браузере (без регистрации).
// Список можно отправить ссылкой /favorites?ids=1,2,3 — у получателя он открывается как «Size gönderilen projeler».
export default function FavoritesPage() {
  const router = useRouter();
  const sharedIds = router.isReady ? parseIds(router.query.ids) : [];
  const isShared = sharedIds.length > 0;

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [added, setAdded] = useState(false);

  const load = useCallback(async () => {
    if (typeof window === 'undefined' || !router.isReady) return;
    const ids = isShared ? sharedIds : readFavs();
    if (!ids.length) { setItems([]); setIsLoading(false); return; }

    // 1) мгновенно — из каталога, который уже открывали
    try {
      const cached = JSON.parse(sessionStorage.getItem('lb-catalog') || '[]');
      const fromCache = ids.map((id) => cached.find((p) => p.id === id)).filter(Boolean);
      if (fromCache.length) { setItems(fromCache); setIsLoading(false); }
    } catch { /* нет кэша */ }

    // 2) свежие данные из базы, в том же порядке
    try {
      const data = await fetchProjectsByIds(ids);
      const order = new Map(ids.map((id, i) => [id, i]));
      setItems(data.sort((x, y) => (order.get(x.id) ?? 0) - (order.get(y.id) ?? 0)));
    } catch (err) {
      console.error('Favorites load error:', err);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, router.query.ids]);

  useEffect(() => {
    load();
    if (isShared) return undefined;
    window.addEventListener('favorites-updated', load);
    return () => window.removeEventListener('favorites-updated', load);
  }, [load, isShared]);

  const shareUrl = typeof window !== 'undefined' && items.length
    ? `${window.location.origin}/favorites?ids=${items.map((p) => p.id).join(',')}`
    : '';
  const waText = `LansmanBul'da beğendiğim projeler: ${shareUrl}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* старые браузеры: просто ничего */ }
  };

  const addAll = () => {
    const merged = Array.from(new Set([...readFavs(), ...items.map((p) => p.id)]));
    localStorage.setItem(FAV_KEY, JSON.stringify(merged));
    window.dispatchEvent(new Event('favorites-updated'));
    setAdded(true);
  };

  const title = isShared ? 'Size gönderilen projeler' : 'Favorilerim';
  const count = items.length;

  return (
    <>
      <Head>
        <title>{`${title} | LansmanBul`}</title>
        <meta name="description" content="Kaydettiğiniz yeni konut projeleri" />
        <meta name="robots" content="noindex" />
      </Head>

      <Header setFilters={() => {}} />

      <main className="bg-slate-50 min-h-screen pt-6 md:pt-10 pb-16 text-slate-800 antialiased">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6">
          <Link href="/" className="text-sm font-bold text-[#0F6E56] hover:text-[#04342C]">← Kataloğa dön</Link>

          <div className="mt-3 mb-5 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">{title}</h1>
              {!isLoading && count > 0 && <p className="text-sm text-slate-500 mt-1">{count} proje</p>}
            </div>

            {!isLoading && count > 0 && !isShared && (
              <div className="grid grid-cols-2 gap-2 md:w-[420px]">
                <a href={`https://wa.me/?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer"
                  className="min-h-[44px] rounded-xl bg-[#25D366] text-white font-extrabold text-sm flex items-center justify-center hover:opacity-90">
                  WhatsApp&apos;ta paylaş
                </a>
                <button type="button" onClick={copy}
                  className="min-h-[44px] rounded-xl border-[1.5px] border-[#04342C] bg-white text-[#04342C] font-extrabold text-sm hover:bg-slate-50">
                  {copied ? 'Kopyalandı ✓' : 'Linki kopyala'}
                </button>
              </div>
            )}
            {!isLoading && count > 0 && isShared && (
              <button type="button" onClick={addAll} disabled={added}
                className="min-h-[44px] px-5 rounded-xl bg-[#04342C] text-white font-extrabold text-sm disabled:opacity-60 md:w-auto">
                {added ? 'Favorilerinize eklendi ✓' : 'Hepsini favorilerime ekle'}
              </button>
            )}
          </div>

          {!isLoading && count > 0 && !isShared && (
            <p className="mb-6 rounded-xl bg-[#E1F5EE] text-[#085041] text-[13px] leading-relaxed px-4 py-3 max-w-3xl">
              Favoriler bu cihazda saklanır. Eşinize göndermek veya başka cihazda açmak için listeyi paylaşın — üyelik gerekmez.
            </p>
          )}

          {isLoading ? (
            <div className="flex justify-center items-center py-24 text-slate-400">
              <span className="animate-pulse">Projeler yükleniyor…</span>
            </div>
          ) : count > 0 ? (
            /* обёртки — чтобы карточки получили те же стили, что в каталоге */
            <section id="custom-catalog-search" style={{ padding: 0, background: 'none' }}>
              <div id="catalog-content-wrapper" className="full-width" style={{ padding: 0 }}>
                <div id="catalog-list" className="grid-layout">
                  {items.map((property) => (
                    <PropertyCard key={property.id} property={property} onImageClick={null} />
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm max-w-lg mx-auto px-6">
              <svg className="mx-auto mb-4" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2" aria-hidden="true">
                <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
              </svg>
              <h2 className="text-lg font-bold text-slate-900 mb-2">
                {isShared ? 'Bu listedeki projeler artık yayında değil' : 'Henüz favori proje eklemediniz'}
              </h2>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                Beğendiğiniz projeleri kaydetmek için kartlardaki kalp simgesine dokunun.
              </p>
              <Link href="/" className="px-6 py-3 bg-[#0F6E56] hover:bg-[#04342C] text-white rounded-xl font-bold transition inline-block">
                Projeleri keşfet
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer setFilters={() => {}} />
    </>
  );
}
