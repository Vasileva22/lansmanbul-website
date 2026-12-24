// «Nasıl çalışır / SSS». Каждое обещание здесь должно совпадать с тем, что сайт делает на самом деле.
// Факты о праве сверены 24.12.2026: KMK 634 (kat irtifakı / kat mülkiyeti), памятка Министерства торговли от 05.03.2026
// (ön ödemeli konut), invest.gov.tr (гражданство). Порог ВНЖ 200.000 $ — административный, см. yabanci.js.
const LAW = { url: 'https://www.lexpera.com.tr/mevzuat/kanunlar/kat-mulkiyeti-kanunu-634' };
const OFFPLAN = { url: 'https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/on-odemeli-konut-satis-sozlesmeleri-hakkinda-bilgilendirme' };
const GUIDE = '/yabanci-alicilar';
const WA = 'https://wa.me/905459418536';

export const tr = {
  title: 'LansmanBul nasıl çalışır',
  description: 'Ankara\'daki yeni konut projeleri: ücretsiz, komisyonsuz, geliştirici firmayla doğrudan iletişim. Sık sorulan sorular.',
  subtitle: 'Ankara\'daki yeni konut projelerini tek yerde topluyoruz. Alıcı için ücretsizdir, komisyon almayız; geliştirici firmayla doğrudan görüşürsünüz.',
  sections: [
    { h: 'Üç adımda', blocks: [{ type: 'steps', items: [
      { t: 'Arayın', d: 'Projeleri ilçe, mahalle, daire tipi, teslim yılı ve özelliklere göre filtreleyin. Beğendiklerinizi favorilere ekleyin, seçiminizi bağlantı olarak paylaşın.' },
      { t: 'Karşılaştırın', d: 'Proje sayfasında daire tipleri, inşaat aşaması, teslim tarihi ve benzer projelerle farklar yer alır. Onaylı projelerde fiyatlar, planlar ve ödeme koşulları da bulunur.' },
      { t: 'Firmaya doğrudan yazın', d: 'Onaylı projelerde WhatsApp butonu firmanın satış ofisiyle sohbeti açar. LansmanBul araya girmez ve komisyon almaz.' },
    ] }] },
    { h: 'İki tür proje sayfası', blocks: [{ type: 'cards', items: [
      { t: 'Onaylı proje', d: 'Sayfadaki bilgileri geliştirici firma onayladı.', s: 'Fiyatlar, fotoğraflar, planlar, ödeme koşulları ve firmanın WhatsApp hattı firmanın verdiği biçimde yayınlanır.' },
      { t: 'Bilgi kartı', d: 'Kamuya açık kaynaklardan derlenir; firma henüz onaylamadı.', s: 'Ad, ilçe ve mahalle, daire tipleri, bilinen teslim tarihi. Başkasına ait fotoğraf kullanmayız; yerine projenin bulunduğu mahallenin haritasını gösteririz.' },
    ] }] },
    { h: 'Neden güvenebilirsiniz', blocks: [{ type: 'list', items: [
      { t: 'Ruhsat kontrolü.', d: '“Ruhsatlı” rozeti yalnızca firma yapı ruhsatını yüklediğinde ve ekibimiz belgeyi kontrol ettiğinde verilir.' },
      { t: 'Kaynağı belli fiyat.', d: 'Fiyatı firma onayladığında yayınlarız. Bilgi kartında fiyat varsa, firmanın kendi yayınından alınmıştır ve bu açıkça yazılır.' },
      { t: 'Gerçek yol süreleri.', d: 'Konumu doğrulanmış projelerde metroya ve markete süre, kuş uçuşu değil gerçek yola göre hesaplanır.' },
      { t: 'Üyelik gerekmez.', d: 'Projeleri incelemek ve firmaya yazmak için kayıt olmanız gerekmez.' },
    ] }, { type: 'cta', href: '/', label: 'Projeleri gör' }] },
    { id: 'siralama', h: 'Projeler hangi sırayla gösterilir', blocks: [{ type: 'steps', items: [
      { t: 'Belgeleri yeni kontrol edilen firmalar', d: 'Yetki belgesini ve teslim ettiği projeleri bize gönderen firmanın bir projesi, kontrolden sonra 30 gün üst sıralarda yer alır. Her firma bu hakkı bir kez ve ücretsiz kullanır.' },
      { t: 'Onaylı projeler', d: 'Bilgilerini firmanın kendisi onaylamıştır.' },
      { t: 'Bilgi kartları', d: 'İnşaatı sürenler önce, teslim edilenler sonra gelir. Tüm daireleri satılan projeler en sonda yer alır.' },
    ] }, { type: 'p', text: 'Üst sıralar için ödeme almıyoruz. İleride ücretli bir yer olursa üzerinde açıkça “Reklam” yazar. Teslim tarihine veya eklenme tarihine göre sıralamayı da seçebilirsiniz.' }] },
    { id: 'sss', h: 'Sık sorulan sorular', blocks: [
      { type: 'faq', h: 'LansmanBul hakkında', items: [
        { q: 'LansmanBul bir emlak ofisi mi?', a: ['Hayır. LansmanBul bir yeni konut projeleri kataloğudur. Daire satmayız, alıcıdan komisyon almayız ve satış görüşmelerine katılmayız. Satın almayı doğrudan geliştirici firmayla yaparsınız.'] },
        { q: 'Alıcı olarak ücret öder miyim?', a: ['Hayır. Katalog alıcılar için ücretsizdir ve üyelik gerekmez.'] },
        { q: 'Firmayla nasıl iletişime geçerim?', a: ['Onaylı projelerin sayfasındaki “WhatsApp” butonuna basın; mesajınız doğrudan firmanın satış ofisine gider. Yazışmanızı görmeyiz, yalnızca butona kaç kez basıldığını isimsiz olarak sayarız.'] },
        { q: 'Beğendiğim projeleri nasıl kaydederim?', a: ['Karttaki kalp işaretine basın. Favoriler kendi tarayıcınızda saklanır ve bağlantı olarak paylaşılabilir.'] },
        { q: 'Bir projede hata buldum. Ne yapmalıyım?', a: ['info@lansmanbul.com adresine veya WhatsApp’tan yazın; kontrol edip düzeltiriz.'], link: { href: WA, label: 'WhatsApp' } },
      ] },
      { type: 'faq', h: 'Fiyat ve proje bilgileri', items: [
        { q: 'Sitedeki fiyat kesin mi?', a: ['Hayır, başlangıç fiyatıdır. Kesin fiyat kata, cepheye ve ödeme şekline göre değişir; güncel fiyatı firmadan teyit edin.'] },
        { q: 'Bazı projelerde neden fiyat ve fotoğraf yok?', a: ['Bunlar bilgi kartlarıdır: firma sayfayı henüz onaylamadı. Kaynağını bilmediğimiz fiyatı yazmayız, başkasına ait fotoğrafı izinsiz kullanmayız. Firma sayfayı onayladığında fiyat ve fotoğraflar eklenir.'] },
        { q: '“Ruhsatlı” rozeti ne anlama gelir?', a: ['Firma yapı ruhsatını yükledi ve ekibimiz belgeyi kontrol etti. Bu rozet satın alma öncesi kontrolün yerini tutmaz: ruhsatı belediyeden, tapu kaydını tapu müdürlüğünden ayrıca doğrulayın.'] },
        { q: '“Belgeleri kontrol edildi” ne demek?', a: ['Firmanın müteahhitlik yetki belgesini resmî kayıttan, sayfada gösterilen teslim edilmiş projeleri iskân belgesinden veya yerinde kontrol ettik. Bu, yeni projenin teslimi için garanti değildir; sözleşmeden önce belgeleri siz de inceleyin.'] },
      ] },
      { type: 'faq', h: 'Satın almadan önce', items: [
        { q: 'Kat irtifakı ile kat mülkiyeti arasındaki fark nedir?', a: ['Kat irtifakı, henüz tamamlanmamış binada dairenizin arsa payına bağlı olarak tapuya kaydedilen haktır.', 'Kat mülkiyeti, tamamlanmış binadaki dairenin kendi mülkiyetidir. Yapı kullanma izin belgesi (iskân) alındıktan sonra kat irtifakı kat mülkiyetine çevrilir.', 'Firma tapu durumunu bildirdiyse proje sayfasında yazar.'], src: { ...LAW, label: '634 sayılı Kat Mülkiyeti Kanunu' } },
        { q: 'İnşaat hâlindeki bir daireyi alırken nelere dikkat etmeliyim?', a: ['Yapı ruhsatını isteyin: ruhsat alınmadan tüketiciyle ön ödemeli konut satış sözleşmesi yapılamaz.', 'Sözleşme, tapuda kat irtifakı devriyle birlikte yazılı olarak ya da noterde düzenleme şeklinde satış vaadi sözleşmesi olarak yapılmalıdır.', 'Sözleşme tarihinden itibaren 14 gün içinde gerekçe göstermeden cayabilirsiniz. Teslim süresi 48 ayı geçemez.', '30 ve daha fazla konutlu projelerde firma satıştan önce bina tamamlama sigortası veya başka bir teminat sağlamak zorundadır; belgesini isteyin.'], src: { ...OFFPLAN, label: 'Ticaret Bakanlığı, 5 Mart 2026' } },
        { q: 'Taksitle veya krediyle alabilir miyim?', a: ['Firma taksit sunduğunu veya projenin banka kredisine uygun olduğunu bildirdiyse, bu bilgi “Ödeme koşulları” bölümünde yer alır. Kredi kararını, tutarını ve faizini banka belirler.'] },
        { q: 'Yabancıyım. Daire alarak ikamet izni veya vatandaşlık başvurusu yapabilir miyim?', a: ['Çoğu ülkenin vatandaşı konut satın alabilir. İkamet izni için en az 200.000 $, vatandaşlık için en az 400.000 $ değerinde taşınmaz aranır; vatandaşlıkta üç yıl satmama şartı da vardır. Değeri resmi değerleme raporu belirler, başvurunun sonucu garanti değildir.'], link: { href: GUIDE, label: 'Yabancı alıcılar rehberi' } },
      ] },
      { type: 'faq', h: 'Geliştiriciler', items: [
        { q: 'Projemi nasıl eklerim?', a: ['“Projenizi ücretsiz ekleyin” butonundan kayıt olun ve projeyi adım adım doldurun. Ekibimiz bilgileri kontrol ettikten sonra proje yayınlanır.'] },
      ] },
      { type: 'note', text: 'Bu sayfa genel bilgi içindir, hukuki danışmanlık değildir. İmzadan önce sözleşmeyi bir avukata inceletmenizi öneririz.' },
    ] },
    { id: 'gelistirici', h: 'Geliştirici misiniz? Projenizi ücretsiz yayınlayın', blocks: [{ type: 'steps', items: [
      { t: 'Kayıt olun', d: 'Ad, firma, telefon ve e-posta yeterlidir.' },
      { t: 'Projeyi adım adım doldurun', d: 'Adres ve haritada konum, daire tipleri ve fiyatlar, fotoğraflar, özellikler, ödeme koşulları, kampanya. Göndermeden önce kartın nasıl görüneceğini görürsünüz.' },
      { t: 'Kontrol edip yayınlıyoruz', d: 'Ekibimiz bilgileri kontrol eder ve projeyi yayınlar. Yapı ruhsatını yüklerseniz kontrolden sonra “Ruhsatlı” rozeti eklenir.' },
      { t: 'Alıcılar size doğrudan yazar', d: "Satış ofisinizin WhatsApp hattına. Panelde istatistikler: görüntülenme, WhatsApp tıklamaları, favoriye eklenme." },
    ] }, { type: 'p', text: 'Projeniz katalogda “Bilgi kartı” olarak varsa, sayfasındaki “Projenin sahibi misiniz? Sayfayı onaylayın” bağlantısını kullanın.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Projenizi ücretsiz ekleyin' }] },
  ],
};

