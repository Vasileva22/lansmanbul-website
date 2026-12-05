import { H2 } from '../../components/LegalPage';

// Переводы «Kullanım Koşulları». Юридическую силу имеет турецкая версия.
const P = ({ n, children }) => <p><strong>{n}</strong> {children}</p>;
const Warn = ({ children }) => <p className="bg-red-50 text-red-900 border-l-4 border-red-500 p-4 rounded-r-xl">{children}</p>;
const Defs = ({ children }) => <ul className="list-disc pl-6 space-y-2">{children}</ul>;

export const en = {
  title: 'Terms of Use',
  description: 'lansmanbul.com terms of use',
  Body: () => (
    <>
      <p>Please read the terms below before using the website at www.lansmanbul.com. By visiting www.lansmanbul.com (the “Portal”) and/or as a “User”, you accept, declare and undertake that you have read these “Terms of Use”, fully understood them, accept unconditionally all matters stated in the Terms and on the Portal now and in the future, and will not raise any objection or defence regarding them. If you do not accept these terms, please do not use the Portal.</p>
      <P n="1.1.">The services offered on the Portal and described in Article 3 are provided by www.lansmanbul.com (“LANSMANBUL”). You can contact LANSMANBUL at info@lansmanbul.com.</P>
      <P n="1.2.">LANSMANBUL may change these Terms of Use and any information and Content on the Portal at any time without notice to the User. Changes are published on www.lansmanbul.com and take effect on publication. Anyone who uses the Portal services or accesses the Portal in any way is deemed to accept the Terms of Use and every change made by LANSMANBUL.</P>

      <H2>2. DEFINITIONS</H2>
      <Defs>
        <li><strong>“Content”:</strong> any information, text, file, image, video, figure or other visual, written or audio material published on and accessible through the Portal.</li>
        <li><strong>“User”:</strong> any natural or legal person who accesses the Portal.</li>
        <li><strong>“Portal”:</strong> the website at www.lansmanbul.com and its subdomains, through which LANSMANBUL provides its Services.</li>
        <li><strong>“Programmatic Systems”:</strong> any technological system that accesses the Portal automatically or semi-autonomously (bots, crawlers, scrapers, artificial intelligence, machine learning systems, etc.).</li>
        <li><strong>“LANSMANBUL Interface”:</strong> the designs and web pages used to let Users view the content created by LANSMANBUL and query the LANSMANBUL Database.</li>
        <li><strong>“LANSMANBUL Services” (“Service”):</strong> the applications offered by LANSMANBUL on the Portal to let Users view and filter housing projects and contact construction companies directly or via WhatsApp.</li>
        <li><strong>“LANSMANBUL Database”:</strong> LANSMANBUL’s database in which content accessed on the Portal is stored, classified and made searchable and accessible.</li>
      </Defs>

      <H2>3. LANSMANBUL SERVICES</H2>
      <P n="3.1.">LANSMANBUL is an information platform that brings together information on new housing projects in Ankara. The Portal has two kinds of project pages: (i) “Info card” pages with basic information compiled from public sources, and (ii) pages added or confirmed by the developer company and marked as “Verified project”. Prices, photos and sales terms are published only with the developer company’s approval.</P>
      <P n="3.2.">LANSMANBUL offers filtering, search and listing services on the Portal so that Users can find the housing projects they are looking for more easily.</P>
      <P n="3.3.">LANSMANBUL reserves the right to add new services, change the scope and terms of existing services at any time, close them to third parties and delete them.</P>

      <H2>4. TERMS AND OBLIGATIONS FOR USING THE PORTAL</H2>
      <P n="4.1.">Users accept that they bear the legal and criminal responsibility for all transactions and actions they carry out on the Portal.</P>
      <Warn><strong>4.2. IMPORTANT DISCLAIMER:</strong> The Portal is a real-estate information platform that displays Content provided by construction companies and third parties and/or compiled from publicly available online sources. LANSMANBUL does not under any circumstances guarantee the accuracy, timeliness, authenticity, security or lawfulness of project details, prices, images, plans or other Content viewed by Users. Project and price information is indicative and may change according to construction companies’ current availability and sales policies. Users accept and declare that LANSMANBUL has no responsibility arising from such Content and no obligation to compensate any damages, price differences or misinformation.</Warn>
      <P n="4.3.">Direct access to the LANSMANBUL Database by third parties and data extraction (scraping, crawling) are prohibited. Content may not be copied, reproduced, distributed, processed or indexed by Users or Programmatic Systems.</P>
      <P n="4.4.">Users undertake not to engage in activities on the Portal that constitute unfair competition under the Turkish Commercial Code, and not to act in ways that damage the personal or commercial reputation of LANSMANBUL or third parties. They accept that they will not behave in ways that discriminate on the basis of sex, race, colour, language, religion, belief, sect, ethnic origin, wealth, disability or age.</P>
      <P n="4.5.">Users may view the information they access on the Portal only for non-commercial, personal information purposes. Personal data in project details or listings may not be published, processed or distributed in other media, directly or indirectly.</P>
      <P n="4.6.">LANSMANBUL is a “Hosting Provider” under Turkish Law No. 5651. To comply with the obligations of hosting providers under that legislation, it records and keeps Users’ access and transaction logs on the Portal for the legal period.</P>
      <P n="4.7.">LANSMANBUL measures interest in projects only as numbers (views, WhatsApp taps, favourite additions), without identifying anyone, and may show these totals to the project’s developer. Visitors’ personal data is not shared with business partners. Details are in the Personal Data Protection Notice.</P>
      <P n="4.8.">The Portal does not use advertising or behavioural targeting cookies. Google Analytics is enabled for visit statistics only with the User’s explicit consent. Details are in the Cookie Policy.</P>
      <P n="4.9.">Without LANSMANBUL’s express written permission, Portal content may not be used in any way to train, develop, improve or test artificial intelligence models (including large language models) or similar technologies.</P>
      <P n="4.10.">LANSMANBUL cannot be held liable for any direct or indirect damage resulting from interruptions of the service, failures or delays in data transmission, or data loss on the Portal.</P>

      <H2>4A. ADDITIONAL TERMS FOR DEVELOPER COMPANIES</H2>
      <P n="4A.1.">The person registering in the developer panel declares that they are authorised to act on behalf of the company they represent. LANSMANBUL may ask for a tax number and additional documents to verify the company and may unpublish unverified accounts.</P>
      <P n="4A.2.">The developer company is responsible for the accuracy and timeliness of the project information it adds (price, delivery date, construction stage, payment terms, permit status, etc.) and for its compliance with the relevant legislation (including consumer, pre-sale and advertising legislation).</P>
      <P n="4A.3.">The developer company declares that it has the right to use the photos, images and documents it uploads and that they do not infringe third parties’ intellectual property rights, and grants LANSMANBUL a free, non-exclusive licence to publish them on the Portal. Liability arising from infringement claims rests with the developer company.</P>
      <P n="4A.4.">New projects are published after review by LANSMANBUL. Changes to published projects go live immediately and are logged. LANSMANBUL may remove content it considers misleading or unlawful with notice, or without notice in urgent cases.</P>

      <H2>5. INTELLECTUAL PROPERTY RIGHTS</H2>
      <p>The information accessed on the Portal and the Portal’s design, texts, images, code and interface are works protected by LANSMANBUL’s copyright. Users have no right to copy, share or distribute LANSMANBUL’s services and copyrighted works or make them available to others.</p>

      <H2>6. CHANGES TO THE TERMS OF USE</H2>
      <p>LANSMANBUL may unilaterally change these Terms of Use at any time by announcing them on the Portal. Changed provisions take effect on the date they are announced.</p>

      <H2>7. FORCE MAJEURE</H2>
      <p>In all cases legally deemed force majeure (natural disaster, war, fire, strike, bad weather, infrastructure and internet failures, etc.), LANSMANBUL has no obligation to pay compensation for late, incomplete or non-performance.</p>

      <H2>8. GOVERNING LAW AND JURISDICTION</H2>
      <p>Turkish law applies to the application and interpretation of these Terms of Use. Ankara Courts and Enforcement Offices have jurisdiction over any dispute arising or that may arise from these Terms of Use.</p>

      <H2>9. EFFECTIVE DATE AND ACCEPTANCE</H2>
      <p>These Terms of Use take effect on the date LANSMANBUL publishes them on the Portal. Users accept these Terms of Use by using the Portal.</p>
    </>
  ),
};

