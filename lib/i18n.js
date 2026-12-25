// Переводы интерфейса. Турецкий — основной язык и запасной для любого ключа.
// Описания и тексты застройщиков не переводим (их условия должны оставаться в оригинале).
import { useRouter } from 'next/router';
import { catalogTr, catalogEn, catalogRu, catalogAr, detailTr, detailEn, detailRu, detailAr, nearbyDicts, payDicts } from './i18nCatalog';
import { firmDicts } from './i18nFirm';

export const LOCALES = ['tr', 'en', 'ru', 'ar'];
export const DEFAULT_LOCALE = 'tr';
export const LOCALE_NAMES = { tr: 'Türkçe', en: 'English', ru: 'Русский', ar: 'العربية' };
export const LOCALE_SHORT = { tr: 'TR', en: 'EN', ru: 'RU', ar: 'AR' };
export const isRtl = (locale) => locale === 'ar';
// Локаль для дат и чисел (toLocaleDateString / Intl)
export const DATE_LOCALE = { tr: 'tr-TR', en: 'en-GB', ru: 'ru-RU', ar: 'ar' };

const tr = {
  nav: {
    howItWorks: 'Nasıl çalışır',
    projects: 'Projeler',
    about: 'Hakkımızda',
    foreign: 'Yabancı alıcılar',
    addProject: 'Projenizi ücretsiz ekleyin',
    favorites: 'Favorilerim',
    developerLogin: 'Firma girişi',
    writeWhatsApp: "WhatsApp'tan yazın",
    language: 'Dil',
    menu: 'Menü',
    close: 'Kapat',
  },
  status: { Lansman: 'Lansman', 'Devam ediyor': 'Devam ediyor', 'Tamamlandı': 'Tamamlandı' },
  addModal: {
    title: "Projenizi LansmanBul'a ücretsiz ekleyin",
    text: 'Müteahhit veya inşaat firması yetkilisiyseniz, projenizi fotoğraf, fiyat ve planlarla ücretsiz olarak yayınlayabilirsiniz. Onaylı projeler listede öne çıkar.',
    register: 'Ücretsiz kayıt ol',
    login: 'Giriş yap',
    askWhatsApp: 'WhatsApp ile sorun',
    waText: "Merhaba, projemizi LansmanBul'a eklemek istiyoruz.",
  },
  footer: {
    allProjects: 'Tüm projeler',
    order: 'Sıralama ölçütleri',
    howItWorks: 'Nasıl çalışır / SSS',
    guide: 'Yabancı alıcılar rehberi',
    about: "Ankara'daki yeni konut projelerini tek yerde toplayan, onaylı projeleri öne çıkaran bilgi platformu.",
    projects: 'Projeler',
    popularDistricts: 'Popüler ilçeler',
    districtProjects: '{name} projeleri ({count})',
    forDevelopers: 'Müteahhitler için',
    privacyTitle: 'Gizlilik ve Kullanım',
    terms: 'Kullanım koşulları',
    kvkk: 'Kişisel Verilerin Korunması',
    cookiePolicy: 'Çerez Politikası',
    privacy: 'Gizlilik politikası',
    cookiePrefs: 'Çerez tercihleri',
    contact: 'İletişim',
    contactUs: 'Bize Ulaşın',
    disclaimer: '© 2026 lansmanbul.com | Tüm hakları saklıdır. LansmanBul bir yeni konut bilgi platformudur. Web sitemizde yer alan bilgiler bilgilendirme amaçlıdır; yatırım tavsiyesi veya resmi teklif niteliği taşımaz. Fiyat ve proje bilgileri inşaat firmalarına aittir; satın alma öncesinde firmadan teyit ediniz.',
    legalNote: 'Yasal metinlerin geçerli sürümü Türkçedir.',
  },
  cookie: {
    title: 'Çerezler',
    text: "Ziyaret istatistikleri için Google Analytics'i yalnızca izninizle kullanırız. Reklam çerezi yok.",
    policy: 'Çerez Politikası',
    reject: 'Reddet',
    accept: 'Kabul et',
    aria: 'Çerez tercihleri',
  },
  fav: {
    back: '← Kataloğa dön',
    title: 'Favorilerim',
    sharedTitle: 'Size gönderilen projeler',
    count: '{n} proje',
    shareWa: "WhatsApp'ta paylaş",
    copy: 'Linki kopyala',
    copied: 'Kopyalandı ✓',
    addAll: 'Hepsini favorilerime ekle',
    added: 'Favorilerinize eklendi ✓',
    note: 'Favoriler bu cihazda saklanır. Eşinize göndermek veya başka cihazda açmak için listeyi paylaşın — üyelik gerekmez.',
    loading: 'Projeler yükleniyor…',
    emptyTitle: 'Henüz favori proje eklemediniz',
    sharedEmptyTitle: 'Bu listedeki projeler artık yayında değil',
    emptyText: 'Beğendiğiniz projeleri kaydetmek için kartlardaki kalp simgesine dokunun.',
    explore: 'Projeleri keşfet',
    waText: "LansmanBul'da beğendiğim projeler: {url}",
    metaDescription: 'Kaydettiğiniz yeni konut projeleri',
  },
};

