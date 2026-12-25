// Страница /onay/[token]: застройщик по ссылке проверяет проект, вводит данные фирмы и отправляет администратору. Публикует администратор.
// Правила общие для страницы и сервера — сервер принимает только то, что прошло эту проверку.
import { normalizeCabinetInput, normalizePhone, MAX_PHOTOS } from './cabinetProject';

export const ONAY_STEPS = [
  { key: 'proje', title: 'Proje' },
  { key: 'daireler', title: 'Daireler ve fiyatlar' },
  { key: 'foto', title: 'Fotoğraflar' },
  { key: 'firma', title: 'Firma ve ruhsat' },
  { key: 'tecrube', title: 'Firmanın tecrübesi (isteğe bağlı)' }, // профиль доверия: lib/firmProfile.js
  { key: 'yayin', title: 'Onayla ve gönder' },
];

// Поля проекта, которые застройщик может поправить на странице
export const PROJECT_KEYS = ['name', 'property_type', 'project_status', 'construction_stage', 'delivery_year', 'delivery_month', 'district', 'neighborhood', 'address', 'latitude', 'longitude', 'block_count', 'floor_count', 'unit_count', 'description', 'amenities', 'features'];
export const PRICE_KEYS = ['layouts', 'down_payment_percent', 'installment_months', 'interest_free', 'contact_phone', 'contact_whatsapp'];
export const APPROVAL_EDIT_KEYS = [...PROJECT_KEYS, ...PRICE_KEYS];

const text = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const digits = (v) => String(v ?? '').replace(/\D/g, '');

// Контрольные цифры: отсекают опечатки и выдуманные номера (что фирма существует, это не доказывает)
export function isValidVKN(v) {
  const d = digits(v);
  if (!/^\d{10}$/.test(d) || /^(\d)\1{9}$/.test(d) || d === '1234567890') return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    const t = (Number(d[i]) + 9 - i) % 10;
    if (t !== 0) sum += (t * 2 ** (9 - i)) % 9 || 9;
  }
  return (10 - (sum % 10)) % 10 === Number(d[9]);
}
export function isValidTCKN(v) {
  const d = digits(v);
  if (!/^[1-9]\d{10}$/.test(d)) return false;
  const n = d.split('').map(Number);
  const odd = n[0] + n[2] + n[4] + n[6] + n[8];
  const even = n[1] + n[3] + n[5] + n[7];
  return ((odd * 7 - even) % 10 + 10) % 10 === n[9] && n.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === n[10];
}

// «2+1\nTek» из старых карточек → «2+1»
export const cleanRooms = (v) => (String(v || '').match(/^\s*(\d\+\d)/) || [])[1] || '';

// Проверка проекта: { data — как сохранить, errors: { поле: текст } }
export function checkEdits(edits = {}) {
  const picked = Object.fromEntries(APPROVAL_EDIT_KEYS.filter((k) => k in edits).map((k) => [k, edits[k]]));
  const { data, errors } = normalizeCabinetInput(picked);
  if (!data.district) errors.district = 'İlçeyi seçin';
  if (!data.neighborhood) errors.neighborhood = 'Mahalleyi yazın';
  if (!data.project_status) errors.project_status = 'Satış durumunu seçin';
  if (!data.delivery_year && !errors.delivery_year) errors.delivery_year = 'Teslim yılını yazın';
  if (!Array.isArray(data.layouts) || !data.layouts.length) errors.layouts = 'En az bir daire tipi ekleyin';
  if (!data.contact_phone) errors.contact_phone = 'Alıcıların arayacağı telefon numarasını yazın';
  if (!Number.isFinite(data.latitude)) { delete data.latitude; delete data.longitude; }
  return { data, errors };
}

export function checkPhotos({ photos = [], consent_media_rights } = {}) {
  const errors = {};
  if (photos.length > MAX_PHOTOS) errors.photos = `En fazla ${MAX_PHOTOS} fotoğraf`;
  if (photos.length && consent_media_rights !== true) errors.consent_media_rights = 'Fotoğrafları yayınlamak için bu onay gerekli';
  return errors;
}

// Данные фирмы, разрешения на строительство и человека
export function checkFirm(form = {}, today = new Date()) {
  const data = {
    company_name: text(form.company_name),
    tax_number: digits(form.tax_number).slice(0, 11),
    approver_name: text(form.approver_name, 120),
    approver_title: text(form.approver_title, 120),
    approver_phone: text(form.approver_phone, 30),
    permit_status: ['var', 'yok'].includes(form.permit_status) ? form.permit_status : null,
    permit_number: null, permit_date: null, permit_authority: null,
  };
  const errors = {};
  if (data.company_name.length < 2) errors.company_name = 'Firma adını yazın';
  if (data.tax_number.length === 11 ? !isValidTCKN(data.tax_number) : !isValidVKN(data.tax_number)) errors.tax_number = 'Numarayı kontrol edin: 10 haneli vergi no (şahıs firmasında 11 haneli TC kimlik no)';
  if (data.approver_name.length < 3) errors.approver_name = 'Adınızı ve soyadınızı yazın';
  if (!data.approver_title) errors.approver_title = 'Görevinizi yazın';
  if (digits(normalizePhone(data.approver_phone)).length < 10) errors.approver_phone = 'Geçerli bir telefon yazın';
  if (!data.permit_status) errors.permit_status = 'Birini seçin';
  if (data.permit_status === 'var') {
    data.permit_number = text(form.permit_number, 60);
    data.permit_authority = text(form.permit_authority, 120);
    data.permit_date = text(form.permit_date, 10);
    if (!/\d/.test(data.permit_number)) errors.permit_number = 'Ruhsat numarasını yazın';
    if (!data.permit_authority) errors.permit_authority = 'Ruhsatı veren belediyeyi yazın';
    const t = Date.parse(data.permit_date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.permit_date) || Number.isNaN(t)) errors.permit_date = 'Ruhsat tarihini seçin';
    else if (t > today.getTime() + 86400000 || t < Date.parse('1990-01-01')) errors.permit_date = 'Tarihi kontrol edin';
  }
  return { data, errors };
}

export function checkConsents(form = {}) {
  const errors = {};
  if (form.consent_authority !== true) errors.consent_authority = 'Yayınlamak için bu onay gerekli';
  if (form.consent_kvkk !== true) errors.consent_kvkk = 'Metni okuduğunuzu işaretleyin';
  return errors;
}

// На каком шаге находится поле с ошибкой
export function stepOfField(f) {
  if (f === 'photos' || f === 'consent_media_rights') return 'foto';
  if (f.startsWith('fp_')) return 'tecrube';
  if (f === 'consent_authority' || f === 'consent_kvkk') return 'yayin';
  if (f === 'konum' || PROJECT_KEYS.includes(f)) return 'proje';
  if (PRICE_KEYS.includes(f) || f.startsWith('layout')) return 'daireler';
  return 'firma';
}
