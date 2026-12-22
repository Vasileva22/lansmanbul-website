// Где покупатель был в каталоге: адрес с фильтрами и номер страницы (на время вкладки).
// Нужно, чтобы «назад» возвращало в ту же подборку, а не в начало каталога.
const KEY = 'lb-catalog-place';

// Кнопка «Назад» браузера: только тогда возвращаем страницу списка. По логотипу или ссылке каталог открывается сначала.
let backAt = 0;
if (typeof window !== 'undefined') window.addEventListener('popstate', () => { backAt = Date.now(); });

const clean = (asPath) => {
  const [path, query = ''] = String(asPath || '/').split('#')[0].split('?');
  const q = new URLSearchParams(query);
  q.delete('scrollto');
  const s = q.toString();
  return s ? `${path}?${s}` : path;
};

export function savePlace(asPath, page, y = 0) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ path: clean(asPath), page, y })); } catch { /* приватный режим */ }
}

function readPlace() {
  try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch { return null; }
}

// Страница списка и прокрутка, если покупатель вернулся в ту же подборку кнопкой «Назад»
export function returnedPlace(asPath) {
  const back = Date.now() - backAt < 5000;
  backAt = 0;
  const place = back ? readPlace() : null;
  return place && place.path === clean(asPath) ? { page: Number(place.page) || 1, y: Number(place.y) || 0 } : null;
}

// Ссылка «вернуться в каталог» к карточке проекта
export function backToCatalogHref(projectId) {
  const path = readPlace()?.path || '/';
  return `${path}${path.includes('?') ? '&' : '?'}scrollto=${projectId}`;
}
