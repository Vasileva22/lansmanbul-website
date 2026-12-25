// «Yabancı alıcılar rehberi» — цифры проверены 06.12.2026 по источникам ниже. Обновлять каждый январь (сборы, пороги).
const S = {
  tkgmNat: { url: 'https://www.tkgm.gov.tr/sites/default/files/2020-12/klavuz_icin_kisa_notlar_getirilen_yeni_duzenlemeler_0.pdf', label: 'TKGM' },
  tkgmMil: { url: 'https://www.tkgm.gov.tr/sites/default/files/2020-12/kilavuz_0.pdf', label: 'TKGM' },
  ikamet: { url: 'https://hukukcularevi.com/ev-alarak-ikamet-izni-tasinmaz-200-bin-dolar-edinim-tarihi-kapali-mahalle-es-cocuk-uzatma-ret-6458-31-1-b-2026/', label: '6458 m.31/1-b' },
  kapali: { url: 'https://www.birgun.net/haber/icisleri-bakanligi-duyurdu-1169-mahalle-yabanci-ikametine-kapatildi-393982', label: 'Göç İdaresi (2022)' },
  vat: { url: 'https://tkgm.gov.tr/sites/default/files/2024-02/KILAVUZ-01-02-2024.pdf', label: 'TKGM' },
  serh: { url: 'https://www.tkgm.gov.tr/sites/default/files/2022-12/K%C4%B1lavuz%20%2801.01.2023%29.pdf', label: 'TKGM' },
  deger: { url: 'https://www.tkgm.gov.tr/sites/default/files/2024-03/2024-2%20Genelge.pdf', label: 'TKGM 2024/2' },
  harc: { url: 'https://ayboga.av.tr/tapu-harci-hesaplama-programi/', label: '2026' },
  yatirim: { url: 'https://www.ffkpartnerhukuk.com.tr/?p=42459', label: 'RG 18.11.2026' },
};

