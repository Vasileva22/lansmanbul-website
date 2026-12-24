// «KOCALAR BAŞKA ANKARA» → «Kocalar Başka Ankara»: названия из открытых источников часто набраны заглавными.
// Трогаем только справочные карточки: у подтверждённых проектов название пишет сама фирма.
const ENGLISH = new Set(['PRIME', 'LIFE', 'CITY', 'PREMIUM', 'RESIDENCE', 'MODERN PRIME', 'VISION', 'VIEW', 'HILLS', 'SKYLINE', 'POINT', 'WIN', 'ICON']);

export function prettyName(name) {
  const s = String(name || '').trim();
  const letters = s.replace(/[^\p{L}]/gu, '');
  if (letters.length < 5 || s !== s.toLocaleUpperCase('tr-TR') && s !== s.toUpperCase()) return s;
  return s.split(/(\s+)/).map((w) => {
    if (!/\p{L}/u.test(w) || w.replace(/[^\p{L}]/gu, '').length <= 3) return w; // FKN, VIP, 2 — как есть
    const loc = ENGLISH.has(w) ? 'en-US' : 'tr-TR';
    return w.charAt(0) + w.slice(1).toLocaleLowerCase(loc);
  }).join('');
}