const en = {
  nav: {
    howItWorks: 'How it works',
    projects: 'Projects',
    about: 'About us',
    foreign: 'Foreign buyers',
    addProject: 'List your project for free',
    favorites: 'Favourites',
    developerLogin: 'Developer login',
    writeWhatsApp: 'Message us on WhatsApp',
    language: 'Language',
    menu: 'Menu',
    close: 'Close',
  },
  status: { Lansman: 'Pre-launch', 'Devam ediyor': 'Under construction', 'Tamamlandı': 'Completed' },
  addModal: {
    title: 'List your project on LansmanBul for free',
    text: 'If you are the developer or an authorised representative of a housing project, you can publish it for free with photos, prices and floor plans. Verified projects are shown first.',
    register: 'Sign up for free',
    login: 'Log in',
    askWhatsApp: 'Ask on WhatsApp',
    waText: "Hello, we would like to add our project to LansmanBul.",
  },
  footer: {
    allProjects: 'All projects',
    order: 'How projects are ordered',
    howItWorks: 'How it works / FAQ',
    guide: 'Guide for foreign buyers',
    about: 'An information platform that brings together new-build housing projects in Ankara and puts verified projects first.',
    projects: 'Projects',
    popularDistricts: 'Popular districts',
    districtProjects: '{name} projects ({count})',
    forDevelopers: 'For developers',
    privacyTitle: 'Privacy & terms',
    terms: 'Terms of use',
    kvkk: 'Personal data protection (KVKK)',
    cookiePolicy: 'Cookie policy',
    privacy: 'Privacy policy',
    cookiePrefs: 'Cookie settings',
    contact: 'Contact',
    contactUs: 'Contact us',
    disclaimer: '© 2026 lansmanbul.com | All rights reserved. LansmanBul is an information platform for new-build housing. Information on this website is for general information only and is not investment advice or an official offer. Prices and project details belong to the developers; please confirm them with the developer before buying.',
    legalNote: 'The Turkish version of the legal texts is the binding one.',
  },
  cookie: {
    title: 'Cookies',
    text: 'We use Google Analytics for visit statistics only with your consent. No advertising cookies.',
    policy: 'Cookie policy',
    reject: 'Decline',
    accept: 'Accept',
    aria: 'Cookie settings',
  },
  fav: {
    back: '← Back to catalogue',
    title: 'Favourites',
    sharedTitle: 'Projects shared with you',
    count: '{n} projects',
    shareWa: 'Share on WhatsApp',
    copy: 'Copy link',
    copied: 'Copied ✓',
    addAll: 'Add all to my favourites',
    added: 'Added to your favourites ✓',
    note: 'Favourites are saved on this device. Share the list to send it to your partner or open it on another device — no sign-up needed.',
    loading: 'Loading projects…',
    emptyTitle: 'You have no favourite projects yet',
    sharedEmptyTitle: 'The projects in this list are no longer published',
    emptyText: 'Tap the heart icon on a card to save a project.',
    explore: 'Explore projects',
    waText: 'Projects I liked on LansmanBul: {url}',
    metaDescription: 'Your saved new-build projects',
  },
};