export const tr = {
  title: 'Yabancı alıcılar rehberi',
  description: "Ankara'da yeni konut alan yabancılar için: ikamet izni (200.000 $), vatandaşlık (400.000 $), değerleme raporu, tapu masrafları ve adım adım süreç.",
  subtitle: 'Kısa ve net. Kurallar değişebilir — satın almadan önce resmi kaynaklardan veya bir avukattan teyit edin. Güncelleme: 6 Aralık 2026.',
  sections: [
    { h: 'Yabancılar Türkiye’de konut alabilir mi?', blocks: [
      { type: 'p', text: 'Evet, çoğu ülkenin vatandaşı kendi adına konut alabilir. Uyruğa göre istisnalar vardır (örneğin Suriye vatandaşları taşınmaz edinemez).', src: S.tkgmNat },
      { type: 'p', text: 'Askeri yasak ve güvenlik bölgelerindeki taşınmazlar yabancılara satılamaz; bu, tapu işlemi sırasında kontrol edilir.', src: S.tkgmMil },
    ] },
    { h: 'Konut alarak ikamet izni', blocks: [{ type: 'table', rows: [
      ['Asgari değer', 'Edinim tarihinde en az 200.000 $. Tapudaki satış bedeli, tapu günündeki TCMB kuruyla dolara çevrilir. 16.10.2023’ten beri tüm illerde aynı.'],
      ['Taşınmazın niteliği', 'Yalnızca konut (arsa, dükkân, ofis değil) ve sahibi tarafından oturulmalı; kiraya verilmesi iznin iptal sebebi olabilir.'],
      ['Süre', 'Her seferinde en fazla 2 yıl; şartlar devam ettikçe uzatılır.'],
      ['Mahalle', 'Yabancı ikametine kapatılmış mahallelerde ilk başvuru kural olarak kabul edilmez.'],
    ], src: S.ikamet }, { type: 'p', text: 'Göç İdaresi, yabancı yoğunluğu yüksek mahalleleri yeni ikamete kapatır; 2022’de Ankara’da bu sayı 23’tü. Liste değişir. Mahalle elimizdeki kapalı listesindeyse proje sayfasında uyarı gösteririz; satın almadan önce güncel durumu Göç İdaresi’nden teyit edin.', src: S.kapali }] },
    { h: 'Konut alarak Türk vatandaşlığı', blocks: [{ type: 'list', items: [
      { t: 'En az 400.000 $', d: 'değerinde taşınmaz; ödeme döviz olarak.', src: S.vat },
      { t: 'Tapuya şerh:', d: '3 yıl satılmayacak.', src: S.serh },
      { t: 'Değer', d: 'resmi değerleme raporuyla (piyasa değeri) teyit edilir.' },
    ] }] },
    { h: 'Değerleme raporu (ekspertiz) zorunludur', blocks: [
      { type: 'p', text: 'Alıcı yabancı olduğunda tapudan önce SPK/TDUB lisanslı bir firmanın değerleme raporu gerekir; Web Tapu üzerinden talep edilir.', src: S.deger },
      { type: 'note', text: '200.000 $ veya 400.000 $ eşiğini geçip geçmediğinizi liste fiyatı değil, bu rapor belirler. Bu yüzden LansmanBul’da eşiğe çok yakın daireler “eşiğe yakın” diye işaretlenir.' },
    ] },
    { h: 'Satın alma masrafları (2026)', blocks: [{ type: 'table', rows: [
      ['Tapu harcı', 'Satış bedelinin %4’ü: kanunen %2 alıcı + %2 satıcı; uygulamada çoğu zaman tamamını alıcı öder.'],
      ['Döner sermaye', '2026’da 2.534 TL’den başlar, ilçeye göre değişir.'],
      ['Değerleme raporu', 'Ücretli, değerleme firmasının tarifesine göre.'],
      ['DASK', 'Zorunlu deprem sigortası, her yıl.'],
      ['Yeminli tercüman, noter', 'Türkçe bilmiyorsanız.'],
    ], src: S.harc }] },
    { h: 'Adım adım', blocks: [{ type: 'steps', items: [
      { t: 'Projeyi seçin', d: 'LansmanBul’da proje sayfasındaki “Yabancı alıcılar için” bölümüne bakın.' },
      { t: 'Firmayla iletişime geçin', d: 'Boş daireler, kesin fiyat, ödeme koşulları.' },
      { t: 'Vergi numarası alın', d: 'Vergi dairesinden, ücretsiz.' },
      { t: 'Sözleşme', d: 'İnşaat hâlindeki konut için noterde satış vaadi sözleşmesi.' },
      { t: 'Değerleme raporu', d: 'Web Tapu üzerinden.' },
      { t: 'Tapu', d: 'Tapu müdürlüğünde devir, harç ödemesi, DASK.' },
      { t: 'İkamet başvurusu', d: 'e-İkamet portalından, tapu alındıktan sonra; satış vaadi sözleşmesi tek başına yetmez.' },
    ] }] },
    { h: 'İkamet için başka bir yol', blocks: [{ type: 'p', text: '18.11.2026’dan beri finansal yatırım yapan yabancılara ayrı bir ikamet izni var: en az 150.000 $ için 3 yıl, en az 200.000 $ için 5 yıl. Bu konut alımı değildir — ayrıntılar için avukata danışın.', src: S.yatirim }] },
    { blocks: [{ type: 'note', text: 'Bu sayfa genel bilgi amaçlıdır, hukuki danışmanlık değildir. Kurallar değişebilir; güncel bilgiyi Göç İdaresi, Tapu ve Kadastro (TKGM) veya bir avukattan teyit edin.' }, { type: 'cta', href: '/', label: 'Projeleri gör' }] },
  ],
};

