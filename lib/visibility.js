// Какие проекты видны на сайте — одно правило для каталога, страницы проекта, sitemap и API.
// - старые справочные карточки (created_via is null) — все, кроме архива;
// - из кабинета и из сборщика (created_via = cabinet / import) — только подтверждённые застройщиком (confirmed)
//   или сверенные нами с первоисточником справочные (reference).
export const PUBLIC_STATUSES = ['confirmed', 'reference'];
// ВРЕМЕННАЯ ВЕТКА: закрытый предпросмотр заполненного каталога
const SHOW = process.env.VERCEL_ENV === 'production' ? '' : ',id.in.(333,334,337,338,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,367,368,369,370,371,372,373,374,380,381,382,386,389,390,391,392,393,395,396,398,401,403,404,405,406,407,408,409,414,417,418,419,420,421,422,425,426,427,428,429,430,432,433,434,435,438,443,444,445,446)';
export const PUBLIC_OR = `created_via.is.null,listing_status.in.(${PUBLIC_STATUSES.join(',')})${SHOW}`;

export function isPublicRow(p) {
  return Boolean(p) && p.listing_status !== 'archived' && (!p.created_via || PUBLIC_STATUSES.includes(p.listing_status));
}
