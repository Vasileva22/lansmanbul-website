// «Nasıl çalışır / SSS» — тексты согласованы с владелицей (док «тексты на согласование», 06.12.2026)
const GUIDE = '/yabanci-alicilar';
const WA = 'https://wa.me/905459418536';

export const tr = {
  title: 'LansmanBul nasıl çalışır',
  description: "Ankara'daki yeni konut projeleri tek yerde: ücretsiz, komisyonsuz, geliştirici firmayla doğrudan iletişim. Sık sorulan sorular.",
  subtitle: "Ankara'daki tüm yeni konut projeleri tek yerde — ücretsiz ve komisyonsuz. Geliştirici firmayla doğrudan konuşursunuz.",
  sections: [
    { h: 'Üç adımda', blocks: [{ type: 'steps', items: [
      { t: 'Arayın', d: 'Projeleri ilçe, daire tipi, bütçe, teslim tarihi ve özelliklere göre filtreleyin. Beğendiklerinizi favorilere ekleyin veya listeyi bağlantı olarak paylaşın.' },
      { t: 'Karşılaştırın', d: 'Proje sayfasında daire planları, inşaat aşaması, ödeme koşulları, yakın çevre ve benzer projelerle farklar yer alır.' },
      { t: 'Firmaya doğrudan yazın', d: "WhatsApp butonu firmanın satış ofisiyle sohbeti açar. LansmanBul araya girmez ve komisyon almaz." },
    ] }] },
    { h: 'İki tür proje sayfası', blocks: [{ type: 'cards', items: [
      { t: '✓ Onaylı proje', d: 'Sayfayı geliştirici firma doldurdu ve onayladı.', s: 'Fiyatlar, fotoğraflar, planlar, ödeme koşulları ve firmanın WhatsApp hattı.' },
      { t: 'Bilgi kartı', d: 'Kamuya açık kaynaklardan derlenen bilgi kartı; firma henüz onaylamadı.', s: 'Yalnızca doğrulanabilir bilgiler: ad, ilçe, aşama, daire tipleri. Yanıltmamak için fiyat ve başkasına ait fotoğraf yok.' },
    ] }] },
    { h: 'Neden güvenebilirsiniz', blocks: [{ type: 'list', items: [
      { t: '📄 Ruhsatlı:', d: 'rozet yalnızca firma yapı ruhsatını yüklediğinde ve ekibimiz kontrol ettiğinde verilir.' },
      { t: 'Uydurma fiyat yok:', d: 'fiyat ancak firma onayladığında yayınlanır.' },
      { t: 'Gerçek mesafeler:', d: 'metroya ve markete süreler kuş uçuşu değil, gerçek yollara göre hesaplanır; yalnızca gerçekten yakın olanlar gösterilir.' },
      { t: 'Üyelik ve reklam yok:', d: 'bilgilerinize ihtiyacımız yok, firmaya doğrudan yazarsınız.' },
    ] }, { type: 'cta', href: '/', label: 'Projeleri gör' }] },
    { id: 'siralama', h: 'Projeler hangi sırayla gösterilir', blocks: [{ type: 'steps', items: [
      { t: 'Belgeleri yeni kontrol edilen firmalar', d: 'Yetki belgesini ve teslim ettiği projeleri bize gönderen firmanın bir projesi, kontrolden sonra 30 gün üst sıralarda yer alır. Her firma bu hakkı bir kez ve ücretsiz kullanır.' },
      { t: 'Onaylı projeler', d: 'Bilgilerini firmanın kendisi onaylamıştır.' },
      { t: 'Bilgi kartları', d: 'Tüm daireleri satılan projeler en sonda yer alır.' },
    ] }, { type: 'p', text: 'Üst sıralar için ödeme almıyoruz. İleride ücretli bir yer olursa üzerinde açıkça “Reklam” yazar. Fiyata, teslim tarihine veya eklenme tarihine göre sıralamayı siz seçebilirsiniz.' }] },
    { id: 'sss', h: 'Sık sorulan sorular', blocks: [{ type: 'faq', items: [
      { q: 'LansmanBul bir emlak ofisi mi?', a: 'Hayır. Yeni konut projeleri kataloğuyuz. Daire satmıyor, komisyon almıyoruz; firmayla doğrudan görüşürsünüz.' },
      { q: 'Alıcı için ücreti var mı?', a: 'Yok. Katalog ücretsizdir, üyelik gerekmez.' },
      { q: 'Sitedeki fiyat kesin mi?', a: 'Firmanın bildirdiği başlangıç fiyatıdır. Kesin fiyat kata, cepheye ve ödeme şekline göre değişir; firmaya WhatsApp’tan sorun.' },
      { q: 'Bazı projelerde neden fiyat ve fotoğraf yok?', a: 'Bunlar bilgi kartlarıdır. Yalnızca doğrulanabilir bilgileri gösteriyoruz; fiyat ve fotoğraflar firma sayfayı onayladığında eklenir.' },
      { q: '“Ruhsatlı” ne demek?', a: 'Firma yapı ruhsatını yükledi ve ekibimiz kontrol etti.' },
      { q: '“Belgeleri kontrol edildi” ne demek?', a: 'Firmanın müteahhitlik yetki belgesini resmî kayıttan, sayfada gösterilen teslim edilmiş projeleri iskân belgesinden veya yerinde kontrol ettik. Bu, yeni projenin teslimi için garanti değildir; sözleşmeden önce belgeleri siz de inceleyin.' },
      { q: 'Kat irtifakı ve kat mülkiyeti nedir?', a: 'Kat irtifakı, inşaat hâlindeki binada daireye ait mülkiyet hakkıdır. Kat mülkiyeti, bina bitip iskân alındıktan sonraki tam mülkiyettir. Proje sayfasında firmanın beyanına göre güncel durum yazar.' },
      { q: 'Firmayla nasıl iletişime geçerim?', a: 'Proje sayfasındaki “WhatsApp” butonuna basın. Mesajınız doğrudan satış ofisine gider; biz görmeyiz.' },
      { q: 'Taksit veya krediyle alabilir miyim?', a: 'Firma taksit sunuyorsa veya proje krediye uygunsa “Ödeme koşulları” bölümünde yazar. Ayrıntılar firmadadır.' },
      { q: 'Beğendiğim projeleri nasıl kaydederim?', a: 'Karttaki ♡ işaretine basın. Favoriler tarayıcınızda saklanır ve bağlantıyla paylaşılabilir.' },
      { q: 'Yabancıyım. Daire alıp ikamet izni veya vatandaşlık alabilir miyim?', a: 'Evet, şartlarla.', link: { href: GUIDE, label: 'Yabancı alıcılar rehberi' } },
      { q: 'Bir projede hata buldum. Ne yapmalıyım?', a: 'Bize info@lansmanbul.com adresinden veya WhatsApp’tan yazın; kontrol edip düzeltiriz.', link: { href: WA, label: 'WhatsApp' } },
      { q: 'Geliştirici firmayım. Projemi nasıl eklerim?', a: '“Projenizi ücretsiz ekleyin” butonuna basın — ücretsizdir. Ayrıntılar aşağıda.' },
    ] }] },
    { id: 'gelistirici', h: 'Geliştirici misiniz? Projenizi ücretsiz yayınlayın', blocks: [{ type: 'steps', items: [
      { t: '2 dakikada kayıt', d: 'Ad, firma, telefon, e-posta.' },
      { t: 'Projeyi adım adım doldurun', d: 'Adres ve haritada konum, daire tipleri ve fiyatlar, fotoğraflar, özellikler, ödeme koşulları, kampanya. Göndermeden önce kartın nasıl görüneceğini görürsünüz.' },
      { t: 'Kontrol edip yayınlıyoruz', d: 'Genellikle 1–2 iş günü içinde. Yapı ruhsatını yükleyin, “Ruhsatlı” rozetini alın.' },
      { t: 'Alıcılar size doğrudan yazar', d: "Satış ofisinizin WhatsApp hattına. Panelde istatistikler: görüntülenme, WhatsApp tıklamaları, favoriye eklenme." },
    ] }, { type: 'p', text: 'Projeniz katalogda “Bilgi kartı” olarak varsa, sayfasındaki “Projenin sahibi misiniz? Sayfayı onaylayın” bağlantısını kullanın.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Projenizi ücretsiz ekleyin' }] },
  ],
};