export const en = {
  title: 'Guide for foreign buyers',
  description: 'For foreigners buying a new-build home in Ankara: residence permit ($200,000), citizenship ($400,000), valuation report, title deed costs and the step-by-step process.',
  subtitle: 'Short and to the point. Rules change — confirm with official sources or a lawyer before buying. Updated: 6 December 2026.',
  sections: [
    { h: 'Can foreigners buy property in Türkiye?', blocks: [
      { type: 'p', text: 'Yes, citizens of most countries can buy a home in their own name. There are exceptions by nationality (for example, Syrian citizens cannot acquire property).', src: S.tkgmNat },
      { type: 'p', text: 'Property in military and security zones cannot be sold to foreigners; this is checked during the title deed process.', src: S.tkgmMil },
    ] },
    { h: 'Residence permit through buying a home', blocks: [{ type: 'table', rows: [
      ['Minimum value', 'At least $200,000 on the date of purchase. The price on the title deed is converted at the Central Bank (TCMB) rate on the deed date. The same in every province since 16.10.2023.'],
      ['Type of property', 'A home only (not land, a shop or an office), and the owner must live in it; renting it out can be a reason to cancel the permit.'],
      ['Duration', 'Up to 2 years each time; renewed while the conditions still apply.'],
      ['Neighbourhood', 'In neighbourhoods closed to new foreign residents, first applications are generally not accepted.'],
    ], src: S.ikamet }, { type: 'p', text: 'The Migration Authority closes neighbourhoods with a high share of foreign residents; in 2022 there were 23 in Ankara. The list changes. If a neighbourhood is on the closed list we have, the project page shows a warning; confirm the current status with the Migration Authority before buying.', src: S.kapali }] },
    { h: 'Turkish citizenship through buying a home', blocks: [{ type: 'list', items: [
      { t: 'At least $400,000', d: 'in property; paid in foreign currency.', src: S.vat },
      { t: 'Title deed annotation:', d: 'no sale for 3 years.', src: S.serh },
      { t: 'Value', d: 'is confirmed by an official valuation report (market value).' },
    ] }] },
    { h: 'A valuation report is mandatory', blocks: [
      { type: 'p', text: 'When the buyer is a foreigner, a valuation report from an SPK/TDUB-licensed firm is required before the title deed; it is ordered through Web Tapu.', src: S.deger },
      { type: 'note', text: 'Whether you pass the $200,000 or $400,000 threshold is decided by this report, not the list price. That is why apartments very close to a threshold are marked “close to threshold” on LansmanBul.' },
    ] },
    { h: 'Buying costs (2026)', blocks: [{ type: 'table', rows: [
      ['Title deed fee', '4% of the price: by law 2% buyer + 2% seller; in practice the buyer often pays all of it.'],
      ['Land registry service fee', 'From 2,534 TL in 2026, depending on the district.'],
      ['Valuation report', 'Paid, at the valuation firm’s rate.'],
      ['DASK', 'Compulsory earthquake insurance, every year.'],
      ['Sworn translator, notary', 'If you do not speak Turkish.'],
    ], src: S.harc }] },
    { h: 'Step by step', blocks: [{ type: 'steps', items: [
      { t: 'Choose a project', d: 'On LansmanBul, check the “For foreign buyers” section on the project page.' },
      { t: 'Contact the developer', d: 'Available apartments, exact price, payment terms.' },
      { t: 'Get a tax number', d: 'From the tax office, free of charge.' },
      { t: 'Contract', d: 'For a home under construction, a sales promise contract at a notary.' },
      { t: 'Valuation report', d: 'Through Web Tapu.' },
      { t: 'Title deed', d: 'Transfer at the land registry, fee payment, DASK.' },
      { t: 'Residence application', d: 'Through the e-İkamet portal, once you have the title deed; a promise-of-sale contract alone is not enough.' },
    ] }] },
    { h: 'Another route to residence', blocks: [{ type: 'p', text: 'Since 18.11.2026 there is a separate residence permit for foreigners making financial investments: 3 years for at least $150,000, 5 years for at least $200,000. This is not a home purchase — ask a lawyer for details.', src: S.yatirim }] },
    { blocks: [{ type: 'note', text: 'This page is general information, not legal advice. Rules change; confirm current information with the Migration Authority, the Land Registry (TKGM) or a lawyer.' }, { type: 'cta', href: '/', label: 'See projects' }] },
  ],
};

