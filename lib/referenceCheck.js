// Что нужно, чтобы черновик из сборщика стал справочной карточкой на сайте:
// факты сверены с первоисточником (сайт застройщика, новости, реестр) — не с порталом объявлений.
const PORTALS = /(^|\.)(sahibinden\.com|emlakjet\.com|hepsiemlak\.com|zingat\.com|projedefirsat\.com)$/i;

export function isPrimarySource(url) {
  try {
    const host = new URL(String(url || '')).hostname;
    return Boolean(host) && !PORTALS.test(host);
  } catch {
    return false;
  }
}

export function referenceProblems(p) {
  const out = [];
  if (!String(p?.name || '').trim()) out.push('название');
  if (!String(p?.district || '').trim()) out.push('район');
  if (!String(p?.neighborhood || '').trim()) out.push('квартал (mahalle)');
  if (!isPrimarySource(p?.source_url)) out.push('ссылка на первоисточник (сайт застройщика или новость, не sahibinden/emlakjet)');
  return out;
}