export const en = {
  title: 'How LansmanBul works',
  description: 'All new-build projects in Ankara in one place: free, no commission, talk to the developer directly. FAQ.',
  subtitle: 'All new-build projects in Ankara in one place — free and commission-free. You talk to the developer directly.',
  sections: [
    { h: 'In three steps', blocks: [{ type: 'steps', items: [
      { t: 'Search', d: 'Filter projects by district, layout, budget, delivery date and features. Save favourites or share your selection as a link.' },
      { t: 'Compare', d: 'Each project page shows floor plans, construction stage, payment terms, what is nearby and how similar projects differ.' },
      { t: 'Message the developer directly', d: 'The WhatsApp button opens a chat with the developer’s sales office. LansmanBul does not stand in between and takes no commission.' },
    ] }] },
    { h: 'Two kinds of project pages', blocks: [{ type: 'cards', items: [
      { t: '✓ Verified project', d: 'The developer filled in and confirmed the page.', s: 'Prices, photos, floor plans, payment terms and the developer’s WhatsApp.' },
      { t: 'Info card', d: 'Collected from public sources; the developer has not confirmed it yet.', s: 'Only verifiable facts: name, district, stage, layouts. No prices or other people’s photos, so nothing misleads you.' },
    ] }] },
    { h: 'Why you can trust us', blocks: [{ type: 'list', items: [
      { t: '📄 Licensed:', d: 'the badge appears only when the developer uploads the building permit and our team checks it.' },
      { t: 'No made-up prices:', d: 'a price is published only once the developer confirms it.' },
      { t: 'Real distances:', d: 'times to the metro and shops follow real roads, not a straight line; we only show what is genuinely close.' },
      { t: 'No sign-up, no ads:', d: 'we do not need your data — you message the developer directly.' },
    ] }, { type: 'cta', href: '/', label: 'See projects' }] },
    { id: 'siralama', h: 'How the list is ordered', blocks: [{ type: 'steps', items: [
      { t: 'Developers whose documents were recently checked', d: 'When a developer sends us its licence and delivered projects and we have checked them, one of its projects stays near the top for 30 days. Every developer gets this once, free of charge.' },
      { t: 'Verified projects', d: 'The developer confirmed the details itself.' },
      { t: 'Info cards', d: 'Projects with all apartments sold come last.' },
    ] }, { type: 'p', text: 'We take no payment for higher places. If a paid place ever appears, it will be clearly marked “Reklam” (advertisement). You can also sort by price, delivery date or date added.' }] },
    { id: 'sss', h: 'Frequently asked questions', blocks: [{ type: 'faq', items: [
      { q: 'Is LansmanBul an estate agency?', a: 'No. We are a catalogue of new-build projects. We do not sell apartments or take commission; you deal with the developer directly.' },
      { q: 'Does it cost anything for buyers?', a: 'No. The catalogue is free and needs no sign-up.' },
      { q: 'Is the price on the site final?', a: 'It is the starting price given by the developer. The exact price depends on the floor, view and payment terms — ask the developer on WhatsApp.' },
      { q: 'Why do some projects have no price or photos?', a: 'These are info cards. We show only verifiable facts; prices and photos appear once the developer confirms the page.' },
      { q: 'What does “Licensed” mean?', a: 'The developer uploaded the building permit (yapı ruhsatı) and our team checked it.' },
      { q: 'What does “Documents checked” mean?', a: 'We checked the developer’s contractor licence against the official register, and the delivered projects shown on the page against occupancy permits or on site. It does not guarantee delivery of the new project; please review the documents yourself before signing.' },
      { q: 'What are kat irtifakı and kat mülkiyeti?', a: 'Kat irtifakı is ownership of an apartment in a building under construction. Kat mülkiyeti is full ownership after completion and the occupancy permit (iskan). The project page shows the current status as stated by the developer.' },
      { q: 'How do I contact the developer?', a: 'Tap “WhatsApp” on the project page. Your message goes straight to the sales office; we do not see it.' },
      { q: 'Can I buy in instalments or with a mortgage?', a: 'If the developer offers instalments or the project is mortgage-eligible, it is shown under “Payment terms”. Details are with the developer.' },
      { q: 'How do I save projects I like?', a: 'Tap ♡ on the card. Favourites are stored in your browser and can be shared as a link.' },
      { q: 'I am a foreigner. Can I buy and get a residence permit or citizenship?', a: 'Yes, under certain conditions.', link: { href: GUIDE, label: 'Guide for foreign buyers' } },
      { q: 'I found a mistake on a project. What should I do?', a: 'Write to info@lansmanbul.com or on WhatsApp — we will check and fix it.', link: { href: WA, label: 'WhatsApp' } },
      { q: 'I am a developer. How do I add my project?', a: 'Tap “Add your project for free” — it is free. Details below.' },
    ] }] },
    { id: 'gelistirici', h: 'A developer? List your project for free', blocks: [{ type: 'steps', items: [
      { t: 'Sign up in 2 minutes', d: 'Name, company, phone, e-mail.' },
      { t: 'Fill in the project step by step', d: 'Address and map pin, layouts and prices, photos, features, payment terms, offer. You see the card preview before sending.' },
      { t: 'We check and publish', d: 'Usually within 1–2 working days. Upload the building permit to get the “Licensed” badge.' },
      { t: 'Buyers message you directly', d: 'On your sales office’s WhatsApp. Your panel shows views, WhatsApp taps and favourites.' },
    ] }, { type: 'p', text: 'If your project is already in the catalogue as an “Info card”, use the “Is this your project? Confirm the page” link on its page.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Add your project for free' }] },
  ],
};

