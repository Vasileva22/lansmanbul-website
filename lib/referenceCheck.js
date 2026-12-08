// Что нужно, чтобы черновик из сборщика стал справочной карточкой на сайте:
// факты сверены с источником — сайт застройщика, новость, реестр или объявление самого застройщика на портале.
// Ссылка на источник хранится только в админке, покупателям не показывается.
const PORTALS = /(^|\.)(sahibinden\.com|emlakjet\.com|hepsiemlak\.com|zingat\.com|projedefirsat\.com)$/i;

function hostOf(url) {
  try { return new URL(String(url || '')).hostname; } catch { return ''; }
}
export const isPortalSource = (url) => PORTALS.test(hostOf(url));
export const hasSource = (url) => /^https?:$/.test((() => { try { return new URL(String(url || '')).protocol; } catch { return ''; } })()) && Boolean(hostOf(url));

export function referenceProblems(p) {
  const out = [];
  if (!String(p?.name || '').trim()) out.push('название');
  if (!String(p?.district || '').trim()) out.push('район');
  if (!String(p?.neighborhood || '').trim()) out.push('квартал (mahalle)');
  if (!hasSource(p?.source_url)) out.push('ссылка на источник');
  return out;
}