const ru = {
  nav: {
    howItWorks: 'Как это работает',
    projects: 'Проекты',
    about: 'О нас',
    foreign: 'Иностранцам',
    addProject: 'Добавить проект бесплатно',
    favorites: 'Избранное',
    developerLogin: 'Вход для застройщиков',
    writeWhatsApp: 'Написать в WhatsApp',
    language: 'Язык',
    menu: 'Меню',
    close: 'Закрыть',
  },
  status: { Lansman: 'Старт продаж', 'Devam ediyor': 'Строится', 'Tamamlandı': 'Сдан' },
  addModal: {
    title: 'Добавьте свой проект на LansmanBul бесплатно',
    text: 'Если вы застройщик или представитель жилого проекта, вы можете бесплатно опубликовать его с фото, ценами и планировками. Подтверждённые проекты показываются первыми.',
    register: 'Бесплатная регистрация',
    login: 'Войти',
    askWhatsApp: 'Спросить в WhatsApp',
    waText: 'Здравствуйте, мы хотим добавить наш проект на LansmanBul.',
  },
  footer: {
    allProjects: 'Все проекты',
    order: 'Порядок проектов',
    howItWorks: 'Как это работает / Вопросы',
    guide: 'Гид для иностранцев',
    about: 'Информационная платформа, где собраны новостройки Анкары, а подтверждённые проекты показываются первыми.',
    projects: 'Проекты',
    popularDistricts: 'Популярные районы',
    districtProjects: '{name}: проекты ({count})',
    forDevelopers: 'Застройщикам',
    privacyTitle: 'Конфиденциальность и условия',
    terms: 'Условия использования',
    kvkk: 'Защита персональных данных (KVKK)',
    cookiePolicy: 'Политика cookie',
    privacy: 'Политика конфиденциальности',
    cookiePrefs: 'Настройки cookie',
    contact: 'Контакты',
    contactUs: 'Связаться с нами',
    disclaimer: '© 2026 lansmanbul.com | Все права защищены. LansmanBul — информационная платформа о новостройках. Информация на сайте носит справочный характер и не является инвестиционной рекомендацией или официальной офертой. Цены и данные о проектах принадлежат застройщикам; перед покупкой уточняйте их у застройщика.',
    legalNote: 'Юридически действующей является турецкая версия текстов.',
  },
  cookie: {
    title: 'Cookie',
    text: 'Мы используем Google Analytics для статистики посещений только с вашего согласия. Рекламных cookie нет.',
    policy: 'Политика cookie',
    reject: 'Отклонить',
    accept: 'Принять',
    aria: 'Настройки cookie',
  },
  fav: {
    back: '← Вернуться в каталог',
    title: 'Избранное',
    sharedTitle: 'Проекты, которыми с вами поделились',
    count: 'Проектов: {n}',
    shareWa: 'Отправить в WhatsApp',
    copy: 'Скопировать ссылку',
    copied: 'Скопировано ✓',
    addAll: 'Добавить все в избранное',
    added: 'Добавлено в избранное ✓',
    note: 'Избранное хранится на этом устройстве. Чтобы отправить список близким или открыть на другом устройстве, поделитесь ссылкой — регистрация не нужна.',
    loading: 'Загружаем проекты…',
    emptyTitle: 'В избранном пока пусто',
    sharedEmptyTitle: 'Проекты из этого списка больше не опубликованы',
    emptyText: 'Чтобы сохранить проект, нажмите на сердечко на карточке.',
    explore: 'Смотреть проекты',
    waText: 'Проекты, которые мне понравились на LansmanBul: {url}',
    metaDescription: 'Сохранённые вами новостройки',
  },
};