export const ru = {
  title: 'Как работает LansmanBul',
  description: 'Все новостройки Анкары в одном месте: бесплатно, без комиссии, напрямую с застройщиком. Частые вопросы.',
  subtitle: 'Все новостройки Анкары в одном месте — бесплатно и без комиссии. Вы общаетесь с застройщиком напрямую.',
  sections: [
    { h: 'Три шага', blocks: [{ type: 'steps', items: [
      { t: 'Ищите', d: 'Фильтруйте проекты по району, планировке, бюджету, сроку сдачи и удобствам. Подборку можно сохранить в «Избранное» или отправить ссылкой.' },
      { t: 'Сравнивайте', d: 'На странице проекта — планировки, этап стройки, условия оплаты, что рядом, и чем похожие проекты отличаются от этого.' },
      { t: 'Пишите застройщику напрямую', d: 'Кнопка WhatsApp открывает чат с отделом продаж застройщика. LansmanBul не стоит между вами и не берёт комиссию.' },
    ] }] },
    { h: 'Два вида страниц', blocks: [{ type: 'cards', items: [
      { t: '✓ Подтверждённый проект', d: 'Застройщик сам заполнил и подтвердил страницу.', s: 'Цены, фото, планировки, условия оплаты, WhatsApp застройщика.' },
      { t: 'Справочная карточка', d: 'Собрана из открытых источников, застройщик ещё не подтвердил.', s: 'Только проверяемые факты: название, район, этап, планировки. Без цен и чужих фото — чтобы не вводить в заблуждение.' },
    ] }] },
    { h: 'Почему нам можно доверять', blocks: [{ type: 'list', items: [
      { t: '📄 Есть разрешение:', d: 'значок ставим, только если застройщик загрузил разрешение на строительство (yapı ruhsatı) и наша команда его проверила.' },
      { t: 'Без выдуманных цен:', d: 'цена появляется, только когда её подтвердил застройщик.' },
      { t: 'Настоящие расстояния:', d: 'время до метро и магазинов считаем по реальным дорогам, а не по прямой. Показываем только то, что действительно рядом.' },
      { t: 'Без регистрации и рекламы:', d: 'ваши данные нам не нужны — вы пишете застройщику напрямую.' },
    ] }, { type: 'cta', href: '/', label: 'Смотреть проекты' }] },
    { id: 'siralama', h: 'В каком порядке показаны проекты', blocks: [{ type: 'steps', items: [
      { t: 'Застройщики, чьи документы мы недавно проверили', d: 'Застройщик присылает лицензию и сданные проекты, мы их сверяем, и один его проект 30 дней стоит в верхних рядах. Каждая фирма получает это один раз и бесплатно.' },
      { t: 'Подтверждённые проекты', d: 'Данные подтвердил сам застройщик.' },
      { t: 'Справочные карточки', d: 'Проекты, где проданы все квартиры, стоят в самом конце.' },
    ] }, { type: 'p', text: 'За место выше мы денег не берём. Если когда-нибудь появится платное место, на нём будет ясно написано «Reklam» (реклама). Можно выбрать и другой порядок: по цене, сроку сдачи или дате добавления.' }] },
    { id: 'sss', h: 'Частые вопросы', blocks: [{ type: 'faq', items: [
      { q: 'LansmanBul — это агентство?', a: 'Нет. Это каталог новостроек. Мы не продаём квартиры и не берём комиссию: вы общаетесь с застройщиком напрямую.' },
      { q: 'Сколько это стоит покупателю?', a: 'Нисколько. Каталог бесплатный, регистрация не нужна.' },
      { q: 'Цена на сайте окончательная?', a: 'Это цена «от», которую указал застройщик. Точная цена зависит от этажа, вида и условий оплаты — уточняйте у застройщика в WhatsApp.' },
      { q: 'Почему у некоторых проектов нет цены и фото?', a: 'Это справочная карточка. Мы показываем только проверяемые факты, а цены и фото появятся, когда застройщик подтвердит страницу.' },
      { q: 'Что значит «Ruhsatlı»?', a: 'Застройщик загрузил разрешение на строительство (yapı ruhsatı), и наша команда его проверила.' },
      { q: 'Что значит «Документы проверены»?', a: 'Мы сверили лицензию застройщика с официальным реестром, а показанные на странице сданные проекты — с актом ввода (iskân) или на месте. Это не гарантия сдачи нового проекта: перед договором посмотрите документы и сами.' },
      { q: 'Что такое kat irtifakı и kat mülkiyeti?', a: 'Kat irtifakı — право собственности на квартиру в строящемся доме. Kat mülkiyeti — полное право собственности после сдачи дома и получения iskan (разрешения на заселение). На странице проекта указано, что есть сейчас, со слов застройщика.' },
      { q: 'Как связаться с застройщиком?', a: 'Нажмите «WhatsApp» на странице проекта. Сообщение уйдёт прямо в отдел продаж; мы его не видим.' },
      { q: 'Можно ли купить в рассрочку или ипотеку?', a: 'Если застройщик даёт рассрочку или проект подходит под ипотеку, это указано в блоке «Условия оплаты». Детали — у застройщика.' },
      { q: 'Как сохранить проекты, которые понравились?', a: 'Нажмите ♡ на карточке. Избранное хранится в вашем браузере, его можно отправить ссылкой.' },
      { q: 'Я иностранец. Могу ли я купить квартиру и получить ВНЖ или гражданство?', a: 'Да, с условиями.', link: { href: GUIDE, label: 'Гид для иностранных покупателей' } },
      { q: 'Нашёл ошибку в информации о проекте. Что делать?', a: 'Напишите нам на info@lansmanbul.com или в WhatsApp — мы проверим и исправим.', link: { href: WA, label: 'WhatsApp' } },
      { q: 'Я застройщик. Как добавить проект?', a: 'Нажмите «Добавить проект бесплатно» — это бесплатно. Подробнее ниже.' },
    ] }] },
    { id: 'gelistirici', h: 'Вы застройщик? Разместите проект бесплатно', blocks: [{ type: 'steps', items: [
      { t: 'Регистрация за 2 минуты', d: 'Имя, компания, телефон, e-mail.' },
      { t: 'Заполните проект по шагам', d: 'Адрес и точка на карте, планировки и цены, фото, удобства, условия оплаты, акция. Перед отправкой видно, как будет выглядеть карточка.' },
      { t: 'Мы проверяем и публикуем', d: 'Обычно за 1–2 рабочих дня. Загрузите yapı ruhsatı — получите значок «Ruhsatlı».' },
      { t: 'Покупатели пишут вам напрямую', d: 'В WhatsApp отдела продаж. В кабинете — статистика: просмотры, нажатия WhatsApp, добавления в избранное.' },
    ] }, { type: 'p', text: 'Если ваш проект уже есть в каталоге как «Справочная карточка», нажмите «Это ваш проект? Подтвердите страницу» на его странице.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Добавить проект бесплатно' }] },
  ],
};