export const ru = {
  title: 'Гид для иностранных покупателей',
  description: 'Для иностранцев, покупающих новостройку в Анкаре: ВНЖ ($200 000), гражданство ($400 000), оценка, расходы на тапу и порядок покупки.',
  subtitle: 'Коротко и по делу. Правила меняются — перед сделкой сверьтесь с официальными источниками или юристом. Обновлено: 6 декабря 2026.',
  sections: [
    { h: 'Можно ли иностранцу купить квартиру в Турции', blocks: [
      { type: 'p', text: 'Да, граждане большинства стран покупают жильё на своё имя. Есть исключения по гражданству (например, граждане Сирии не могут приобретать недвижимость).', src: S.tkgmNat },
      { type: 'p', text: 'В военных и режимных зонах продажа иностранцам запрещена — это проверяют при оформлении тапу.', src: S.tkgmMil },
    ] },
    { h: 'ВНЖ при покупке жилья', blocks: [{ type: 'table', rows: [
      ['Минимальная стоимость', 'Не менее $200 000 на дату покупки. Цена из тапу пересчитывается по курсу ЦБ Турции (TCMB) на день оформления. С 16.10.2023 одинаково для всех провинций.'],
      ['Тип недвижимости', 'Только жильё (не участок, не магазин, не офис), и в нём нужно жить; сдача в аренду может стать причиной отмены ВНЖ.'],
      ['Срок', 'До 2 лет, продлевается, пока условия соблюдаются.'],
      ['Квартал', 'В кварталах, закрытых для новых иностранных жителей, первичные заявления, как правило, не принимаются.'],
    ], src: S.ikamet }, { type: 'p', text: 'Миграционная служба закрывает кварталы, где доля иностранцев слишком высока; в 2022 году в Анкаре таких было 23. Список меняется. Если квартал есть в нашем списке закрытых, на странице проекта стоит предупреждение; перед покупкой уточните текущий статус в Göç İdaresi.', src: S.kapali }] },
    { h: 'Гражданство Турции при покупке', blocks: [{ type: 'list', items: [
      { t: 'Не менее $400 000', d: '— стоимость недвижимости; оплата в иностранной валюте.', src: S.vat },
      { t: 'Отметка в тапу:', d: 'не продавать 3 года.', src: S.serh },
      { t: 'Стоимость', d: 'подтверждается официальным отчётом об оценке (рыночная стоимость).' },
    ] }] },
    { h: 'Оценка (ekspertiz) обязательна', blocks: [
      { type: 'p', text: 'Когда покупатель — иностранец, перед оформлением тапу нужен отчёт об оценке от лицензированной компании (SPK/TDUB); заказывается через Web Tapu.', src: S.deger },
      { type: 'note', text: 'Проходит ли квартира порог $200 000 или $400 000, решает именно оценка, а не цена в прайсе. Поэтому на LansmanBul квартиры у самого порога помечены «близко к порогу».' },
    ] },
    { h: 'Расходы при покупке (2026)', blocks: [{ type: 'table', rows: [
      ['Tapu harcı (сбор за регистрацию)', '4% от цены: по закону 2% покупатель + 2% продавец, на практике часто всё платит покупатель.'],
      ['Döner sermaye (сбор кадастра)', 'От 2 534 TL в 2026 году, зависит от района.'],
      ['Отчёт об оценке', 'Платно, по прайсу оценочной компании.'],
      ['DASK', 'Обязательная страховка от землетрясений, ежегодно.'],
      ['Присяжный переводчик, нотариус', 'Если вы не говорите по-турецки.'],
    ], src: S.harc }] },
    { h: 'Шаги покупки', blocks: [{ type: 'steps', items: [
      { t: 'Выберите проект', d: 'На LansmanBul посмотрите блок «Для иностранных покупателей» на странице проекта.' },
      { t: 'Свяжитесь с застройщиком', d: 'Свободные квартиры, точная цена, условия оплаты.' },
      { t: 'Получите налоговый номер', d: 'В налоговой, бесплатно.' },
      { t: 'Договор', d: 'Для строящегося дома — у нотариуса (satış vaadi sözleşmesi).' },
      { t: 'Оценка', d: 'Через Web Tapu.' },
      { t: 'Тапу', d: 'Оформление в кадастре, оплата сборов, DASK.' },
      { t: 'Заявление на ВНЖ', d: 'На портале e-İkamet, когда tapu уже оформлено; одного договора satış vaadi мало.' },
    ] }] },
    { h: 'Другой путь к ВНЖ', blocks: [{ type: 'p', text: 'С 18.11.2026 есть отдельный ВНЖ для инвесторов через финансовые вложения: от $150 000 — на 3 года, от $200 000 — на 5 лет. Это не покупка жилья — подробности у юриста.', src: S.yatirim }] },
    { blocks: [{ type: 'note', text: 'Эта страница — справочная информация, а не юридическая консультация. Правила меняются; актуальную информацию уточняйте в Göç İdaresi, кадастре (TKGM) или у юриста.' }, { type: 'cta', href: '/', label: 'Смотреть проекты' }] },
  ],
};

