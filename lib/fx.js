// Сервер: курс доллара для порогов ВНЖ/гражданства.
// Берём из таблицы currency_rates; если курс старше суток — обновляем с сайта ЦБ Турции (TCMB).
import { getSupabaseAdmin } from './supabaseAdmin';

const DAY = 24 * 3600 * 1000;
let memo = null; // кэш на время жизни функции

export const CITIZENSHIP_USD = 400000; // гражданство через покупку недвижимости
export const RESIDENCE_USD = 200000; // ВНЖ через недвижимость в мегаполисах (Ankara — büyükşehir)

async function fetchTcmbUsd() {
  const r = await fetch('https://www.tcmb.gov.tr/kurlar/today.xml', { headers: { 'User-Agent': 'LansmanBul/1.0' } });
  if (!r.ok) throw new Error(`TCMB ${r.status}`);
  const xml = await r.text();
  const block = xml.match(/<Currency[^>]*CurrencyCode="USD"[\s\S]*?<\/Currency>/);
  const sell = block?.[0].match(/<ForexSelling>([\d.]+)<\/ForexSelling>/);
  const rate = sell ? Number(sell[1]) : NaN;
  if (!Number.isFinite(rate) || rate < 10 || rate > 1000) throw new Error('TCMB: kur okunamadı');
  return rate;
}

export async function getUsdRate() {
  if (memo && Date.now() - memo.at < 3600 * 1000) return memo;
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from('currency_rates').select('rate, updated_at').eq('currency', 'USD').maybeSingle();
  let rate = Number(data?.rate) || null;
  let updatedAt = data?.updated_at || null;
  const stale = !updatedAt || Date.now() - new Date(updatedAt).getTime() > DAY;
  if (stale) {
    try {
      rate = await fetchTcmbUsd();
      updatedAt = new Date().toISOString();
      await supabase.from('currency_rates').update({ rate, updated_at: updatedAt }).eq('currency', 'USD');
    } catch {
      // ЦБ недоступен — работаем со старым курсом, но помечаем дату
    }
  }
  memo = { rate, updatedAt, at: Date.now() };
  return memo;
}

// ── Кварталы, закрытые для ВНЖ иностранцев (Göç İdaresi, таблица closed_mahalles) ──
// Закрытие касается регистрации адреса / ВНЖ. Купить квартиру и получить гражданство там можно.
let closedMemo = null;

// "YUKARIYURTÇU MAHALLESİ" / "Yukarıyurtçu Mah." → "yukarıyurtçu"
export function normMahalle(v) {
  return String(v || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+(mahallesi|mahalesi|mah\.?|mh\.?)\s*$/u, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Map: район (нормализованный) → Set кварталов; '*' — закрыт весь район
export async function getClosedMahalles(city = 'Ankara') {
  if (closedMemo && Date.now() - closedMemo.at < 3600 * 1000) return closedMemo.map;
  const { data } = await getSupabaseAdmin().from('closed_mahalles').select('district, mahalle').ilike('city', city);
  const map = {};
  for (const r of data || []) {
    const d = normMahalle(r.district);
    const m = normMahalle(r.mahalle);
    (map[d] ||= new Set()).add(m === 'tüm mahalleler' ? '*' : m);
  }
  closedMemo = { map, at: Date.now() };
  return map;
}

// 'closed' — квартал закрыт; 'open' — точно открыт; 'unknown' — в районе есть закрытые кварталы, а наш квартал не указан
export function residenceZone(row, closedMap) {
  if (!closedMap) return 'unknown';
  const set = closedMap[normMahalle(row.district)];
  if (!set) return 'open';
  if (set.has('*')) return 'closed';
  const m = normMahalle(row.neighborhood || row.mahalle);
  if (!m || m === normMahalle(row.district)) return 'unknown';
  return set.has(m) ? 'closed' : 'open';
}

// Какие типы квартир проходят порог (по ценам планировок)
function roomsFrom(row, minTl) {
  const out = new Set();
  for (const l of Array.isArray(row.layouts) ? row.layouts : []) {
    const price = Number(String(l?.price ?? '').replace(/\D/g, '')) || 0;
    const room = String(l?.rooms || '').split(/[-–\s]/)[0].trim();
    if (room && price >= minTl) out.add(room);
  }
  return [...out];
}

const NEAR = 1.1; // цена выше порога меньше чем на 10% — оценка эксперта может не дотянуть

// Что можно честно сказать иностранцу о проекте. Считается по самой ДОРОГОЙ планировке:
// проект подходит, если в нём есть квартиры от порога. Для справочных карточек цен не раскрываем — только да/нет.
export function foreignInfo(row, rate, closedMap) {
  const maxPrice = Number(row.price_max || row.price_min) || null;
  const zone = residenceZone(row, closedMap);
  const base = { residenceZone: zone, citizenship: null, residence: null };
  if (!rate || !maxPrice) return base;
  const cit = CITIZENSHIP_USD * rate;
  const res = RESIDENCE_USD * rate;
  return {
    ...base,
    citizenship: maxPrice >= cit,
    // ВНЖ: цена проходит И квартал не закрыт
    residence: maxPrice >= res && zone !== 'closed',
    residencePriceOk: maxPrice >= res,
    citizenshipNear: maxPrice >= cit && maxPrice < cit * NEAR,
    residenceNear: maxPrice >= res && maxPrice < res * NEAR,
    citizenshipRooms: roomsFrom(row, cit),
    residenceRooms: roomsFrom(row, res),
  };
}