export const ar = {
  title: 'كيف يعمل LansmanBul',
  description: 'جميع مشاريع الإسكان الجديدة في أنقرة في مكان واحد: مجانًا، بلا عمولة، وتواصل مباشر مع المطوّر. الأسئلة الشائعة.',
  subtitle: 'جميع مشاريع الإسكان الجديدة في أنقرة في مكان واحد — مجانًا وبلا عمولة. تتواصل مع المطوّر مباشرةً.',
  sections: [
    { h: 'في ثلاث خطوات', blocks: [{ type: 'steps', items: [
      { t: 'ابحث', d: 'صفِّ المشاريع حسب المنطقة ونوع الشقة والميزانية وموعد التسليم والمزايا. احفظ ما يعجبك في المفضلة أو شارك القائمة برابط.' },
      { t: 'قارن', d: 'في صفحة المشروع: المخططات ومرحلة البناء وشروط الدفع وما في الجوار وأوجه الاختلاف عن المشاريع المشابهة.' },
      { t: 'راسل المطوّر مباشرةً', d: 'زر واتساب يفتح محادثة مع مكتب مبيعات المطوّر. لا يتدخل LansmanBul ولا يأخذ عمولة.' },
    ] }] },
    { h: 'نوعان من صفحات المشاريع', blocks: [{ type: 'cards', items: [
      { t: '✓ مشروع موثّق', d: 'ملأ المطوّر الصفحة وأكّدها بنفسه.', s: 'الأسعار والصور والمخططات وشروط الدفع ورقم واتساب المطوّر.' },
      { t: 'بطاقة معلومات', d: 'جُمعت من مصادر عامة ولم يؤكدها المطوّر بعد.', s: 'معلومات قابلة للتحقق فقط: الاسم والمنطقة والمرحلة وأنواع الشقق. بلا أسعار ولا صور لغير أصحابها حتى لا نضلّلك.' },
    ] }] },
    { h: 'لماذا يمكنك الوثوق بنا', blocks: [{ type: 'list', items: [
      { t: '📄 مرخّص:', d: 'لا نمنح الشارة إلا إذا رفع المطوّر رخصة البناء وتحقق منها فريقنا.' },
      { t: 'لا أسعار مختلَقة:', d: 'لا يُنشر السعر إلا بعد تأكيد المطوّر.' },
      { t: 'مسافات حقيقية:', d: 'نحسب الوقت إلى المترو والمتاجر عبر الطرق الفعلية لا بخط مستقيم، ولا نعرض إلا ما هو قريب فعلًا.' },
      { t: 'بلا تسجيل ولا إعلانات:', d: 'لا نحتاج بياناتك — تراسل المطوّر مباشرةً.' },
    ] }, { type: 'cta', href: '/', label: 'عرض المشاريع' }] },
    { id: 'siralama', h: 'كيف يتم ترتيب المشاريع', blocks: [{ type: 'steps', items: [
      { t: 'شركات تم التحقق من وثائقها حديثًا', d: 'عندما ترسل الشركة رخصتها ومشاريعها المُسلَّمة ونتحقق منها، يبقى أحد مشاريعها في الصفوف الأولى لمدة 30 يومًا. تحصل كل شركة على ذلك مرة واحدة ومجانًا.' },
      { t: 'المشاريع الموثّقة', d: 'أكّد المطوّر بياناتها بنفسه.' },
      { t: 'بطاقات المعلومات', d: 'المشاريع التي بيعت جميع شققها تأتي في النهاية.' },
    ] }, { type: 'p', text: 'لا نتقاضى أي مبلغ مقابل المراكز الأولى. وإذا ظهر مستقبلًا مكان مدفوع فسيُكتب عليه بوضوح «Reklam» (إعلان). يمكنك أيضًا الترتيب حسب السعر أو موعد التسليم أو تاريخ الإضافة.' }] },
    { id: 'sss', h: 'الأسئلة الشائعة', blocks: [{ type: 'faq', items: [
      { q: 'ماذا تعني عبارة «تم التحقق من الوثائق»؟', a: 'راجعنا رخصة المطوّر في السجل الرسمي، والمشاريع المُسلَّمة المعروضة في الصفحة عبر رخصة الإسكان أو بالمعاينة. هذا لا يضمن تسليم المشروع الجديد، لذا راجع الوثائق بنفسك قبل توقيع العقد.' },
      { q: 'هل LansmanBul مكتب عقارات؟', a: 'لا. نحن كتالوج لمشاريع الإسكان الجديدة. لا نبيع الشقق ولا نأخذ عمولة؛ تتعامل مع المطوّر مباشرةً.' },
      { q: 'هل هناك رسوم على المشتري؟', a: 'لا. الكتالوج مجاني ولا يتطلب تسجيلًا.' },
      { q: 'هل السعر في الموقع نهائي؟', a: 'إنه السعر الابتدائي الذي حدده المطوّر. يتوقف السعر الدقيق على الطابق والإطلالة وشروط الدفع — اسأل المطوّر عبر واتساب.' },
      { q: 'لماذا لا توجد أسعار وصور لبعض المشاريع؟', a: 'هذه بطاقات معلومات. نعرض المعلومات القابلة للتحقق فقط، وتُضاف الأسعار والصور بعد تأكيد المطوّر للصفحة.' },
      { q: 'ماذا تعني «مرخّص»؟', a: 'رفع المطوّر رخصة البناء (yapı ruhsatı) وتحقق منها فريقنا.' },
      { q: 'ما هو kat irtifakı وkat mülkiyeti؟', a: 'Kat irtifakı حق ملكية شقة في مبنى قيد الإنشاء. Kat mülkiyeti الملكية الكاملة بعد اكتمال المبنى وصدور إذن السكن (iskan). تُبيّن صفحة المشروع الوضع الحالي بحسب إفادة المطوّر.' },
      { q: 'كيف أتواصل مع المطوّر؟', a: 'اضغط «واتساب» في صفحة المشروع. تصل رسالتك مباشرةً إلى مكتب المبيعات ولا نراها.' },
      { q: 'هل يمكنني الشراء بالتقسيط أو بتمويل بنكي؟', a: 'إن كان المطوّر يقدّم التقسيط أو كان المشروع مؤهلًا للتمويل، يظهر ذلك في قسم «شروط الدفع». التفاصيل لدى المطوّر.' },
      { q: 'كيف أحفظ المشاريع التي أعجبتني؟', a: 'اضغط ♡ على البطاقة. تُحفظ المفضلة في متصفحك ويمكن مشاركتها برابط.' },
      { q: 'أنا أجنبي. هل يمكنني الشراء والحصول على إقامة أو جنسية؟', a: 'نعم، بشروط.', link: { href: GUIDE, label: 'دليل المشترين الأجانب' } },
      { q: 'وجدت خطأً في معلومات مشروع. ماذا أفعل؟', a: 'راسلنا على info@lansmanbul.com أو عبر واتساب — سنتحقق ونصحّح.', link: { href: WA, label: 'واتساب' } },
      { q: 'أنا مطوّر. كيف أضيف مشروعي؟', a: 'اضغط «أضف مشروعك مجانًا» — الخدمة مجانية. التفاصيل أدناه.' },
    ] }] },
    { id: 'gelistirici', h: 'هل أنت مطوّر؟ انشر مشروعك مجانًا', blocks: [{ type: 'steps', items: [
      { t: 'تسجيل في دقيقتين', d: 'الاسم والشركة والهاتف والبريد الإلكتروني.' },
      { t: 'املأ المشروع خطوة بخطوة', d: 'العنوان والموقع على الخريطة، أنواع الشقق والأسعار، الصور، المزايا، شروط الدفع، العرض. ترى معاينة البطاقة قبل الإرسال.' },
      { t: 'نراجع وننشر', d: 'عادةً خلال 1–2 يوم عمل. ارفع رخصة البناء لتحصل على شارة «مرخّص».' },
      { t: 'يراسلك المشترون مباشرةً', d: 'على واتساب مكتب مبيعاتك. في لوحتك إحصاءات المشاهدات ونقرات واتساب والإضافة إلى المفضلة.' },
    ] }, { type: 'p', text: 'إن كان مشروعك موجودًا في الكتالوج كـ«بطاقة معلومات»، استخدم رابط «هل هذا مشروعك؟ أكّد الصفحة» في صفحته.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'أضف مشروعك مجانًا' }] },
  ],
};