export const en = {
  title: 'How LansmanBul works',
  description: 'New-build housing projects in Ankara: free, no commission, direct contact with the developer. Frequently asked questions.',
  subtitle: 'We bring new-build projects in Ankara together in one place. It is free for buyers, we take no commission, and you deal with the developer directly.',
  sections: [
    { h: 'In three steps', blocks: [{ type: 'steps', items: [
      { t: 'Search', d: 'Filter projects by district, neighbourhood, layout, delivery year and features. Save favourites and share your selection as a link.' },
      { t: 'Compare', d: 'Each project page shows the apartment types, construction stage, delivery date and how similar projects differ. Verified projects also show prices, floor plans and payment terms.' },
      { t: 'Message the developer directly', d: 'On verified projects the WhatsApp button opens a chat with the developer’s sales office. LansmanBul does not stand in between and takes no commission.' },
    ] }] },
    { h: 'Two kinds of project pages', blocks: [{ type: 'cards', items: [
      { t: 'Verified project', d: 'The developer has confirmed the details on the page.', s: 'Prices, photos, floor plans, payment terms and the developer’s WhatsApp are published as provided by the developer.' },
      { t: 'Info card', d: 'Compiled from public sources; the developer has not confirmed it yet.', s: 'Name, district and neighbourhood, apartment types, delivery date if known. We do not use other people’s photos; a map of the neighbourhood is shown instead.' },
    ] }] },
    { h: 'Why you can trust us', blocks: [{ type: 'list', items: [
      { t: 'Permit check.', d: 'The “Licensed” badge appears only after the developer has uploaded the building permit and our team has checked the document.' },
      { t: 'Prices with a known source.', d: 'We publish a price once the developer confirms it. If an info card shows a price, it comes from the developer’s own publication and the card says so.' },
      { t: 'Real travel times.', d: 'For projects with a verified location, times to the metro and shops follow actual roads, not a straight line.' },
      { t: 'No sign-up needed.', d: 'You can browse projects and message developers without registering.' },
    ] }, { type: 'cta', href: '/', label: 'See projects' }] },
    { id: 'siralama', h: 'How the list is ordered', blocks: [{ type: 'steps', items: [
      { t: 'Developers whose documents were recently checked', d: 'When a developer sends us its licence and delivered projects and we have checked them, one of its projects stays near the top for 30 days. Every developer gets this once, free of charge.' },
      { t: 'Verified projects', d: 'The developer confirmed the details itself.' },
      { t: 'Info cards', d: 'Projects under construction come first, completed ones after them. Projects with all apartments sold come last.' },
    ] }, { type: 'p', text: 'We take no payment for higher places. If a paid place ever appears, it will be clearly marked “Reklam” (advertisement). You can also sort by delivery date or date added.' }] },
    { id: 'sss', h: 'Frequently asked questions', blocks: [
      { type: 'faq', h: 'About LansmanBul', items: [
        { q: 'Is LansmanBul an estate agency?', a: ['No. LansmanBul is a catalogue of new-build projects. We do not sell apartments, charge buyers commission or take part in sales negotiations. You buy directly from the developer.'] },
        { q: 'Do buyers pay anything?', a: ['No. The catalogue is free for buyers and needs no sign-up.'] },
        { q: 'How do I contact the developer?', a: ['Tap “WhatsApp” on the page of a verified project; your message goes straight to the developer’s sales office. We do not see your conversation, we only count button taps anonymously.'] },
        { q: 'How do I save projects I like?', a: ['Tap the heart on the card. Favourites are stored in your own browser and can be shared as a link.'] },
        { q: 'I found a mistake in a project. What should I do?', a: ['Write to info@lansmanbul.com or on WhatsApp. We will check it and correct it.'], link: { href: WA, label: 'WhatsApp' } },
      ] },
      { type: 'faq', h: 'Prices and project details', items: [
        { q: 'Is the price on the site final?', a: ['No, it is a starting price. The exact price depends on the floor, the view and the payment terms; confirm the current price with the developer.'] },
        { q: 'Why do some projects have no price or photos?', a: ['These are info cards: the developer has not confirmed the page yet. We do not publish a price without a known source, and we do not use other people’s photos without permission. Prices and photos are added once the developer confirms the page.'] },
        { q: 'What does the “Licensed” badge mean?', a: ['The developer uploaded the building permit (yapı ruhsatı) and our team checked the document. The badge does not replace your own checks: verify the permit with the municipality and the title record with the land registry office.'] },
        { q: 'What does “Documents checked” mean?', a: ['We checked the developer’s contractor licence against the official register, and the delivered projects shown on the page against occupancy permits or on site. It does not guarantee delivery of the new project; please review the documents yourself before signing.'] },
      ] },
      { type: 'faq', h: 'Before you buy', items: [
        { q: 'What is the difference between kat irtifakı and kat mülkiyeti?', a: ['Kat irtifakı (construction servitude) is a right recorded in the title deed for a building that is not finished yet. It is tied to your apartment’s share of the land.', 'Kat mülkiyeti (condominium ownership) is ownership of the apartment itself in a completed building. Once the occupancy permit (iskan) is issued, kat irtifakı is converted into kat mülkiyeti.', 'If the developer has stated the title status, it is shown on the project page.'], src: { ...LAW, label: 'Condominium Law No. 634' } },
        { q: 'What should I check when buying off-plan?', a: ['Ask for the building permit: a prepaid housing sale contract cannot be signed with a consumer before the permit is issued.', 'The contract must be either a written contract made together with the transfer of kat irtifakı at the land registry, or a promise-of-sale contract drawn up by a notary.', 'You can withdraw within 14 days of signing without giving a reason. Delivery may not take longer than 48 months.', 'For projects with 30 or more homes, the developer must provide building completion insurance or another guarantee before sales start. Ask to see it.'], src: { ...OFFPLAN, label: 'Ministry of Trade, 5 March 2026' } },
        { q: 'Can I buy in instalments or with a mortgage?', a: ['If the developer offers instalments or has stated that the project is eligible for a bank loan, this is shown under “Payment terms”. The bank decides on the loan, its amount and its rate.'] },
        { q: 'I am a foreigner. Can I apply for a residence permit or citizenship by buying a home?', a: ['Citizens of most countries can buy a home. A residence permit requires property worth at least $200,000 and citizenship at least $400,000, with a commitment not to sell for three years in the case of citizenship. The value is set by an official valuation report, and approval is not guaranteed.'], link: { href: GUIDE, label: 'Guide for foreign buyers' } },
      ] },
      { type: 'faq', h: 'For developers', items: [
        { q: 'How do I add my project?', a: ['Register via “List your project for free” and fill in the project step by step. It is published after our team has checked the details.'] },
      ] },
      { type: 'note', text: 'This page is general information, not legal advice. We recommend having a lawyer review the contract before you sign.' },
    ] },
    { id: 'gelistirici', h: 'A developer? List your project for free', blocks: [{ type: 'steps', items: [
      { t: 'Register', d: 'Name, company, phone and e-mail are enough.' },
      { t: 'Fill in the project step by step', d: 'Address and map pin, layouts and prices, photos, features, payment terms, offer. You see the card preview before sending.' },
      { t: 'We check and publish', d: 'Our team checks the details and publishes the project. If you upload the building permit, the “Licensed” badge is added after the check.' },
      { t: 'Buyers message you directly', d: 'On your sales office’s WhatsApp. Your panel shows views, WhatsApp taps and favourites.' },
    ] }, { type: 'p', text: 'If your project is already in the catalogue as an “Info card”, use the “Is this your project? Confirm the page” link on its page.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Add your project for free' }] },
  ],
};

