// Профиль доверия к застройщику: лицензия (yapı müteahhitliği yetki belgesi), год основания, сданные проекты.
// Правила общие для страницы /onay, кабинета, админки и сервера.
// Фирма присылает data → администратор сверяет документы → покупатели видят только published.
export const TOP_DAYS = 30; // за проверенный профиль проект стоит в начале «Önerilen»
export const MAX_DONE = 10; // сданных проектов в профиле

export const emptyDone = () => ({ name: '', place: '', year: '', units: '', doc: '' });
export const emptyProfile = () => ({ license_no: '', license_doc: '', founded_year: '', projects: [emptyDone()] });

const text = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const int = (v) => { const d = String(v ?? '').replace(/\D/g, '').slice(0, 5); return d ? Number(d) : null; };

const doneFilled = (p) => Boolean(p && [p.name, p.place, p.year, p.units, p.doc].some((v) => String(v ?? '').trim()));

// Фирма ничего не написала — раздел необязательный, пропускаем
export function isProfileEmpty(profile) {
  const p = profile || {};
  return ![p.license_no, p.license_doc, p.founded_year].some((v) => String(v ?? '').trim()) && !(Array.isArray(p.projects) ? p.projects : []).some(doneFilled);
}

// { data — как хранить, errors: { поле: текст } }. docOk(path) — проверка пути файла на сервере.
export function checkProfile(profile, { docOk = () => true, today = new Date() } = {}) {
  const p = profile || {};
  const errors = {};
  const doc = (v) => (typeof v === 'string' && v && docOk(v) ? v : null);
  const thisYear = today.getFullYear();
  const data = { license_no: text(p.license_no, 40), license_doc: doc(p.license_doc), founded_year: int(p.founded_year), projects: [] };
  if (data.license_no.replace(/\D/g, '').length < 6) errors.fp_license_no = 'Yetki belgesi numarasını yazın';
  if (data.founded_year && (data.founded_year < 1900 || data.founded_year > thisYear)) errors.fp_founded_year = 'Yılı kontrol edin';
  (Array.isArray(p.projects) ? p.projects : []).slice(0, MAX_DONE).forEach((x, i) => {
    if (!doneFilled(x)) return;
    const row = { name: text(x.name, 80), place: text(x.place, 80), year: int(x.year), units: int(x.units), doc: doc(x.doc) };
    if (row.name.length < 2 || !row.place) errors[`fp_done_${i}`] = 'Proje adını ve yerini yazın';
    else if (!row.year || row.year < 1950 || row.year > thisYear) errors[`fp_done_${i}`] = 'Teslim yılını kontrol edin';
    data.projects.push(row);
  });
  return { data, errors };
}

// Что увидит покупатель: только то, что администратор отметил проверенным. Без лицензии профиля нет.
// checks: { license: true, license_group: 'F', founded: true, projects: [true, false, …] } — по порядку data.projects
export function buildPublished(data, checks = {}) {
  if (!data?.license_no || checks.license !== true) return null;
  const group = String(checks.license_group || '').trim().toUpperCase().slice(0, 2);
  return {
    license: { no: data.license_no, group: /^[A-H]1?$/.test(group) ? group : null },
    founded_year: checks.founded === true ? data.founded_year || null : null,
    projects: (data.projects || []).filter((_, i) => checks.projects?.[i] === true)
      .map(({ name, place, year, units }) => ({ name, place, year, units }))
      .sort((a, b) => (b.year || 0) - (a.year || 0)),
  };
}

export const topActive = (until, now = new Date()) => Boolean(until) && new Date(until) > now;
