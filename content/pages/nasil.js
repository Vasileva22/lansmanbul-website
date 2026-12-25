// «Nasıl çalışır / SSS». Каждое обещание здесь должно совпадать с тем, что сайт делает на самом деле.
// Факты о праве сверены 25.12.2026: KMK 634 (kat irtifakı / kat mülkiyeti), памятка Министерства торговли от 05.03.2026
// (ön ödemeli konut), invest.gov.tr (гражданство). Порог ВНЖ 200.000 $ — административный, см. yabanci.js.
const LAW = { url: 'https://www.lexpera.com.tr/mevzuat/kanunlar/kat-mulkiyeti-kanunu-634' };
const OFFPLAN = { url: 'https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/on-odemeli-konut-satis-sozlesmeleri-hakkinda-bilgilendirme' };
const GUIDE = '/yabanci-alicilar';
const WA = 'https://wa.me/905459418536';

export const tr = {
  title: 'LansmanBul nasıl çalışır',
  description: 'Ankara\'daki yeni konut projeleri: ücretsiz, komisyonsuz, firmayla doğrudan iletişim. Sık sorulan sorular.',
  subtitle: 'Ankara\'daki yeni konut projelerini tek yerde karşılaştırın, doğrudan firmayla görüşün. Alıcıdan ücret veya komisyon almayız.',
  sections: [
    { h: 'Üç adımda', blocks: [{ type: 'steps', items: [
      { t: 'Arayın', d: 'Projeleri ilçe, mahalle, daire tipi, teslim yılı ve özelliklere göre filtreleyin. Beğendiklerinizi favorilere ekleyin, seçiminizi bağlantı olarak paylaşın.' },
      { t: 'Karşılaştırın', d: 'Proje sayfasında daire tipleri, inşaat aşaması, teslim tarihi ve benzer projelerle farklar yer alır. Onaylı projelerde fiyatlar, planlar ve ödeme koşulları da bulunur.' },
      { t: 'Firmaya doğrudan ulaşın', d: 'Onaylı projelerde firmanın satış ofisini arayabilir veya WhatsApp’tan yazabilirsiniz. LansmanBul araya girmez ve komisyon almaz.' },
    ] }] },
    { h: 'İki tür proje sayfası', blocks: [{ type: 'cards', items: [
      { t: 'Onaylı proje', d: 'Sayfadaki bilgileri firma onayladı.', s: 'Fiyatlar, fotoğraflar, planlar, ödeme koşulları ve satış ofisinin telefonu firmanın verdiği biçimde yayınlanır.' },
      { t: 'Bilgi kartı', d: 'Kamuya açık kaynaklardan derlenir; firma henüz onaylamadı.', s: 'Ad, ilçe ve mahalle, daire tipleri, bilinen teslim tarihi. Fotoğraf ve fiyat, firma onayladıktan sonra eklenir.' },
    ] }] },
    { h: 'Neden güvenebilirsiniz', blocks: [{ type: 'list', items: [
      { t: 'Firma geçmişi.', d: 'Firma yetki belgesini ve teslim ettiği projeleri gönderdiğinde bunları kontrol eder, proje sayfasında gösteririz.' },
      { t: 'Ruhsat kontrolü.', d: '“Ruhsatlı” rozetini yalnızca yapı ruhsatını kontrol ettikten sonra veririz.' },
      { t: 'Fiyat firmadan.', d: 'Fiyatı yalnızca firma onayladığında yayınlarız.' },
      { t: 'Aracı yok.', d: 'Firmayla doğrudan görüşürsünüz, komisyon ödemezsiniz.' },
    ] }, { type: 'cta', href: '/', label: 'Projeleri gör' }] },
    { id: 'siralama', h: 'Projeler hangi sırayla gösterilir', blocks: [{ type: 'steps', items: [
      { t: 'Belgeleri yeni kontrol edilen firmalar', d: 'Firmanın bir projesi 30 gün üst sıralarda yer alır. Her firma bu hakkı bir kez ve ücretsiz kullanır.' },
      { t: 'Onaylı projeler', d: 'Bilgilerini firmanın kendisi onaylamıştır.' },
      { t: 'Bilgi kartları', d: 'Kamuya açık kaynaklardan derlenmiştir.' },
    ] }, { type: 'p', text: 'Her grupta en son güncellenen proje önde yer alır. Güncelleme sayılması için fiyat, fotoğraf veya inşaat aşaması gerçekten değişmelidir; bir proje bu yolla en fazla 7 günde bir öne çıkar. Tüm daireleri satılan projeler sona geçer. Sıra için ödeme almıyoruz; ileride ücretli bir yer olursa üzerinde açıkça “Reklam” yazar.' }] },
    { id: 'sss', h: 'Sık sorulan sorular', blocks: [
      { type: 'faq', h: 'LansmanBul hakkında', items: [
        { q: 'LansmanBul bir emlak ofisi mi?', a: ['Hayır. LansmanBul bir yeni konut projeleri kataloğudur. Daire satmayız, alıcıdan komisyon almayız ve satış görüşmelerine katılmayız. Satın almayı doğrudan firmayla yaparsınız.'] },
        { q: 'Alıcı olarak ücret öder miyim?', a: ['Hayır. Katalog alıcılar için ücretsizdir ve üyelik gerekmez.'] },
        { q: 'Firmayla nasıl iletişime geçerim?', a: ['Onaylı projelerin sayfasındaki telefon veya WhatsApp butonuna basın; doğrudan firmanın satış ofisine ulaşırsınız. Yazışmalarınızı görmeyiz.'] },
        { q: 'Beğendiğim projeleri nasıl kaydederim?', a: ['Karttaki kalp işaretine basın. Favorileriniz bu cihazdaki tarayıcınızda saklanır; sayfayı kapatsanız da silinmez. Tarayıcı verilerini temizlerseniz silinir.', 'Listeyi başka bir cihazda açmak için “Favorilerim” sayfasında “Linki kopyala” butonuna basın ve kopyalanan linki kendinize gönderin.'] },
        { q: 'Bir projede hata buldum. Ne yapmalıyım?', a: ['info@lansmanbul.com adresine veya WhatsApp’tan yazın; kontrol edip düzeltiriz.'], link: { href: WA, label: 'WhatsApp' } },
      ] },
      { type: 'faq', h: 'Fiyat ve proje bilgileri', items: [
        { q: 'Sitedeki fiyat kesin mi?', a: ['Hayır, başlangıç fiyatıdır. Kesin fiyat kata, cepheye ve ödeme şekline göre değişir; güncel fiyatı firmadan teyit edin.'] },
        { q: 'Bazı projelerde neden fiyat ve fotoğraf yok?', a: ['Bu projelerin sayfasını firma henüz onaylamadı. Fiyatı ve fotoğrafları firmadan alır, onayından sonra yayınlarız.'] },
        { q: '“Ruhsatlı” rozeti ne anlama gelir?', a: ['Firma yapı ruhsatını yükledi ve ekibimiz belgeyi kontrol etti. Bu rozet satın alma öncesi kontrolün yerini tutmaz: ruhsatı belediyeden, tapu kaydını tapu müdürlüğünden ayrıca doğrulayın.'] },
        { q: '“Belgeleri kontrol edildi” ne demek?', a: ['Firmanın müteahhitlik yetki belgesini resmî kayıttan, teslim ettiği projeleri iskân belgesinden veya yerinde kontrol ettik. Bu, yeni projenin zamanında biteceğini garanti etmez; sözleşmeden önce belgeleri siz de inceleyin.'] },
      ] },
      { type: 'faq', h: 'Satın almadan önce', items: [
        { q: 'Kat irtifakı ile kat mülkiyeti arasındaki fark nedir?', a: ['Kat irtifakı, henüz tamamlanmamış binada dairenizin arsa payına bağlı olarak tapuya kaydedilen haktır.', 'Kat mülkiyeti, tamamlanmış binadaki dairenin kendi mülkiyetidir. Yapı kullanma izin belgesi (iskân) alındıktan sonra kat irtifakı kat mülkiyetine çevrilir.', 'Firma tapu durumunu bildirdiyse proje sayfasında yazar.'], src: { ...LAW, label: '634 sayılı Kat Mülkiyeti Kanunu' } },
        { q: 'İnşaat hâlindeki bir daireyi alırken nelere dikkat etmeliyim?', a: ['Yapı ruhsatını isteyin: ruhsat alınmadan tüketiciyle ön ödemeli konut satış sözleşmesi yapılamaz.', 'Firma, sözleşmeden en az bir gün önce size ön bilgilendirme formu vermelidir.', 'Sözleşme, tapuda kat irtifakı devriyle birlikte yazılı olarak ya da noterde düzenleme şeklinde satış vaadi sözleşmesi olarak yapılmalıdır.', 'Sözleşme tarihinden itibaren 14 gün içinde gerekçe göstermeden cayabilirsiniz; bildirimi noter aracılığıyla yapın. Sözleşmeden sonraki 24 ay içinde de vazgeçebilirsiniz; bu durumda firma, süreye göre sözleşme bedelinin %2 ile %8’i arasında tazminat ve masraf isteyebilir.', 'Teslim süresi 48 ayı geçemez.', '30 ve daha fazla konutlu projelerde firma satıştan önce bina tamamlama sigortası veya başka bir teminat sağlamak zorundadır; belgesini isteyin. 30’dan az konutlu projelerde teminat zorunlu değildir; firmanın önceki projelerini özellikle inceleyin.'], src: { ...OFFPLAN, label: 'Ticaret Bakanlığı, 5 Mart 2026' } },
        { q: 'Taksitle veya krediyle alabilir miyim?', a: ['Firma taksit sunduğunu veya projenin banka kredisine uygun olduğunu bildirdiyse, bu bilgi “Ödeme koşulları” bölümünde yer alır. Kredi kararını, tutarını ve faizini banka belirler.'] },
        { q: 'Yabancıyım. Daire alarak ikamet izni veya vatandaşlık başvurusu yapabilir miyim?', a: ['Çoğu ülkenin vatandaşı konut satın alabilir. İkamet izni için kendi oturacağınız, en az 200.000 $ değerinde bir konutun tapusu gerekir; satış vaadi sözleşmesi tek başına yetmez.', 'Vatandaşlık için en az 400.000 $ değerinde taşınmaz ve üç yıl satmama şartı aranır. Değeri resmî değerleme raporu belirler; başvurunun sonucu garanti değildir.'], link: { href: GUIDE, label: 'Yabancı alıcılar rehberi' } },
      ] },
      { type: 'note', text: 'Bu sayfa genel bilgi içindir, hukuki danışmanlık değildir. İmzadan önce sözleşmeyi bir avukata inceletmenizi öneririz.' },
      { type: 'faq', h: 'Müteahhitler ve inşaat firmaları', items: [
        { q: 'Projemi nasıl eklerim?', a: ['“Projenizi ücretsiz ekleyin” butonundan kayıt olun; projeyi, fotoğrafları ve fiyatları adım adım ekleyin. Bilgileri genellikle 1 iş günü içinde kontrol eder, ardından projeyi yayınlarız.'] },
      ] },
    ] },
    { id: 'gelistirici', h: 'Müteahhit misiniz? Projenizi ücretsiz ekleyin', blocks: [{ type: 'steps', items: [
      { t: 'Kayıt olun', d: 'Ad, firma, telefon ve e-posta yeterlidir.' },
      { t: 'Projeyi adım adım doldurun', d: 'Adres ve haritada konum, daire tipleri ve fiyatlar, fotoğraflar, özellikler, ödeme koşulları, kampanya. Göndermeden önce kartın nasıl görüneceğini görürsünüz.' },
      { t: 'Kontrol edip yayınlıyoruz', d: 'Bilgileri genellikle 1 iş günü içinde kontrol eder ve projeyi yayınlarız. Yapı ruhsatını yüklerseniz kontrolden sonra “Ruhsatlı” rozeti eklenir.' },
      { t: 'Alıcılar size doğrudan ulaşır', d: "Satış ofisinizi arar veya WhatsApp’tan yazar. Panelde istatistikler: görüntülenme, WhatsApp tıklamaları, favoriye eklenme." },
    ] }, { type: 'p', text: 'Projeniz katalogda “Bilgi kartı” olarak varsa, sayfasındaki “Projenin sahibi misiniz? Sayfayı onaylayın” bağlantısını kullanın.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Projenizi ücretsiz ekleyin' }] },
  ],
};