export const ru = {
  title: 'Как работает LansmanBul',
  description: 'Новостройки Анкары: бесплатно, без комиссии, напрямую с застройщиком. Частые вопросы.',
  subtitle: 'Мы собираем новостройки Анкары в одном месте. Для покупателя это бесплатно, комиссию мы не берём, а с застройщиком вы общаетесь напрямую.',
  sections: [
    { h: 'Три шага', blocks: [{ type: 'steps', items: [
      { t: 'Ищите', d: 'Выбирайте проекты по району, кварталу, планировке, году сдачи и удобствам. Подборку можно сохранить в избранное или отправить ссылкой.' },
      { t: 'Сравнивайте', d: 'На странице проекта указаны планировки, этап стройки, срок сдачи и отличия похожих проектов. У подтверждённых проектов есть также цены, планы и условия оплаты.' },
      { t: 'Пишите застройщику напрямую', d: 'У подтверждённых проектов кнопка WhatsApp открывает чат с отделом продаж застройщика. LansmanBul не участвует в переписке и не берёт комиссию.' },
    ] }] },
    { h: 'Два вида страниц', blocks: [{ type: 'cards', items: [
      { t: 'Подтверждённый проект', d: 'Данные на странице подтвердил застройщик.', s: 'Цены, фото, планировки, условия оплаты и WhatsApp публикуем в том виде, в каком их дал застройщик.' },
      { t: 'Справочная карточка', d: 'Собрана из открытых источников, застройщик её ещё не подтвердил.', s: 'Название, район и квартал, планировки, срок сдачи, если он известен. Чужие фотографии не используем: вместо них показываем карту квартала.' },
    ] }] },
    { h: 'Почему нам можно доверять', blocks: [{ type: 'list', items: [
      { t: 'Проверка разрешения.', d: 'Отметку «Есть разрешение» ставим, только когда застройщик загрузил разрешение на строительство (yapı ruhsatı) и мы проверили документ.' },
      { t: 'Цена с понятным источником.', d: 'Публикуем цену, когда её подтвердил застройщик. Если цена есть на справочной карточке, она взята из публикации самой фирмы, и это указано рядом.' },
      { t: 'Реальное время в пути.', d: 'У проектов с проверенным адресом время до метро и магазинов считаем по дорогам, а не по прямой.' },
      { t: 'Регистрация не нужна.', d: 'Смотреть проекты и писать застройщикам можно без регистрации.' },
    ] }, { type: 'cta', href: '/', label: 'Смотреть проекты' }] },
    { id: 'siralama', h: 'В каком порядке показаны проекты', blocks: [{ type: 'steps', items: [
      { t: 'Застройщики, чьи документы мы недавно проверили', d: 'Застройщик присылает лицензию и сданные проекты, мы их сверяем, и один его проект 30 дней стоит в верхних рядах. Каждая фирма получает это один раз и бесплатно.' },
      { t: 'Подтверждённые проекты', d: 'Данные подтвердил сам застройщик.' },
      { t: 'Справочные карточки', d: 'Сначала строящиеся, затем сданные. Проекты, где проданы все квартиры, стоят в самом конце.' },
    ] }, { type: 'p', text: 'За место выше мы денег не берём. Если когда-нибудь появится платное место, на нём будет ясно написано «Reklam» (реклама). Можно выбрать и другой порядок: по сроку сдачи или дате добавления.' }] },
    { id: 'sss', h: 'Частые вопросы', blocks: [
      { type: 'faq', h: 'О LansmanBul', items: [
        { q: 'LansmanBul — это агентство недвижимости?', a: ['Нет. LansmanBul — каталог новостроек. Мы не продаём квартиры, не берём комиссию с покупателя и не участвуем в переговорах о продаже. Квартиру вы покупаете напрямую у застройщика.'] },
        { q: 'Покупатель что-нибудь платит?', a: ['Нет. Для покупателей каталог бесплатный, регистрация не нужна.'] },
        { q: 'Как связаться с застройщиком?', a: ['На странице подтверждённого проекта нажмите «WhatsApp»: сообщение уйдёт сразу в отдел продаж. Переписку мы не видим, только считаем количество нажатий, без имён.'] },
        { q: 'Как сохранить понравившиеся проекты?', a: ['Нажмите на сердечко на карточке. Избранное хранится в вашем браузере, список можно отправить ссылкой.'] },
        { q: 'В описании проекта ошибка. Что делать?', a: ['Напишите на info@lansmanbul.com или в WhatsApp. Мы проверим и исправим.'], link: { href: WA, label: 'WhatsApp' } },
      ] },
      { type: 'faq', h: 'Цены и данные о проектах', items: [
        { q: 'Цена на сайте окончательная?', a: ['Нет, это начальная цена. Точная зависит от этажа, вида из окон и условий оплаты, поэтому уточняйте её у застройщика.'] },
        { q: 'Почему у некоторых проектов нет цены и фото?', a: ['Это справочные карточки: застройщик ещё не подтвердил страницу. Цену без известного источника мы не пишем и чужие фото без разрешения не используем. Когда застройщик подтвердит страницу, цены и фото появятся.'] },
        { q: 'Что означает отметка «Есть разрешение»?', a: ['Застройщик загрузил разрешение на строительство (yapı ruhsatı), и мы проверили документ. Отметка не заменяет вашу собственную проверку: разрешение можно уточнить в муниципалитете (belediye), а запись о праве — в кадастре (tapu müdürlüğü).'] },
        { q: 'Что значит «Документы проверены»?', a: ['Мы сверили лицензию застройщика с официальным реестром, а показанные на странице сданные проекты — с актом ввода (iskân) или на месте. Это не гарантия сдачи нового проекта: перед договором посмотрите документы и сами.'] },
      ] },
      { type: 'faq', h: 'Перед покупкой', items: [
        { q: 'Чем kat irtifakı отличается от kat mülkiyeti?', a: ['Kat irtifakı — право, которое записывают в тапу, пока дом ещё не достроен. Оно привязано к доле земли, приходящейся на вашу квартиру.', 'Kat mülkiyeti — право собственности на саму квартиру в готовом доме. После получения iskan (разрешения на заселение) kat irtifakı переводят в kat mülkiyeti.', 'Если застройщик сообщил, какое право оформлено сейчас, это указано на странице проекта.'], src: { ...LAW, label: 'Закон № 634 о поэтажной собственности' } },
        { q: 'На что смотреть при покупке квартиры в строящемся доме?', a: ['Попросите разрешение на строительство: до его получения застройщик не вправе заключать с покупателем договор с предоплатой.', 'Договор заключают либо письменно вместе с передачей kat irtifakı в кадастре, либо у нотариуса в форме satış vaadi (обещание продажи).', 'В течение 14 дней после заключения договора можно отказаться без объяснения причин. Срок передачи квартиры не может превышать 48 месяцев.', 'Если в проекте 30 квартир и больше, до начала продаж застройщик обязан оформить страхование завершения строительства или другую гарантию. Попросите показать документ.'], src: { ...OFFPLAN, label: 'Министерство торговли Турции, 5 марта 2026' } },
        { q: 'Можно ли купить в рассрочку или в ипотеку?', a: ['Если застройщик даёт рассрочку или сообщил, что проект подходит для банковского кредита, это указано в блоке «Условия оплаты». Решение о кредите, сумму и ставку определяет банк.'] },
        { q: 'Я иностранец. Можно ли через покупку квартиры подать на ВНЖ или гражданство?', a: ['Граждане большинства стран могут купить жильё в Турции. Для ВНЖ нужна недвижимость стоимостью от 200 000 $, для гражданства — от 400 000 $ с обязательством не продавать её три года. Стоимость определяет официальный отчёт об оценке, а одобрение заявления не гарантировано.'], link: { href: GUIDE, label: 'Гид для иностранных покупателей' } },
      ] },
      { type: 'faq', h: 'Застройщикам', items: [
        { q: 'Как добавить проект?', a: ['Зарегистрируйтесь по кнопке «Добавить проект бесплатно» и заполните проект по шагам. Он появится на сайте после нашей проверки.'] },
      ] },
      { type: 'note', text: 'Это общая информация, а не юридическая консультация. Перед подписанием договора советуем показать его юристу.' },
    ] },
    { id: 'gelistirici', h: 'Вы застройщик? Разместите проект бесплатно', blocks: [{ type: 'steps', items: [
      { t: 'Зарегистрируйтесь', d: 'Нужны имя, компания, телефон и e-mail.' },
      { t: 'Заполните проект по шагам', d: 'Адрес и точка на карте, планировки и цены, фото, удобства, условия оплаты, акция. Перед отправкой видно, как будет выглядеть карточка.' },
      { t: 'Мы проверяем и публикуем', d: 'Проверяем данные и публикуем проект. Если загрузить yapı ruhsatı, после проверки появится отметка «Есть разрешение».' },
      { t: 'Покупатели пишут вам напрямую', d: 'В WhatsApp отдела продаж. В кабинете — статистика: просмотры, нажатия WhatsApp, добавления в избранное.' },
    ] }, { type: 'p', text: 'Если ваш проект уже есть в каталоге как «Справочная карточка», нажмите «Это ваш проект? Подтвердите страницу» на его странице.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Добавить проект бесплатно' }] },
  ],
};