export const ru = {
  title: 'Условия использования',
  description: 'Условия использования lansmanbul.com',
  Body: () => (
    <>
      <p>Пожалуйста, прочитайте условия ниже, прежде чем пользоваться сайтом www.lansmanbul.com. Посещая www.lansmanbul.com («Портал») и/или являясь «Пользователем», вы принимаете, заявляете и обязуетесь, что прочитали настоящие «Условия использования», полностью поняли их, безоговорочно принимаете все положения Условий и Портала — нынешние и будущие — и не будете выдвигать против них возражений. Если вы не согласны с условиями, пожалуйста, не пользуйтесь Порталом.</p>
      <P n="1.1.">Услуги Портала, описанные в статье 3, предоставляет www.lansmanbul.com («LANSMANBUL»). Связаться с LANSMANBUL можно по адресу info@lansmanbul.com.</P>
      <P n="1.2.">LANSMANBUL вправе в любое время без уведомления Пользователя изменять настоящие Условия, а также любую информацию и Контент на Портале. Изменения публикуются на www.lansmanbul.com и вступают в силу с даты публикации. Любой, кто пользуется услугами Портала или получает к нему доступ, считается принявшим Условия и все внесённые LANSMANBUL изменения.</P>

      <H2>2. ОПРЕДЕЛЕНИЯ</H2>
      <Defs>
        <li><strong>«Контент»:</strong> любая информация, текст, файл, изображение, видео, цифры и иные визуальные, текстовые и звуковые материалы, опубликованные и доступные на Портале.</li>
        <li><strong>«Пользователь»:</strong> любое физическое или юридическое лицо, получающее доступ к Порталу.</li>
        <li><strong>«Портал»:</strong> сайт www.lansmanbul.com и его поддомены, через которые LANSMANBUL оказывает Услуги.</li>
        <li><strong>«Программные системы»:</strong> любые технологические системы, автоматически или полуавтономно обращающиеся к Порталу (боты, краулеры, скраперы, искусственный интеллект, системы машинного обучения и т. п.).</li>
        <li><strong>«Интерфейс LANSMANBUL»:</strong> дизайн и веб-страницы, позволяющие Пользователям просматривать созданный LANSMANBUL контент и делать запросы к Базе данных LANSMANBUL.</li>
        <li><strong>«Услуги LANSMANBUL» («Услуга»):</strong> приложения LANSMANBUL на Портале, позволяющие Пользователям просматривать и фильтровать жилые проекты и связываться со строительными компаниями напрямую или через WhatsApp.</li>
        <li><strong>«База данных LANSMANBUL»:</strong> база данных LANSMANBUL, в которой хранится, классифицируется и становится доступным для поиска контент Портала.</li>
      </Defs>

      <H2>3. УСЛУГИ LANSMANBUL</H2>
      <P n="3.1.">LANSMANBUL — информационная платформа, собирающая в одном месте сведения о новых жилых проектах в Анкаре. На Портале есть два вида страниц проектов: (i) «Справочные карточки» с основными сведениями из открытых источников и (ii) страницы, добавленные или подтверждённые застройщиком и отмеченные как «Подтверждённый проект». Цены, фото и условия продажи публикуются только с согласия застройщика.</P>
      <P n="3.2.">LANSMANBUL предоставляет на Портале фильтры, поиск и списки, чтобы Пользователям было проще находить нужные проекты.</P>
      <P n="3.3.">LANSMANBUL оставляет за собой право добавлять новые услуги, в любое время менять объём и условия существующих, закрывать их для третьих лиц и удалять.</P>

      <H2>4. УСЛОВИЯ И ОБЯЗАННОСТИ ПРИ ИСПОЛЬЗОВАНИИ ПОРТАЛА</H2>
      <P n="4.1.">Пользователи признают, что несут гражданско-правовую и уголовную ответственность за все свои действия на Портале.</P>
      <Warn><strong>4.2. ВАЖНЫЙ ОТКАЗ ОТ ОТВЕТСТВЕННОСТИ:</strong> Портал — информационная платформа о недвижимости, которая показывает Контент, предоставленный строительными компаниями и третьими лицами и/или собранный из открытых источников в интернете. LANSMANBUL ни при каких обстоятельствах не гарантирует точность, актуальность, достоверность, безопасность и законность сведений о проектах, цен, изображений, планировок и иного Контента. Сведения о проектах и ценах носят ориентировочный характер и могут меняться в зависимости от наличия квартир и политики продаж застройщиков. Пользователи признают, что LANSMANBUL не несёт ответственности за такой Контент и не обязан возмещать ущерб, разницу в ценах или последствия неверной информации.</Warn>
      <P n="4.3.">Прямой доступ третьих лиц к Базе данных LANSMANBUL и извлечение данных (скрапинг, краулинг) запрещены. Пользователи и Программные системы не вправе копировать, воспроизводить, распространять, обрабатывать и индексировать Контент.</P>
      <P n="4.4.">Пользователи обязуются не вести на Портале деятельность, являющуюся недобросовестной конкуренцией по Торговому кодексу Турции, не совершать действий, подрывающих личную и деловую репутацию LANSMANBUL и третьих лиц, и не допускать дискриминации по признаку пола, расы, цвета кожи, языка, религии, убеждений, вероисповедания, этнического происхождения, имущественного положения, инвалидности и возраста.</P>
      <P n="4.5.">Пользователи вправе просматривать полученную на Портале информацию только в некоммерческих, личных информационных целях. Персональные данные из описаний проектов и объявлений нельзя прямо или косвенно публиковать, обрабатывать и распространять в других источниках.</P>
      <P n="4.6.">По турецкому Закону № 5651 LANSMANBUL является «Хостинг-провайдером». Для выполнения обязанностей хостинг-провайдеров LANSMANBUL записывает и хранит журналы доступа и действий Пользователей на Портале в течение установленного законом срока.</P>
      <P n="4.7.">LANSMANBUL измеряет интерес к проектам только в цифрах (просмотры, нажатия на WhatsApp, добавления в избранное), не определяя личность, и может показывать эти итоги застройщику проекта. Персональные данные посетителей деловым партнёрам не передаются. Подробнее — в Уведомлении о защите персональных данных.</P>
      <P n="4.8.">На Портале не используются рекламные cookie и cookie поведенческого таргетинга. Google Analytics для статистики посещений включается только с явного согласия Пользователя. Подробнее — в Политике cookie.</P>
      <P n="4.9.">Без явного письменного разрешения LANSMANBUL контент Портала нельзя каким-либо образом использовать для обучения, разработки, улучшения или тестирования моделей искусственного интеллекта (включая большие языковые модели) и подобных технологий.</P>
      <P n="4.10.">LANSMANBUL не несёт ответственности за прямой или косвенный ущерб от перерывов в работе сервиса, сбоев и задержек передачи данных или потери данных на Портале.</P>

      <H2>4A. ДОПОЛНИТЕЛЬНЫЕ УСЛОВИЯ ДЛЯ ЗАСТРОЙЩИКОВ</H2>
      <P n="4A.1.">Лицо, регистрирующееся в кабинете застройщика, заявляет, что уполномочено действовать от имени представляемой компании. LANSMANBUL может запросить налоговый номер и дополнительные документы для проверки компании и снять с публикации непроверенные аккаунты.</P>
      <P n="4A.2.">Застройщик отвечает за точность и актуальность добавленных им сведений о проекте (цена, срок сдачи, этап строительства, условия оплаты, наличие разрешения и т. п.) и за их соответствие законодательству (включая законодательство о защите прав потребителей, о предварительных продажах и о рекламе).</P>
      <P n="4A.3.">Застройщик заявляет, что имеет право использовать загружаемые фото, изображения и документы и что они не нарушают права интеллектуальной собственности третьих лиц, и предоставляет LANSMANBUL бесплатную неисключительную лицензию на их публикацию на Портале. Ответственность по претензиям о нарушении прав несёт застройщик.</P>
      <P n="4A.4.">Новые проекты публикуются после проверки LANSMANBUL. Изменения в опубликованных проектах вступают в силу сразу и записываются. LANSMANBUL может снять контент, который считает вводящим в заблуждение или незаконным, — с уведомлением, а в срочных случаях без уведомления.</P>

      <H2>5. ИНТЕЛЛЕКТУАЛЬНАЯ СОБСТВЕННОСТЬ</H2>
      <p>Информация на Портале, а также его дизайн, тексты, изображения, код и интерфейс являются произведениями, охраняемыми авторским правом LANSMANBUL. Пользователи не вправе копировать, распространять, передавать или предоставлять другим лицам услуги и охраняемые произведения LANSMANBUL.</p>

      <H2>6. ИЗМЕНЕНИЕ УСЛОВИЙ</H2>
      <p>LANSMANBUL может в одностороннем порядке в любое время изменить настоящие Условия, объявив об этом на Портале. Изменённые положения вступают в силу с даты объявления.</p>

      <H2>7. ФОРС-МАЖОР</H2>
      <p>Во всех случаях, признаваемых законом форс-мажором (стихийные бедствия, война, пожар, забастовка, плохая погода, сбои инфраструктуры и интернета и т. п.), LANSMANBUL не обязан выплачивать компенсацию за просрочку, неполное исполнение или неисполнение.</p>

      <H2>8. ПРИМЕНИМОЕ ПРАВО И ПОДСУДНОСТЬ</H2>
      <p>К применению и толкованию настоящих Условий применяется право Турции. Все споры, возникающие или могущие возникнуть из настоящих Условий, рассматриваются судами и исполнительными органами Анкары.</p>

      <H2>9. ВСТУПЛЕНИЕ В СИЛУ И ПРИНЯТИЕ</H2>
      <p>Настоящие Условия вступают в силу с даты их публикации LANSMANBUL на Портале. Пользуясь Порталом, Пользователи принимают настоящие Условия.</p>
    </>
  ),
};