const ar = {
  nav: {
    howItWorks: 'كيف يعمل',
    projects: 'المشاريع',
    about: 'من نحن',
    foreign: 'للأجانب',
    addProject: 'أضف مشروعك مجانًا',
    favorites: 'المفضلة',
    developerLogin: 'دخول المطوّرين',
    writeWhatsApp: 'راسلنا عبر واتساب',
    language: 'اللغة',
    menu: 'القائمة',
    close: 'إغلاق',
  },
  status: { Lansman: 'إطلاق المبيعات', 'Devam ediyor': 'قيد الإنشاء', 'Tamamlandı': 'مكتمل' },
  addModal: {
    title: 'أضف مشروعك إلى LansmanBul مجانًا',
    text: 'إذا كنت المطوّر أو الممثل المفوّض لمشروع سكني، يمكنك نشره مجانًا مع الصور والأسعار والمخططات. تظهر المشاريع الموثّقة أولًا.',
    register: 'سجّل مجانًا',
    login: 'تسجيل الدخول',
    askWhatsApp: 'اسأل عبر واتساب',
    waText: 'مرحبًا، نرغب في إضافة مشروعنا إلى LansmanBul.',
  },
  footer: {
    allProjects: 'جميع المشاريع',
    order: 'معايير الترتيب',
    howItWorks: 'كيف يعمل / الأسئلة الشائعة',
    guide: 'دليل المشترين الأجانب',
    about: 'منصة معلومات تجمع مشاريع الإسكان الجديدة في أنقرة وتُبرز المشاريع الموثّقة.',
    projects: 'المشاريع',
    popularDistricts: 'المناطق الأكثر طلبًا',
    districtProjects: 'مشاريع {name} ({count})',
    forDevelopers: 'للمطورين',
    privacyTitle: 'الخصوصية والشروط',
    terms: 'شروط الاستخدام',
    kvkk: 'حماية البيانات الشخصية (KVKK)',
    cookiePolicy: 'سياسة ملفات تعريف الارتباط',
    privacy: 'سياسة الخصوصية',
    cookiePrefs: 'إعدادات ملفات تعريف الارتباط',
    contact: 'التواصل',
    contactUs: 'تواصل معنا',
    disclaimer: '© 2026 lansmanbul.com | جميع الحقوق محفوظة. LansmanBul منصة معلومات عن المساكن الجديدة. المعلومات الواردة في الموقع لأغراض إعلامية فقط ولا تُعد نصيحة استثمارية أو عرضًا رسميًا. الأسعار وبيانات المشاريع تعود إلى شركات التطوير؛ يُرجى التأكد منها لدى المطوّر قبل الشراء.',
    legalNote: 'النسخة التركية من النصوص القانونية هي النسخة المعتمدة.',
  },
  cookie: {
    title: 'ملفات تعريف الارتباط',
    text: 'نستخدم Google Analytics لإحصاءات الزيارات بموافقتك فقط. لا نستخدم ملفات تعريف ارتباط إعلانية.',
    policy: 'سياسة ملفات تعريف الارتباط',
    reject: 'رفض',
    accept: 'قبول',
    aria: 'إعدادات ملفات تعريف الارتباط',
  },
  fav: {
    back: '→ العودة إلى الكتالوج',
    title: 'المفضلة',
    sharedTitle: 'مشاريع تمت مشاركتها معك',
    count: '{n} مشروع',
    shareWa: 'مشاركة عبر واتساب',
    copy: 'نسخ الرابط',
    copied: 'تم النسخ ✓',
    addAll: 'أضف الكل إلى المفضلة',
    added: 'تمت الإضافة إلى المفضلة ✓',
    note: 'تُحفظ المفضلة على هذا الجهاز. شارك القائمة لإرسالها إلى أسرتك أو فتحها على جهاز آخر — دون الحاجة إلى تسجيل.',
    loading: 'جارٍ تحميل المشاريع…',
    emptyTitle: 'لم تُضف أي مشروع إلى المفضلة بعد',
    sharedEmptyTitle: 'المشاريع في هذه القائمة لم تعد منشورة',
    emptyText: 'اضغط على رمز القلب في البطاقة لحفظ المشروع.',
    explore: 'استكشف المشاريع',
    waText: 'مشاريع أعجبتني على LansmanBul: {url}',
    metaDescription: 'مشاريع الإسكان الجديدة التي حفظتها',
  },
};