export const en = {
  title: 'How LansmanBul works',
  description: 'New-build housing projects in Ankara: free, no commission, direct contact with the developer. Frequently asked questions.',
  subtitle: 'Compare new-build projects in Ankara in one place and talk to the developer directly. We charge buyers no fee and no commission.',
  sections: [
    { h: 'In three steps', blocks: [{ type: 'steps', items: [
      { t: 'Search', d: 'Filter projects by district, neighbourhood, layout, delivery year and features. Save favourites and share your selection as a link.' },
      { t: 'Compare', d: 'Each project page shows the apartment types, construction stage, delivery date and how similar projects differ. Verified projects also show prices, floor plans and payment terms.' },
      { t: 'Contact the developer directly', d: 'On verified projects you can call the developer’s sales office or write on WhatsApp. LansmanBul does not stand in between and takes no commission.' },
    ] }] },
    { h: 'Two kinds of project pages', blocks: [{ type: 'cards', items: [
      { t: 'Verified project', d: 'The developer has confirmed the details on the page.', s: 'Prices, photos, floor plans, payment terms and the sales office phone are published as provided by the developer.' },
      { t: 'Info card', d: 'Compiled from public sources; the developer has not confirmed it yet.', s: 'Name, district and neighbourhood, apartment types, delivery date if known. Photos and prices are added once the developer confirms them.' },
    ] }] },
    { h: 'Why you can trust us', blocks: [{ type: 'list', items: [
      { t: 'Developer’s track record.', d: 'When a developer sends us its licence and delivered projects, we check them and show them on the project page.' },
      { t: 'Permit check.', d: 'The “Licensed” badge appears only after we have checked the building permit.' },
      { t: 'Prices from the developer.', d: 'We publish a price only once the developer confirms it.' },
      { t: 'No middlemen.', d: 'You deal with the developer directly and pay no commission.' },
    ] }, { type: 'cta', href: '/', label: 'See projects' }] },
    { id: 'siralama', h: 'How the list is ordered', blocks: [{ type: 'steps', items: [
      { t: 'Developers whose documents were recently checked', d: 'One of the developer’s projects stays near the top for 30 days. Every developer gets this once, free of charge.' },
      { t: 'Verified projects', d: 'The developer confirmed the details itself.' },
      { t: 'Info cards', d: 'Compiled from public sources.' },
    ] }, { type: 'p', text: 'Within each group, the most recently updated project comes first. An update counts only if the price, photos or construction stage really changed, and it can move a project up at most once every 7 days. Projects with all apartments sold come last. We take no payment for higher places; if a paid place ever appears, it will be clearly marked “Reklam” (advertisement).' }] },
    { id: 'sss', h: 'Frequently asked questions', blocks: [
      { type: 'faq', h: 'About LansmanBul', items: [
        { q: 'Is LansmanBul an estate agency?', a: ['No. LansmanBul is a catalogue of new-build projects. We do not sell apartments, charge buyers commission or take part in sales negotiations. You buy directly from the developer.'] },
        { q: 'Do buyers pay anything?', a: ['No. The catalogue is free for buyers and needs no sign-up.'] },
        { q: 'How do I contact the developer?', a: ['Tap the phone or WhatsApp button on the page of a verified project; you reach the developer’s sales office directly. We do not see your conversation.'] },
        { q: 'How do I save projects I like?', a: ['Tap the heart on the card. Favourites are stored in your browser on this device and stay there when you close the page. They are deleted if you clear your browser data.', 'To open the list on another device, press “Copy link” on the “Favourites” page and send the copied link to yourself.'] },
        { q: 'I found a mistake in a project. What should I do?', a: ['Write to info@lansmanbul.com or on WhatsApp. We will check it and correct it.'], link: { href: WA, label: 'WhatsApp' } },
      ] },
      { type: 'faq', h: 'Prices and project details', items: [
        { q: 'Is the price on the site final?', a: ['No, it is a starting price. The exact price depends on the floor, the view and the payment terms; confirm the current price with the developer.'] },
        { q: 'Why do some projects have no price or photos?', a: ['The developer has not confirmed these pages yet. We get prices and photos from the developer and publish them once confirmed.'] },
        { q: 'What does the “Licensed” badge mean?', a: ['The developer uploaded the building permit (yapı ruhsatı) and our team checked the document. The badge does not replace your own checks: verify the permit with the municipality and the title record with the land registry office.'] },
        { q: 'What does “Documents checked” mean?', a: ['We checked the developer’s contractor licence against the official register, and its delivered projects against occupancy permits or on site. This does not guarantee that the new project will be finished on time; please review the documents yourself before signing.'] },
      ] },
      { type: 'faq', h: 'Before you buy', items: [
        { q: 'What is the difference between kat irtifakı and kat mülkiyeti?', a: ['Kat irtifakı (construction servitude) is a right recorded in the title deed for a building that is not finished yet. It is tied to your apartment’s share of the land.', 'Kat mülkiyeti (condominium ownership) is ownership of the apartment itself in a completed building. Once the occupancy permit (iskan) is issued, kat irtifakı is converted into kat mülkiyeti.', 'If the developer has stated the title status, it is shown on the project page.'], src: { ...LAW, label: 'Condominium Law No. 634' } },
        { q: 'What should I check when buying off-plan?', a: ['Ask for the building permit: a prepaid housing sale contract cannot be signed with a consumer before the permit is issued.', 'The developer must give you a preliminary information form at least one day before the contract.', 'The contract must be either a written contract made together with the transfer of kat irtifakı at the land registry, or a promise-of-sale contract drawn up by a notary.', 'You can withdraw within 14 days of signing without giving a reason; send the notice through a notary. You can also cancel within 24 months of signing, but the developer may then claim compensation of 2% to 8% of the contract price, depending on timing, plus costs.', 'Delivery may not take longer than 48 months.', 'For projects with 30 or more homes, the developer must provide building completion insurance or another guarantee before sales start. Ask to see it. Below 30 homes a guarantee is not mandatory, so look closely at the developer’s earlier projects.'], src: { ...OFFPLAN, label: 'Ministry of Trade, 5 March 2026' } },
        { q: 'Can I buy in instalments or with a mortgage?', a: ['If the developer offers instalments or has stated that the project is eligible for a bank loan, this is shown under “Payment terms”. The bank decides on the loan, its amount and its rate.'] },
        { q: 'I am a foreigner. Can I apply for a residence permit or citizenship by buying a home?', a: ['Citizens of most countries can buy a home. A residence permit requires the title deed (tapu) of a home worth at least $200,000 that you will live in yourself; a promise-of-sale contract alone is not enough.', 'Citizenship requires property worth at least $400,000 and a commitment not to sell for three years. The value is set by an official valuation report, and approval is not guaranteed.'], link: { href: GUIDE, label: 'Guide for foreign buyers' } },
      ] },
      { type: 'note', text: 'This page is general information, not legal advice. We recommend having a lawyer review the contract before you sign.' },
      { type: 'faq', h: 'For developers', items: [
        { q: 'How do I add my project?', a: ['Register via “List your project for free” and add the project, photos and prices step by step. We usually check the details within 1 business day and then publish the project.'] },
      ] },
    ] },
    { id: 'gelistirici', h: 'A developer? List your project for free', blocks: [{ type: 'steps', items: [
      { t: 'Register', d: 'Name, company, phone and e-mail are enough.' },
      { t: 'Fill in the project step by step', d: 'Address and map pin, layouts and prices, photos, features, payment terms, offer. You see the card preview before sending.' },
      { t: 'We check and publish', d: 'We usually check the details within 1 business day and publish the project. If you upload the building permit, the “Licensed” badge is added after the check.' },
      { t: 'Buyers reach you directly', d: 'They call your sales office or write on WhatsApp. Your panel shows views, WhatsApp taps and favourites.' },
    ] }, { type: 'p', text: 'If your project is already in the catalogue as an “Info card”, use the “Is this your project? Confirm the page” link on its page.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Add your project for free' }] },
  ],
};