export const ar = {
  title: 'كيف يعمل LansmanBul',
  description: 'مشاريع الإسكان الجديدة في أنقرة: مجانًا وبلا عمولة وتواصل مباشر مع المطوّر. الأسئلة الشائعة.',
  subtitle: 'نجمع مشاريع الإسكان الجديدة في أنقرة في مكان واحد. الخدمة مجانية للمشتري ولا نأخذ عمولة، وتتواصل مع المطوّر مباشرةً.',
  sections: [
    { h: 'في ثلاث خطوات', blocks: [{ type: 'steps', items: [
      { t: 'ابحث', d: 'صفِّ المشاريع حسب المنطقة والحي ونوع الشقة وسنة التسليم والمزايا. احفظ ما يعجبك في المفضلة وشارك اختيارك برابط.' },
      { t: 'قارن', d: 'تعرض صفحة المشروع أنواع الشقق ومرحلة البناء وموعد التسليم وأوجه الاختلاف عن المشاريع المشابهة. وفي المشاريع الموثّقة تجد أيضًا الأسعار والمخططات وشروط الدفع.' },
      { t: 'راسل المطوّر مباشرةً', d: 'في المشاريع الموثّقة يفتح زر واتساب محادثة مع مكتب مبيعات المطوّر. لا يتدخل LansmanBul ولا يأخذ عمولة.' },
    ] }] },
    { h: 'نوعان من صفحات المشاريع', blocks: [{ type: 'cards', items: [
      { t: 'مشروع موثّق', d: 'أكّد المطوّر المعلومات الواردة في الصفحة.', s: 'ننشر الأسعار والصور والمخططات وشروط الدفع ورقم واتساب كما قدّمها المطوّر.' },
      { t: 'بطاقة معلومات', d: 'جُمعت من مصادر عامة ولم يؤكدها المطوّر بعد.', s: 'الاسم والمنطقة والحي وأنواع الشقق وموعد التسليم إن كان معروفًا. لا نستخدم صور الآخرين، بل نعرض بدلًا منها خريطة الحي.' },
    ] }] },
    { h: 'لماذا يمكنك الوثوق بنا', blocks: [{ type: 'list', items: [
      { t: 'التحقق من الرخصة.', d: 'لا تظهر شارة «مرخّص» إلا بعد أن يرفع المطوّر رخصة البناء ويتحقق فريقنا من المستند.' },
      { t: 'سعر معروف المصدر.', d: 'ننشر السعر بعد أن يؤكده المطوّر. وإذا ظهر سعر في بطاقة معلومات فهو مأخوذ مما نشرته الشركة نفسها، ونذكر ذلك بجانبه.' },
      { t: 'أوقات تنقّل حقيقية.', d: 'في المشاريع التي تحققنا من موقعها نحسب الوقت إلى المترو والمتاجر عبر الطرق الفعلية لا بخط مستقيم.' },
      { t: 'بلا تسجيل.', d: 'يمكنك تصفّح المشاريع ومراسلة المطوّرين دون إنشاء حساب.' },
    ] }, { type: 'cta', href: '/', label: 'عرض المشاريع' }] },
    { id: 'siralama', h: 'كيف يتم ترتيب المشاريع', blocks: [{ type: 'steps', items: [
      { t: 'شركات تم التحقق من وثائقها حديثًا', d: 'عندما ترسل الشركة رخصتها ومشاريعها المُسلَّمة ونتحقق منها، يبقى أحد مشاريعها في الصفوف الأولى لمدة 30 يومًا. تحصل كل شركة على ذلك مرة واحدة ومجانًا.' },
      { t: 'المشاريع الموثّقة', d: 'أكّد المطوّر بياناتها بنفسه.' },
      { t: 'بطاقات المعلومات', d: 'تأتي المشاريع قيد الإنشاء أولًا ثم المشاريع المكتملة. والمشاريع التي بيعت جميع شققها تأتي في النهاية.' },
    ] }, { type: 'p', text: 'لا نتقاضى أي مبلغ مقابل المراكز الأولى. وإذا ظهر مستقبلًا مكان مدفوع فسيُكتب عليه بوضوح «Reklam» (إعلان). يمكنك أيضًا الترتيب حسب موعد التسليم أو تاريخ الإضافة.' }] },
    { id: 'sss', h: 'الأسئلة الشائعة', blocks: [
      { type: 'faq', h: 'عن LansmanBul', items: [
        { q: 'هل LansmanBul مكتب عقارات؟', a: ['لا. LansmanBul كتالوج لمشاريع الإسكان الجديدة. لا نبيع الشقق ولا نأخذ عمولة من المشتري ولا نشارك في مفاوضات البيع. تشتري مباشرةً من المطوّر.'] },
        { q: 'هل يدفع المشتري أي رسوم؟', a: ['لا. الكتالوج مجاني للمشترين ولا يتطلب تسجيلًا.'] },
        { q: 'كيف أتواصل مع المطوّر؟', a: ['اضغط «واتساب» في صفحة المشروع الموثّق، فتصل رسالتك مباشرةً إلى مكتب المبيعات. لا نرى محادثتك، وإنما نحصي عدد النقرات دون أسماء.'] },
        { q: 'كيف أحفظ المشاريع التي أعجبتني؟', a: ['اضغط على علامة القلب في البطاقة. تُحفظ المفضلة في متصفحك ويمكن مشاركتها برابط.'] },
        { q: 'وجدت خطأً في معلومات مشروع. ماذا أفعل؟', a: ['راسلنا على info@lansmanbul.com أو عبر واتساب، وسنتحقق ونصحّح.'], link: { href: WA, label: 'واتساب' } },
      ] },
      { type: 'faq', h: 'الأسعار ومعلومات المشاريع', items: [
        { q: 'هل السعر في الموقع نهائي؟', a: ['لا، إنه سعر ابتدائي. يتوقف السعر الدقيق على الطابق والإطلالة وشروط الدفع، فتأكد من السعر الحالي لدى المطوّر.'] },
        { q: 'لماذا لا توجد أسعار وصور لبعض المشاريع؟', a: ['هذه بطاقات معلومات لم يؤكدها المطوّر بعد. لا ننشر سعرًا مجهول المصدر ولا نستخدم صور الآخرين دون إذن. تُضاف الأسعار والصور عندما يؤكد المطوّر الصفحة.'] },
        { q: 'ماذا تعني شارة «مرخّص»؟', a: ['رفع المطوّر رخصة البناء (yapı ruhsatı) وتحقق فريقنا من المستند. لا تغني الشارة عن تحققك بنفسك: تأكد من الرخصة لدى البلدية ومن سجل الملكية لدى مديرية الطابو.'] },
        { q: 'ماذا تعني عبارة «تم التحقق من الوثائق»؟', a: ['راجعنا رخصة المطوّر في السجل الرسمي، والمشاريع المُسلَّمة المعروضة في الصفحة عبر رخصة الإسكان أو بالمعاينة. هذا لا يضمن تسليم المشروع الجديد، لذا راجع الوثائق بنفسك قبل توقيع العقد.'] },
      ] },
      { type: 'faq', h: 'قبل الشراء', items: [
        { q: 'ما الفرق بين kat irtifakı وkat mülkiyeti؟', a: ['Kat irtifakı حق يُسجَّل في الطابو لمبنى لم يكتمل بعد، ويرتبط بحصة شقتك من الأرض.', 'Kat mülkiyeti ملكية الشقة نفسها في مبنى مكتمل. بعد صدور إذن السكن (iskan) يُحوَّل kat irtifakı إلى kat mülkiyeti.', 'إذا صرّح المطوّر بوضع الطابو فستجده في صفحة المشروع.'], src: { ...LAW, label: 'قانون ملكية الطوابق رقم 634' } },
        { q: 'ما الذي ينبغي الانتباه إليه عند شراء شقة قيد الإنشاء؟', a: ['اطلب رخصة البناء: لا يجوز إبرام عقد بيع مسكن بدفعات مسبقة مع المستهلك قبل صدورها.', 'يجب أن يكون العقد مكتوبًا مع نقل kat irtifakı في الطابو، أو عقد وعد بالبيع ينظّمه كاتب العدل.', 'يحق لك التراجع خلال 14 يومًا من تاريخ العقد دون ذكر سبب. ولا يجوز أن تتجاوز مدة التسليم 48 شهرًا.', 'في المشاريع التي تضم 30 مسكنًا أو أكثر يجب على المطوّر توفير تأمين إتمام البناء أو ضمان آخر قبل بدء البيع. اطلب الاطلاع على المستند.'], src: { ...OFFPLAN, label: 'وزارة التجارة التركية، 5 مارس 2026' } },
        { q: 'هل يمكنني الشراء بالتقسيط أو بتمويل بنكي؟', a: ['إذا كان المطوّر يقدّم التقسيط أو صرّح بأن المشروع مؤهل للقرض البنكي فستجد ذلك في قسم «شروط الدفع». البنك هو من يقرر القرض ومبلغه وفائدته.'] },
        { q: 'أنا أجنبي. هل يمكنني التقدم للإقامة أو الجنسية بشراء مسكن؟', a: ['يحق لمواطني معظم الدول شراء مسكن. تتطلب الإقامة عقارًا لا تقل قيمته عن 200,000 $، وتتطلب الجنسية ما لا يقل عن 400,000 $ مع التعهد بعدم البيع ثلاث سنوات. يحدد القيمةَ تقريرُ تقييم رسمي، والموافقة على الطلب غير مضمونة.'], link: { href: GUIDE, label: 'دليل المشترين الأجانب' } },
      ] },
      { type: 'faq', h: 'للمطوّرين', items: [
        { q: 'كيف أضيف مشروعي؟', a: ['سجّل عبر زر «أضف مشروعك مجانًا» واملأ المشروع خطوة بخطوة. يُنشر المشروع بعد أن يتحقق فريقنا من المعلومات.'] },
      ] },
      { type: 'note', text: 'هذه الصفحة معلومات عامة وليست استشارة قانونية. ننصح بعرض العقد على محامٍ قبل التوقيع.' },
    ] },
    { id: 'gelistirici', h: 'هل أنت مطوّر؟ انشر مشروعك مجانًا', blocks: [{ type: 'steps', items: [
      { t: 'سجّل', d: 'يكفي الاسم والشركة والهاتف والبريد الإلكتروني.' },
      { t: 'املأ المشروع خطوة بخطوة', d: 'العنوان والموقع على الخريطة، أنواع الشقق والأسعار، الصور، المزايا، شروط الدفع، العرض. ترى معاينة البطاقة قبل الإرسال.' },
      { t: 'نراجع وننشر', d: 'يتحقق فريقنا من المعلومات وينشر المشروع. وإذا رفعت رخصة البناء تُضاف شارة «مرخّص» بعد التحقق.' },
      { t: 'يراسلك المشترون مباشرةً', d: 'على واتساب مكتب مبيعاتك. في لوحتك إحصاءات المشاهدات ونقرات واتساب والإضافة إلى المفضلة.' },
    ] }, { type: 'p', text: 'إن كان مشروعك موجودًا في الكتالوج كـ«بطاقة معلومات»، استخدم رابط «هل هذا مشروعك؟ أكّد الصفحة» في صفحته.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'أضف مشروعك مجانًا' }] },
  ],
};