export const DICTS = {
  tr: { ...tr, ...catalogTr, ...detailTr, ...nearbyDicts.tr, ...payDicts.tr, ...firmDicts.tr, detail: { ...detailTr.detail, ...payDicts.tr.detail } },
  en: { ...en, ...catalogEn, ...detailEn, ...nearbyDicts.en, ...payDicts.en, ...firmDicts.en, detail: { ...detailEn.detail, ...payDicts.en.detail } },
  ru: { ...ru, ...catalogRu, ...detailRu, ...nearbyDicts.ru, ...payDicts.ru, ...firmDicts.ru, detail: { ...detailRu.detail, ...payDicts.ru.detail } },
  ar: { ...ar, ...catalogAr, ...detailAr, ...nearbyDicts.ar, ...payDicts.ar, ...firmDicts.ar, detail: { ...detailAr.detail, ...payDicts.ar.detail } },
};

// Язык подписей Яндекс.Карт (арабского у них нет — английский)
export const YMAPS_LANG = { tr: 'tr_TR', en: 'en_US', ru: 'ru_RU', ar: 'en_US' };

// Числа: в арабской версии оставляем привычные цифры 0–9 (цены в лирах сверяют с документами)
export const NUMBER_LOCALE = { tr: 'tr-TR', en: 'en-US', ru: 'ru-RU', ar: 'en-US' };
export const fmtNumber = (n, locale = DEFAULT_LOCALE) => Number(n).toLocaleString(NUMBER_LOCALE[locale] || 'tr-TR');

// «Haziran 2028» из базы (по-турецки) → месяц и год на языке страницы
const TR_MONTHS = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
export function localizeMonthYear(str, locale = DEFAULT_LOCALE) {
  const s = String(str || '').trim();
  if (!s || locale === 'tr') return s;
  const m = s.toLocaleLowerCase('tr').match(/^([a-zçğıöşü]+)\s+(\d{4})$/);
  if (!m) return s;
  const idx = TR_MONTHS.indexOf(m[1]);
  if (idx < 0) return s;
  try {
    return new Date(Date.UTC(Number(m[2]), idx, 15)).toLocaleDateString(DATE_LOCALE[locale] || 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn' }).replace(/\s*г\.$/, '');
  } catch { return s; }
}

const get = (obj, path) => path.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);

export function translate(locale, key, vars) {
  let s = get(DICTS[locale] || tr, key);
  if (typeof s !== 'string') s = get(tr, key);
  if (typeof s !== 'string') return key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
  return s;
}

// Хук для компонентов: const { t, locale } = useT();
export function useT() {
  const { locale = DEFAULT_LOCALE } = useRouter() || {};
  const loc = LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
  return {
    t: (key, vars) => translate(loc, key, vars),
    locale: loc,
    ymapsLang: YMAPS_LANG[loc],
    rtl: isRtl(loc),
    dateLocale: DATE_LOCALE[loc],
    num: (n) => fmtNumber(n, loc),
    monthYear: (s) => localizeMonthYear(s, loc),
    // дата «4 Ocak» / «4 January» на языке страницы, цифры 0–9
    date: (iso, opts = { day: 'numeric', month: 'long' }) => new Date(String(iso).slice(0, 10) + 'T00:00:00').toLocaleDateString(DATE_LOCALE[loc], { ...opts, numberingSystem: 'latn' }),
  };
}