export const ar = {
  title: 'شروط الاستخدام',
  description: 'شروط استخدام موقع lansmanbul.com',
  Body: () => (
    <>
      <p>يُرجى قراءة الشروط أدناه قبل استخدام موقع www.lansmanbul.com. بزيارتك www.lansmanbul.com («البوابة») و/أو بصفتك «مستخدمًا»، فإنك تقبل وتقرّ وتتعهد بأنك قرأت «شروط الاستخدام» هذه وفهمتها تمامًا، وتقبل دون قيد أو شرط جميع ما ورد فيها وفي البوابة حاليًا ومستقبلًا، وأنك لن تُبدي أي اعتراض أو دفع بشأنها. إذا لم تقبل هذه الشروط فيُرجى عدم استخدام البوابة.</p>
      <P n="1.1.">تُقدَّم الخدمات المعروضة على البوابة والمبيّنة في المادة 3 من قِبل www.lansmanbul.com («LANSMANBUL»). يمكن التواصل مع LANSMANBUL على info@lansmanbul.com.</P>
      <P n="1.2.">يجوز لـ LANSMANBUL تعديل شروط الاستخدام هذه وجميع المعلومات و«المحتوى» على البوابة في أي وقت دون إشعار المستخدم. تُنشر التعديلات على www.lansmanbul.com وتسري من تاريخ نشرها. ويُعدّ كل من يستفيد من خدمات البوابة أو يصل إليها بأي شكل قابلًا لشروط الاستخدام ولكل تعديل تجريه LANSMANBUL.</P>

      <H2>2. التعريفات</H2>
      <Defs>
        <li><strong>«المحتوى»:</strong> كل معلومة أو نص أو ملف أو صورة أو فيديو أو رقم وغيرها من المواد المرئية والمكتوبة والمسموعة المنشورة على البوابة والمتاحة فيها.</li>
        <li><strong>«المستخدم»:</strong> كل شخص طبيعي أو اعتباري يصل إلى البوابة.</li>
        <li><strong>«البوابة»:</strong> موقع www.lansmanbul.com ونطاقاته الفرعية التي تقدّم LANSMANBUL «خدماتها» من خلالها.</li>
        <li><strong>«الأنظمة البرمجية»:</strong> كل نظام تقني يصل إلى البوابة آليًا أو شبه ذاتي (برامج الروبوت، الزواحف، أدوات الكشط، الذكاء الاصطناعي، أنظمة تعلّم الآلة وما شابهها).</li>
        <li><strong>«واجهة LANSMANBUL»:</strong> التصاميم وصفحات الويب المستخدمة لتمكين المستخدمين من عرض المحتوى الذي أنشأته LANSMANBUL والاستعلام من «قاعدة بيانات LANSMANBUL».</li>
        <li><strong>«خدمات LANSMANBUL» («الخدمة»):</strong> التطبيقات التي تقدّمها LANSMANBUL على البوابة لتمكين المستخدمين من تصفّح المشاريع السكنية وتصفيتها والتواصل مع شركات البناء مباشرةً أو عبر واتساب.</li>
        <li><strong>«قاعدة بيانات LANSMANBUL»:</strong> قاعدة البيانات العائدة لـ LANSMANBUL التي يُخزَّن فيها المحتوى المتاح على البوابة ويُصنَّف ويُتاح للاستعلام والوصول.</li>
      </Defs>

      <H2>3. خدمات LANSMANBUL</H2>
      <P n="3.1.">LANSMANBUL منصة معلومات تجمع في مكان واحد معلومات مشاريع الإسكان الجديدة في أنقرة. وتضم البوابة نوعين من صفحات المشاريع: (1) صفحات «بطاقة معلومات» تتضمن معلومات أساسية جُمعت من مصادر عامة، و(2) صفحات أضافها المطوّر أو أكّدها ومعلَّمة بـ«مشروع موثّق». ولا تُنشر الأسعار والصور وشروط البيع إلا بموافقة المطوّر.</P>
      <P n="3.2.">تقدّم LANSMANBUL على البوابة خدمات تصفية وبحث وعرض لتسهيل وصول المستخدمين إلى المشاريع التي يبحثون عنها.</P>
      <P n="3.3.">تحتفظ LANSMANBUL بحق إضافة خدمات جديدة، وتغيير نطاق الخدمات الحالية وشروط تقديمها في أي وقت، وإغلاقها أمام الأطراف الثالثة وحذفها.</P>

      <H2>4. شروط استخدام البوابة والالتزامات</H2>
      <P n="4.1.">يقرّ المستخدمون بأنهم يتحمّلون المسؤولية القانونية والجزائية عن جميع المعاملات والأفعال التي يقومون بها على البوابة.</P>
      <Warn><strong>4.2. إخلاء مسؤولية مهم:</strong> البوابة منصة معلومات عقارية تعرض «محتوى» تقدّمه شركات البناء وأطراف ثالثة و/أو يُجمع من مصادر متاحة للعموم على الإنترنت. ولا تضمن LANSMANBUL بأي حال دقة تفاصيل المشاريع والأسعار والصور والمخططات وغيرها من المحتوى أو حداثتها أو صحتها أو أمانها أو مشروعيتها. معلومات المشاريع والأسعار تقديرية وقد تتغير وفق الشقق المتاحة وسياسات البيع لدى شركات البناء. ويقرّ المستخدمون بأن LANSMANBUL لا تتحمل أي مسؤولية عن هذا المحتوى ولا أي التزام بالتعويض عن الأضرار أو فروق الأسعار أو المعلومات الخاطئة.</Warn>
      <P n="4.3.">يُحظر وصول الأطراف الثالثة مباشرةً إلى «قاعدة بيانات LANSMANBUL» واستخراج البيانات منها (الكشط والزحف). ولا يجوز للمستخدمين أو «الأنظمة البرمجية» نسخ المحتوى أو استنساخه أو توزيعه أو معالجته أو فهرسته.</P>
      <P n="4.4.">يتعهد المستخدمون بعدم القيام على البوابة بأنشطة تُعدّ منافسة غير مشروعة بموجب قانون التجارة التركي، وبعدم الإضرار بالسمعة الشخصية والتجارية لـ LANSMANBUL أو للأطراف الثالثة، وبعدم ممارسة أي تمييز على أساس الجنس أو العرق أو اللون أو اللغة أو الدين أو المعتقد أو المذهب أو الأصل العرقي أو الثروة أو الإعاقة أو العمر.</P>
      <P n="4.5.">يلتزم المستخدمون بعرض المعلومات التي يصلون إليها على البوابة لأغراض معلوماتية شخصية وغير تجارية فقط. ولا يجوز نشر البيانات الشخصية الواردة في تفاصيل المشاريع أو الإعلانات أو معالجتها أو توزيعها في وسائط أخرى بشكل مباشر أو غير مباشر.</P>
      <P n="4.6.">تُعدّ LANSMANBUL «مزوّد استضافة» بموجب القانون التركي رقم 5651، وتسجّل سجلات وصول المستخدمين ومعاملاتهم على البوابة وتحفظها طوال المدة القانونية للوفاء بالتزامات مزوّدي الاستضافة.</P>
      <P n="4.7.">تقيس LANSMANBUL مدى الاهتمام بالمشاريع كأرقام فقط (المشاهدات، نقرات واتساب، الإضافة إلى المفضلة) دون تحديد الهوية، وقد تعرض هذه الأرقام الإجمالية على مطوّر المشروع. ولا تُشارك البيانات الشخصية للزوار مع شركاء الأعمال. التفاصيل في إشعار حماية البيانات الشخصية.</P>
      <P n="4.8.">لا تُستخدم على البوابة ملفات تعريف ارتباط إعلانية أو للاستهداف السلوكي. ويُفعَّل Google Analytics لإحصاءات الزيارات فقط بموافقة المستخدم الصريحة. التفاصيل في سياسة ملفات تعريف الارتباط.</P>
      <P n="4.9.">لا يجوز، دون إذن صريح ومكتوب من LANSMANBUL، استخدام محتوى البوابة بأي شكل لتدريب نماذج الذكاء الاصطناعي (بما فيها النماذج اللغوية الكبيرة) أو التقنيات المماثلة أو تطويرها أو تحسينها أو اختبارها.</P>
      <P n="4.10.">لا تتحمل LANSMANBUL المسؤولية عن أي ضرر مباشر أو غير مباشر ناتج عن انقطاع الخدمة أو أعطال نقل البيانات أو تأخرها أو فقدان البيانات على البوابة.</P>

      <H2>4أ. شروط إضافية للشركات المطوّرة</H2>
      <P n="4A.1.">يقرّ الشخص الذي يسجّل في لوحة المطوّر بأنه مخوّل بالتصرف باسم الشركة التي يمثّلها. ويجوز لـ LANSMANBUL طلب الرقم الضريبي ووثائق إضافية للتحقق من الشركة، وإزالة الحسابات غير الموثّقة من النشر.</P>
      <P n="4A.2.">تتحمل الشركة المطوّرة مسؤولية دقة معلومات المشروع التي تضيفها وحداثتها (السعر، موعد التسليم، مرحلة البناء، شروط الدفع، حالة الرخصة وغيرها) ومطابقتها للتشريعات ذات الصلة (بما فيها تشريعات حماية المستهلك والبيع المسبق والإعلان).</P>
      <P n="4A.3.">تقرّ الشركة المطوّرة بأنها تملك حق استخدام الصور والمواد المرئية والوثائق التي ترفعها، وأنها لا تنتهك حقوق الملكية الفكرية للغير، وتمنح LANSMANBUL ترخيص استخدام مجانيًا وغير حصري لنشرها على البوابة. وتتحمل الشركة المطوّرة المسؤولية الناشئة عن ادعاءات انتهاك الحقوق.</P>
      <P n="4A.4.">تُنشر المشاريع الجديدة بعد مراجعتها من قِبل LANSMANBUL. وتسري التغييرات على المشاريع المنشورة فورًا وتُسجَّل. ويجوز لـ LANSMANBUL إزالة المحتوى الذي تراه مضلّلًا أو مخالفًا للقانون بإشعار، أو دون إشعار في الحالات العاجلة.</P>

      <H2>5. حقوق الملكية الفكرية</H2>
      <p>المعلومات المتاحة على البوابة وتصميمها ونصوصها وصورها وشيفرتها وواجهتها أعمال محمية بحقوق النشر العائدة لـ LANSMANBUL. ولا يحق للمستخدمين نسخ خدمات LANSMANBUL وأعمالها المحمية أو مشاركتها أو توزيعها أو إتاحتها لاستخدام الغير.</p>

      <H2>6. تعديل شروط الاستخدام</H2>
      <p>يجوز لـ LANSMANBUL تعديل شروط الاستخدام هذه من جانب واحد في أي وقت بالإعلان عنها على البوابة، وتسري الأحكام المعدّلة من تاريخ الإعلان.</p>

      <H2>7. القوة القاهرة</H2>
      <p>في جميع الحالات التي تُعدّ قانونًا قوة قاهرة (الكوارث الطبيعية، الحرب، الحريق، الإضراب، سوء الأحوال الجوية، أعطال البنية التحتية والإنترنت وغيرها)، لا يترتب على LANSMANBUL أي التزام بالتعويض عن التأخير في الأداء أو نقصه أو عدمه.</p>

      <H2>8. القانون الواجب التطبيق والاختصاص</H2>
      <p>يُطبَّق القانون التركي على تطبيق شروط الاستخدام هذه وتفسيرها، وتختص محاكم أنقرة ودوائر التنفيذ فيها بالنظر في أي نزاع ينشأ أو قد ينشأ عنها.</p>

      <H2>9. السريان والقبول</H2>
      <p>تسري شروط الاستخدام هذه من تاريخ نشرها من قِبل LANSMANBUL على البوابة، ويُعدّ المستخدمون قابلين لها باستخدامهم البوابة.</p>
    </>
  ),
};
