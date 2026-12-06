// Какие проекты видны на сайте — одно правило для каталога, страницы проекта, sitemap и API.
// - старые справочные карточки (created_via is null) — все, кроме архива;
// - из кабинета и из сборщика (created_via = cabinet / import) — только подтверждённые застройщиком (confirmed)
//   или сверенные нами с первоисточником справочные (reference).
export const PUBLIC_STATUSES = ['confirmed', 'reference'];
export const PUBLIC_OR = `created_via.is.null,listing_status.in.(${PUBLIC_STATUSES.join(',')})`;

export function isPublicRow(p) {
  return Boolean(p) && p.listing_status !== 'archived' && (!p.created_via || PUBLIC_STATUSES.includes(p.listing_status));
}