export const ru = {
  title: 'Как работает LansmanBul',
  description: 'Новостройки Анкары: бесплатно, без комиссии, напрямую с застройщиком. Частые вопросы.',
  subtitle: 'Сравнивайте новостройки Анкары в одном месте и говорите напрямую с застройщиком. С покупателя мы не берём ни платы, ни комиссии.',
  sections: [
    { h: 'Три шага', blocks: [{ type: 'steps', items: [
      { t: 'Ищите', d: 'Выбирайте проекты по району, кварталу, планировке, году сдачи и удобствам. Подборку можно сохранить в избранное или отправить ссылкой.' },
      { t: 'Сравнивайте', d: 'На странице проекта указаны планировки, этап стройки, срок сдачи и отличия похожих проектов. У подтверждённых проектов есть также цены, планы и условия оплаты.' },
      { t: 'Обращайтесь к застройщику напрямую', d: 'У подтверждённых проектов можно позвонить в отдел продаж застройщика или написать в WhatsApp. LansmanBul не участвует в разговоре и не берёт комиссию.' },
    ] }] },
    { h: 'Два вида страниц', blocks: [{ type: 'cards', items: [
      { t: 'Подтверждённый проект', d: 'Данные на странице подтвердил застройщик.', s: 'Цены, фото, планировки, условия оплаты и телефон отдела продаж публикуем в том виде, в каком их дал застройщик.' },
      { t: 'Справочная карточка', d: 'Собрана из открытых источников, застройщик её ещё не подтвердил.', s: 'Название, район и квартал, планировки, срок сдачи, если он известен. Фотографии и цены появятся, когда их подтвердит застройщик.' },
    ] }] },
    { h: 'Почему нам можно доверять', blocks: [{ type: 'list', items: [
      { t: 'История застройщика.', d: 'Когда застройщик присылает лицензию и сданные проекты, мы их проверяем и показываем на странице проекта.' },
      { t: 'Проверка разрешения.', d: 'Отметку «Есть разрешение» ставим только после проверки разрешения на строительство (yapı ruhsatı).' },
      { t: 'Цена от застройщика.', d: 'Публикуем цену, только когда её подтвердил застройщик.' },
      { t: 'Без посредников.', d: 'Вы говорите напрямую с застройщиком и не платите комиссию.' },
    ] }, { type: 'cta', href: '/', label: 'Смотреть проекты' }] },
    { id: 'siralama', h: 'В каком порядке показаны проекты', blocks: [{ type: 'steps', items: [
      { t: 'Застройщики, чьи документы мы недавно проверили', d: 'Один проект фирмы 30 дней стоит в верхних рядах. Каждая фирма получает это один раз и бесплатно.' },
      { t: 'Подтверждённые проекты', d: 'Данные подтвердил сам застройщик.' },
      { t: 'Справочные карточки', d: 'Собраны из открытых источников.' },
    ] }, { type: 'p', text: 'В каждой группе выше тот проект, который обновили последним. Обновление считается, только если действительно изменились цена, фотографии или этап стройки, и поднимает проект не чаще раза в 7 дней. Проекты, где проданы все квартиры, стоят в конце. За место выше мы денег не берём; если когда-нибудь появится платное место, на нём будет ясно написано «Reklam» (реклама).' }] },
    { id: 'sss', h: 'Частые вопросы', blocks: [
      { type: 'faq', h: 'О LansmanBul', items: [
        { q: 'LansmanBul — это агентство недвижимости?', a: ['Нет. LansmanBul — каталог новостроек. Мы не продаём квартиры, не берём комиссию с покупателя и не участвуем в переговорах о продаже. Квартиру вы покупаете напрямую у застройщика.'] },
        { q: 'Покупатель что-нибудь платит?', a: ['Нет. Для покупателей каталог бесплатный, регистрация не нужна.'] },
        { q: 'Как связаться с застройщиком?', a: ['На странице подтверждённого проекта нажмите кнопку телефона или WhatsApp: вы попадёте сразу в отдел продаж застройщика. Переписку мы не видим.'] },
        { q: 'Как сохранить понравившиеся проекты?', a: ['Нажмите на сердечко на карточке. Избранное хранится в браузере этого устройства и не пропадает, если закрыть страницу. Если очистить данные браузера, оно удалится.', 'Чтобы открыть список на другом устройстве, на странице «Избранное» нажмите «Скопировать ссылку» и отправьте её себе.'] },
        { q: 'В описании проекта ошибка. Что делать?', a: ['Напишите на info@lansmanbul.com или в WhatsApp. Мы проверим и исправим.'], link: { href: WA, label: 'WhatsApp' } },
      ] },
      { type: 'faq', h: 'Цены и данные о проектах', items: [
        { q: 'Цена на сайте окончательная?', a: ['Нет, это начальная цена. Точная зависит от этажа, вида из окон и условий оплаты, поэтому уточняйте её у застройщика.'] },
        { q: 'Почему у некоторых проектов нет цены и фото?', a: ['Застройщик ещё не подтвердил эти страницы. Цену и фотографии мы берём у застройщика и публикуем после его подтверждения.'] },
        { q: 'Что означает отметка «Есть разрешение»?', a: ['Застройщик загрузил разрешение на строительство (yapı ruhsatı), и мы проверили документ. Отметка не заменяет вашу собственную проверку: разрешение можно уточнить в муниципалитете (belediye), а запись о праве — в кадастре (tapu müdürlüğü).'] },
        { q: 'Что значит «Документы проверены»?', a: ['Мы сверили лицензию застройщика с официальным реестром, а сданные проекты — с актом ввода (iskân) или на месте. Это не гарантия, что новый дом сдадут вовремя: перед договором посмотрите документы и сами.'] },
      ] },
      { type: 'faq', h: 'Перед покупкой', items: [
        { q: 'Чем kat irtifakı отличается от kat mülkiyeti?', a: ['Kat irtifakı — право, которое записывают в тапу, пока дом ещё не достроен. Оно привязано к доле земли, приходящейся на вашу квартиру.', 'Kat mülkiyeti — право собственности на саму квартиру в готовом доме. После получения iskan (разрешения на заселение) kat irtifakı переводят в kat mülkiyeti.', 'Если застройщик сообщил, какое право оформлено сейчас, это указано на странице проекта.'], src: { ...LAW, label: 'Закон № 634 о поэтажной собственности' } },
        { q: 'На что смотреть при покупке квартиры в строящемся доме?', a: ['Попросите разрешение на строительство: до его получения застройщик не вправе заключать с покупателем договор с предоплатой.', 'Не позднее чем за день до договора застройщик обязан дать вам информационную форму (ön bilgilendirme formu).', 'Договор заключают либо письменно вместе с передачей kat irtifakı в кадастре, либо у нотариуса в форме satış vaadi (обещание продажи).', 'В течение 14 дней после заключения договора можно отказаться без объяснения причин; уведомление отправляйте через нотариуса. В течение 24 месяцев тоже можно отказаться, но тогда застройщик вправе потребовать от 2 до 8% цены договора, в зависимости от срока, и расходы.', 'Срок передачи квартиры не может превышать 48 месяцев.', 'Если в проекте 30 квартир и больше, до начала продаж застройщик обязан оформить страхование завершения строительства или другую гарантию: попросите показать документ. Если квартир меньше 30, гарантия не обязательна, поэтому внимательно посмотрите прошлые проекты застройщика.'], src: { ...OFFPLAN, label: 'Министерство торговли Турции, 5 марта 2026' } },
        { q: 'Можно ли купить в рассрочку или в ипотеку?', a: ['Если застройщик даёт рассрочку или сообщил, что проект подходит для банковского кредита, это указано в блоке «Условия оплаты». Решение о кредите, сумму и ставку определяет банк.'] },
        { q: 'Я иностранец. Можно ли через покупку квартиры подать на ВНЖ или гражданство?', a: ['Граждане большинства стран могут купить жильё в Турции. Для ВНЖ нужна запись о собственности (tapu) на жильё стоимостью от 200 000 $, в котором вы будете жить сами; одного договора satış vaadi мало.', 'Для гражданства нужна недвижимость от 400 000 $ и обязательство не продавать её три года. Стоимость определяет официальный отчёт об оценке, а одобрение заявления не гарантировано.'], link: { href: GUIDE, label: 'Гид для иностранных покупателей' } },
      ] },
      { type: 'note', text: 'Это общая информация, а не юридическая консультация. Перед подписанием договора советуем показать его юристу.' },
      { type: 'faq', h: 'Застройщикам', items: [
        { q: 'Как добавить проект?', a: ['Зарегистрируйтесь по кнопке «Добавить проект бесплатно» и по шагам добавьте проект, фотографии и цены. Обычно мы проверяем данные за 1 рабочий день и публикуем проект.'] },
      ] },
    ] },
    { id: 'gelistirici', h: 'Вы застройщик? Разместите проект бесплатно', blocks: [{ type: 'steps', items: [
      { t: 'Зарегистрируйтесь', d: 'Нужны имя, компания, телефон и e-mail.' },
      { t: 'Заполните проект по шагам', d: 'Адрес и точка на карте, планировки и цены, фото, удобства, условия оплаты, акция. Перед отправкой видно, как будет выглядеть карточка.' },
      { t: 'Мы проверяем и публикуем', d: 'Обычно проверяем данные за 1 рабочий день и публикуем проект. Если загрузить yapı ruhsatı, после проверки появится отметка «Есть разрешение».' },
      { t: 'Покупатели обращаются к вам напрямую', d: 'Звонят в отдел продаж или пишут в WhatsApp. В кабинете — статистика: просмотры, нажатия WhatsApp, добавления в избранное.' },
    ] }, { type: 'p', text: 'Если ваш проект уже есть в каталоге как «Справочная карточка», нажмите «Это ваш проект? Подтвердите страницу» на его странице.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'Добавить проект бесплатно' }] },
  ],
};

export const ar = {
  title: 'كيف يعمل LansmanBul',
  description: 'مشاريع الإسكان الجديدة في أنقرة: مجانًا وبلا عمولة وتواصل مباشر مع المطوّر. الأسئلة الشائعة.',
  subtitle: 'قارن مشاريع الإسكان الجديدة في أنقرة في مكان واحد وتحدّث مباشرةً مع المطوّر. لا نأخذ من المشتري رسومًا ولا عمولة.',
  sections: [
    { h: 'في ثلاث خطوات', blocks: [{ type: 'steps', items: [
      { t: 'ابحث', d: 'صفِّ المشاريع حسب المنطقة والحي ونوع الشقة وسنة التسليم والمزايا. احفظ ما يعجبك في المفضلة وشارك اختيارك برابط.' },
      { t: 'قارن', d: 'تعرض صفحة المشروع أنواع الشقق ومرحلة البناء وموعد التسليم وأوجه الاختلاف عن المشاريع المشابهة. وفي المشاريع الموثّقة تجد أيضًا الأسعار والمخططات وشروط الدفع.' },
      { t: 'تواصل مع المطوّر مباشرةً', d: 'في المشاريع الموثّقة يمكنك الاتصال بمكتب مبيعات المطوّر أو مراسلته عبر واتساب. لا يتدخل LansmanBul ولا يأخذ عمولة.' },
    ] }] },
    { h: 'نوعان من صفحات المشاريع', blocks: [{ type: 'cards', items: [
      { t: 'مشروع موثّق', d: 'أكّد المطوّر المعلومات الواردة في الصفحة.', s: 'ننشر الأسعار والصور والمخططات وشروط الدفع وهاتف مكتب المبيعات كما قدّمها المطوّر.' },
      { t: 'بطاقة معلومات', d: 'جُمعت من مصادر عامة ولم يؤكدها المطوّر بعد.', s: 'الاسم والمنطقة والحي وأنواع الشقق وموعد التسليم إن كان معروفًا. تُضاف الصور والأسعار بعد أن يؤكدها المطوّر.' },
    ] }] },
    { h: 'لماذا يمكنك الوثوق بنا', blocks: [{ type: 'list', items: [
      { t: 'سجل المطوّر.', d: 'عندما يرسل المطوّر رخصته ومشاريعه المُسلَّمة نتحقق منها ونعرضها في صفحة المشروع.' },
      { t: 'التحقق من الرخصة.', d: 'لا نمنح شارة «مرخّص» إلا بعد التحقق من رخصة البناء.' },
      { t: 'السعر من المطوّر.', d: 'لا ننشر السعر إلا بعد أن يؤكده المطوّر.' },
      { t: 'بلا وسطاء.', d: 'تتحدث مع المطوّر مباشرةً ولا تدفع عمولة.' },
    ] }, { type: 'cta', href: '/', label: 'عرض المشاريع' }] },
    { id: 'siralama', h: 'كيف يتم ترتيب المشاريع', blocks: [{ type: 'steps', items: [
      { t: 'شركات تم التحقق من وثائقها حديثًا', d: 'يبقى أحد مشاريع الشركة في الصفوف الأولى لمدة 30 يومًا. تحصل كل شركة على ذلك مرة واحدة ومجانًا.' },
      { t: 'المشاريع الموثّقة', d: 'أكّد المطوّر بياناتها بنفسه.' },
      { t: 'بطاقات المعلومات', d: 'جُمعت من مصادر عامة.' },
    ] }, { type: 'p', text: 'في كل مجموعة يأتي المشروع الأحدث تحديثًا أولًا. لا يُحتسب التحديث إلا إذا تغيّر السعر أو الصور أو مرحلة البناء فعلًا، ولا يرفع المشروعَ أكثر من مرة كل 7 أيام. المشاريع التي بيعت جميع شققها تأتي في النهاية. لا نتقاضى أي مبلغ مقابل الترتيب، وإذا ظهر مستقبلًا مكان مدفوع فسيُكتب عليه بوضوح «Reklam» (إعلان).' }] },
    { id: 'sss', h: 'الأسئلة الشائعة', blocks: [
      { type: 'faq', h: 'عن LansmanBul', items: [
        { q: 'هل LansmanBul مكتب عقارات؟', a: ['لا. LansmanBul كتالوج لمشاريع الإسكان الجديدة. لا نبيع الشقق ولا نأخذ عمولة من المشتري ولا نشارك في مفاوضات البيع. تشتري مباشرةً من المطوّر.'] },
        { q: 'هل يدفع المشتري أي رسوم؟', a: ['لا. الكتالوج مجاني للمشترين ولا يتطلب تسجيلًا.'] },
        { q: 'كيف أتواصل مع المطوّر؟', a: ['اضغط زر الهاتف أو واتساب في صفحة المشروع الموثّق لتصل مباشرةً إلى مكتب مبيعات المطوّر. لا نرى محادثاتك.'] },
        { q: 'كيف أحفظ المشاريع التي أعجبتني؟', a: ['اضغط على علامة القلب في البطاقة. تُحفظ المفضلة في متصفح هذا الجهاز ولا تُحذف عند إغلاق الصفحة، لكنها تُحذف إذا مسحت بيانات المتصفح.', 'لفتح القائمة على جهاز آخر، اضغط زر نسخ الرابط في صفحة المفضلة وأرسل الرابط إلى نفسك.'] },
        { q: 'وجدت خطأً في معلومات مشروع. ماذا أفعل؟', a: ['راسلنا على info@lansmanbul.com أو عبر واتساب، وسنتحقق ونصحّح.'], link: { href: WA, label: 'واتساب' } },
      ] },
      { type: 'faq', h: 'الأسعار ومعلومات المشاريع', items: [
        { q: 'هل السعر في الموقع نهائي؟', a: ['لا، إنه سعر ابتدائي. يتوقف السعر الدقيق على الطابق والإطلالة وشروط الدفع، فتأكد من السعر الحالي لدى المطوّر.'] },
        { q: 'لماذا لا توجد أسعار وصور لبعض المشاريع؟', a: ['لم يؤكد المطوّر هذه الصفحات بعد. نأخذ السعر والصور من المطوّر وننشرها بعد تأكيده.'] },
        { q: 'ماذا تعني شارة «مرخّص»؟', a: ['رفع المطوّر رخصة البناء (yapı ruhsatı) وتحقق فريقنا من المستند. لا تغني الشارة عن تحققك بنفسك: تأكد من الرخصة لدى البلدية ومن سجل الملكية لدى مديرية الطابو.'] },
        { q: 'ماذا تعني عبارة «تم التحقق من الوثائق»؟', a: ['راجعنا رخصة المطوّر في السجل الرسمي، ومشاريعه المُسلَّمة عبر رخصة الإسكان أو بالمعاينة. هذا لا يضمن انتهاء المشروع الجديد في موعده، لذا راجع الوثائق بنفسك قبل توقيع العقد.'] },
      ] },
      { type: 'faq', h: 'قبل الشراء', items: [
        { q: 'ما الفرق بين kat irtifakı وkat mülkiyeti؟', a: ['Kat irtifakı حق يُسجَّل في الطابو لمبنى لم يكتمل بعد، ويرتبط بحصة شقتك من الأرض.', 'Kat mülkiyeti ملكية الشقة نفسها في مبنى مكتمل. بعد صدور إذن السكن (iskan) يُحوَّل kat irtifakı إلى kat mülkiyeti.', 'إذا صرّح المطوّر بوضع الطابو فستجده في صفحة المشروع.'], src: { ...LAW, label: 'قانون ملكية الطوابق رقم 634' } },
        { q: 'ما الذي ينبغي الانتباه إليه عند شراء شقة قيد الإنشاء؟', a: ['اطلب رخصة البناء: لا يجوز إبرام عقد بيع مسكن بدفعات مسبقة مع المستهلك قبل صدورها.', 'يجب أن يسلّمك المطوّر نموذج المعلومات المسبقة (ön bilgilendirme formu) قبل العقد بيوم واحد على الأقل.', 'يجب أن يكون العقد مكتوبًا مع نقل kat irtifakı في الطابو، أو عقد وعد بالبيع ينظّمه كاتب العدل.', 'يحق لك التراجع خلال 14 يومًا من تاريخ العقد دون ذكر سبب؛ أرسل الإشعار عن طريق كاتب العدل. ويمكنك أيضًا العدول خلال 24 شهرًا من العقد، لكن يحق للمطوّر عندها المطالبة بتعويض بين 2% و8% من قيمة العقد حسب المدة، إضافةً إلى المصاريف.', 'لا يجوز أن تتجاوز مدة التسليم 48 شهرًا.', 'في المشاريع التي تضم 30 مسكنًا أو أكثر يجب على المطوّر توفير تأمين إتمام البناء أو ضمان آخر قبل بدء البيع؛ اطلب الاطلاع على المستند. أما في المشاريع الأقل من 30 مسكنًا فالضمان غير إلزامي، لذا دقّق في مشاريع المطوّر السابقة.'], src: { ...OFFPLAN, label: 'وزارة التجارة التركية، 5 مارس 2026' } },
        { q: 'هل يمكنني الشراء بالتقسيط أو بتمويل بنكي؟', a: ['إذا كان المطوّر يقدّم التقسيط أو صرّح بأن المشروع مؤهل للقرض البنكي فستجد ذلك في قسم «شروط الدفع». البنك هو من يقرر القرض ومبلغه وفائدته.'] },
        { q: 'أنا أجنبي. هل يمكنني التقدم للإقامة أو الجنسية بشراء مسكن؟', a: ['يحق لمواطني معظم الدول شراء مسكن. تتطلب الإقامة سند ملكية (tapu) لمسكن لا تقل قيمته عن 200,000 $ وتسكنه بنفسك؛ عقد الوعد بالبيع وحده لا يكفي.', 'تتطلب الجنسية عقارًا لا تقل قيمته عن 400,000 $ مع التعهد بعدم البيع ثلاث سنوات. يحدد القيمةَ تقريرُ تقييم رسمي، والموافقة على الطلب غير مضمونة.'], link: { href: GUIDE, label: 'دليل المشترين الأجانب' } },
      ] },
      { type: 'note', text: 'هذه الصفحة معلومات عامة وليست استشارة قانونية. ننصح بعرض العقد على محامٍ قبل التوقيع.' },
      { type: 'faq', h: 'للمطوّرين', items: [
        { q: 'كيف أضيف مشروعي؟', a: ['سجّل عبر زر «أضف مشروعك مجانًا» وأضف المشروع والصور والأسعار خطوة بخطوة. نتحقق من المعلومات عادةً خلال يوم عمل واحد ثم ننشر المشروع.'] },
      ] },
    ] },
    { id: 'gelistirici', h: 'هل أنت مطوّر؟ انشر مشروعك مجانًا', blocks: [{ type: 'steps', items: [
      { t: 'سجّل', d: 'يكفي الاسم والشركة والهاتف والبريد الإلكتروني.' },
      { t: 'املأ المشروع خطوة بخطوة', d: 'العنوان والموقع على الخريطة، أنواع الشقق والأسعار، الصور، المزايا، شروط الدفع، العرض. ترى معاينة البطاقة قبل الإرسال.' },
      { t: 'نراجع وننشر', d: 'نتحقق من المعلومات عادةً خلال يوم عمل واحد وننشر المشروع. وإذا رفعت رخصة البناء تُضاف شارة «مرخّص» بعد التحقق.' },
      { t: 'يتواصل معك المشترون مباشرةً', d: 'يتصلون بمكتب مبيعاتك أو يكتبون عبر واتساب. في لوحتك إحصاءات المشاهدات ونقرات واتساب والإضافة إلى المفضلة.' },
    ] }, { type: 'p', text: 'إن كان مشروعك موجودًا في الكتالوج كـ«بطاقة معلومات»، استخدم رابط «هل هذا مشروعك؟ أكّد الصفحة» في صفحته.' },
      { type: 'cta', href: '/gelistirici/kayit', label: 'أضف مشروعك مجانًا' }] },
  ],
};