export const ar = {
  title: 'دليل المشترين الأجانب',
  description: 'للأجانب الذين يشترون مسكنًا جديدًا في أنقرة: الإقامة (200,000 $)، الجنسية (400,000 $)، تقرير التقييم، تكاليف الطابو وخطوات الشراء.',
  subtitle: 'باختصار ووضوح. القواعد قد تتغير — تحقّق من المصادر الرسمية أو من محامٍ قبل الشراء. آخر تحديث: 6 ديسمبر 2026.',
  sections: [
    { h: 'هل يمكن للأجانب شراء عقار في تركيا؟', blocks: [
      { type: 'p', text: 'نعم، يمكن لمواطني معظم الدول شراء مسكن بأسمائهم. توجد استثناءات بحسب الجنسية (مثلًا لا يحق لمواطني سوريا تملّك العقارات).', src: S.tkgmNat },
      { type: 'p', text: 'لا يجوز بيع العقارات الواقعة في المناطق العسكرية والأمنية للأجانب، ويُتحقق من ذلك أثناء إجراءات الطابو.', src: S.tkgmMil },
    ] },
    { h: 'الإقامة عبر شراء مسكن', blocks: [{ type: 'table', rows: [
      ['الحد الأدنى للقيمة', '200,000 $ على الأقل في تاريخ الشراء. يُحوَّل السعر المسجل في الطابو إلى الدولار بسعر البنك المركزي التركي يوم التسجيل. الشرط نفسه في جميع الولايات منذ 16.10.2023.'],
      ['نوع العقار', 'مسكن فقط (لا أرض ولا محل ولا مكتب)، ويجب أن يسكنه المالك؛ وقد يكون تأجيره سببًا لإلغاء الإقامة.'],
      ['المدة', 'حتى سنتين في كل مرة، وتُجدَّد ما دامت الشروط قائمة.'],
      ['الحي', 'في الأحياء المغلقة أمام إقامة الأجانب الجدد لا تُقبل الطلبات الأولى عادةً.'],
    ], src: S.ikamet }, { type: 'p', text: 'تغلق رئاسة الهجرة الأحياء التي ترتفع فيها نسبة الأجانب؛ وكان عددها في أنقرة 23 حيًا عام 2022. القائمة تتغير. إذا كان الحي ضمن قائمة الأحياء المغلقة لدينا فستجد تنبيهًا في صفحة المشروع؛ وتحقّق من الوضع الحالي لدى رئاسة الهجرة قبل الشراء.', src: S.kapali }] },
    { h: 'الجنسية التركية عبر شراء مسكن', blocks: [{ type: 'list', items: [
      { t: '400,000 $ على الأقل', d: 'قيمة العقار؛ والدفع بالعملة الأجنبية.', src: S.vat },
      { t: 'قيد في الطابو:', d: 'عدم البيع لمدة 3 سنوات.', src: S.serh },
      { t: 'القيمة', d: 'تُثبت بتقرير تقييم رسمي (القيمة السوقية).' },
    ] }] },
    { h: 'تقرير التقييم إلزامي', blocks: [
      { type: 'p', text: 'عندما يكون المشتري أجنبيًا يلزم قبل الطابو تقرير تقييم من شركة مرخّصة من SPK/TDUB، ويُطلب عبر Web Tapu.', src: S.deger },
      { type: 'note', text: 'هذا التقرير — لا سعر القائمة — هو ما يحدد تجاوزك حد 200,000 $ أو 400,000 $. لذلك تُعلَّم الشقق القريبة جدًا من الحد في LansmanBul بعبارة «قريب من الحد».' },
    ] },
    { h: 'تكاليف الشراء (2026)', blocks: [{ type: 'table', rows: [
      ['رسوم الطابو', '4% من السعر: قانونًا 2% على المشتري و2% على البائع، وفي الواقع كثيرًا ما يدفعها المشتري كاملة.'],
      ['رسوم خدمة السجل العقاري', 'من 2,534 ليرة في 2026، وتختلف بحسب المنطقة.'],
      ['تقرير التقييم', 'برسوم بحسب تعرفة شركة التقييم.'],
      ['DASK', 'تأمين إلزامي ضد الزلازل، سنويًا.'],
      ['مترجم محلّف، كاتب عدل', 'إذا كنت لا تتحدث التركية.'],
    ], src: S.harc }] },
    { h: 'خطوة بخطوة', blocks: [{ type: 'steps', items: [
      { t: 'اختر المشروع', d: 'في LansmanBul اطّلع على قسم «للمشترين الأجانب» في صفحة المشروع.' },
      { t: 'راسل المطوّر عبر واتساب', d: 'الشقق المتاحة والسعر الدقيق وشروط الدفع.' },
      { t: 'احصل على رقم ضريبي', d: 'من مكتب الضرائب، مجانًا.' },
      { t: 'العقد', d: 'للمسكن قيد الإنشاء: عقد وعد بالبيع لدى كاتب العدل.' },
      { t: 'تقرير التقييم', d: 'عبر Web Tapu.' },
      { t: 'الطابو', d: 'نقل الملكية في مديرية الطابو، دفع الرسوم، DASK.' },
      { t: 'طلب الإقامة', d: 'عبر بوابة e-İkamet بعد استلام سند الملكية؛ عقد الوعد بالبيع وحده لا يكفي.' },
    ] }] },
    { h: 'طريق آخر للإقامة', blocks: [{ type: 'p', text: 'منذ 18.11.2026 توجد إقامة مستقلة للأجانب المستثمرين في أدوات مالية: 3 سنوات مقابل 150,000 $ على الأقل، و5 سنوات مقابل 200,000 $ على الأقل. هذا ليس شراء مسكن — اسأل محاميًا عن التفاصيل.', src: S.yatirim }] },
    { blocks: [{ type: 'note', text: 'هذه الصفحة معلومات عامة وليست استشارة قانونية. القواعد قد تتغير؛ تحقّق من المعلومات الحالية لدى رئاسة الهجرة أو مديرية الطابو والمساحة (TKGM) أو محامٍ.' }, { type: 'cta', href: '/', label: 'عرض المشاريع' }] },
  ],
};
