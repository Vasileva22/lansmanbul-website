// Тексты застройщиков (название, описание) попадают в HTML — обезвреживаем их перед вставкой.

// Для <script type="application/ld+json">: «</script>» внутри текста не должен закрыть тег
export const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');

// Для подсказок Яндекс.Карт: они выводят строку как HTML
export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
