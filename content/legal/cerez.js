import { H2 } from '../../components/LegalPage';

// Переводы «Çerez Politikası». Юридическую силу имеет турецкая версия.
const Item = ({ title, children }) => (
  <li>
    <strong className="text-slate-900">{title}</strong>
    <p className="mt-1">{children}</p>
  </li>
);
const List = ({ children }) => <ul className="space-y-4 pt-2">{children}</ul>;
const Small = ({ children }) => <p className="text-xs text-slate-400 pt-4 border-t border-slate-100">{children}</p>;

export const en = {
  title: 'Notice on Cookies Used on the Website',
  description: 'lansmanbul.com cookie policy',
  Body: () => (
    <>
      <p>This cookie notice (the “Cookie Notice”) is prepared by www.lansmanbul.com (“LANSMANBUL”) as data controller under the Turkish Personal Data Protection Law No. 6698 (the “Law”).</p>
      <p>Its purpose is to inform you about the personal data obtained automatically through cookies placed on your device by our website: which types of cookies we use and why, for what purposes your data is processed and transferred, your rights regarding your personal data, and how you can manage these cookies.</p>
      <p>LANSMANBUL takes the highest possible level of security measures to ensure that personal data is collected, stored and shared lawfully and kept confidential.</p>
      <p>This Cookie Notice does not cover information collected by external applications, third-party websites and platforms outside LANSMANBUL’s control. LANSMANBUL is not responsible for personal data collected, stored and used by third parties through their own websites.</p>
      <p>LANSMANBUL may update and change this Cookie Notice at any time by publishing it on our website. Updates and changes take effect from the date they are published.</p>

      <H2>What is a cookie?</H2>
      <p>Almost every website uses cookies today. Below we state clearly what information the LANSMANBUL website stores in your browser.</p>
      <p>Cookies are very small text files, usually made of letters and numbers, that websites you visit save on your computer (or other devices such as a smartphone or tablet) through your browser. Cookies do not contain direct personal data about visitors such as name, gender or address.</p>
      <p>Cookies are created by the servers that run the website you visit, so the server can recognise the visitor when they come back. Cookies can be compared to an ID card that shows the website owner that the same visitor has returned.</p>

      <H2>A. Which cookies and browser storage do we use?</H2>
      <p>The LANSMANBUL website <strong>does not use advertising or targeting cookies</strong>. Meta (Facebook) Pixel, Google Ads, Yandex Metrica or similar advertising tools are not used on our site. For visit statistics, Google Analytics is used only if you give explicit consent.</p>
      <List>
        <Item title="1. Necessary and functional storage">Some information needed for the site to work is stored only in your browser (local storage): the projects you add to favourites, the fact that you have seen this notice, and your search and filter preferences. For users who log in to the developer (contractor) panel, the login information that keeps the session open is also stored in the browser. This storage is not sent to our servers and is not used to identify you.</Item>
        <Item title="2. Anonymous project statistics">We keep the interest in projects (page views, WhatsApp button taps, favourite additions) only as numbers. This counting is done without cookies; your IP address, device information or anything that could identify you is not recorded. The only information kept is “which project, which action, when”.</Item>
        <Item title="3. Analytics cookies (only with your consent)">If you choose “Accept” in the notice, Google Analytics 4 is enabled. It collects information such as the number of visits, where visitors come from (e.g. search engine, social media), device type, approximate location (city/country level), pages viewed and WhatsApp button taps. Google Analytics 4 does not store IP addresses; advertising and personalisation signals are turned off. If you choose “Reject”, Google Analytics is not loaded and the site works the same way. You can change your choice at any time via the “Cookie preferences” link at the bottom of the page.</Item>
        <Item title="4. Third-party map service">Yandex Maps is used to show project locations. When the map is displayed, Yandex may place cookies on your device under its own policies. The location picker in the developer panel uses OpenStreetMap. Information collected by these services is subject to the providers’ privacy policies.</Item>
      </List>

      <H2>B. Legal ground</H2>
      <p>Necessary and functional storage is processed under Article 5(2)(c) and (f) of the Law, as it is needed to provide the site and for our legitimate interests. Anonymous project statistics are not personal data.</p>
      <p>Analytics cookies are used based on your explicit consent under Article 5(1) of the Law. You can withdraw consent at any time via the “Cookie preferences” link.</p>
      <p>If we ever decide to use advertising cookies, they will also be enabled only after your explicit consent, and this notice will be updated.</p>

      <H2>C. Method of collection</H2>
      <p>The information above is created automatically through your browser while you use our site.</p>

      <H2>D. Transfers</H2>
      <p>Storage kept in your browser is not transferred to third parties. Anonymous project statistics may be shown to the project’s developer as total numbers. Information collected by the map service is sent directly to the provider (Yandex). If you allow Google Analytics, analytics data is transferred to Google LLC and Google’s servers abroad (e.g. USA); this transfer is based on your explicit consent under Article 9 of the Law. Information may be provided to legally competent public authorities on request to meet legal obligations.</p>

      <H2>E. How to manage cookie preferences</H2>
      <p>It is very important to LANSMANBUL that visitors can freely choose which of their personal data may be collected.</p>
      <p>To block or limit cookies, simply change your browser settings. Information on managing cookies in common browsers (Chrome, Safari, Firefox, Edge) is available in the browser settings. Preference management is not possible for technical cookies that are required for our website to work.</p>

      <H2>F. Rights of the data subject under Article 11 of the Law</H2>
      <p>As a data subject, you can send requests about your rights under Article 11 of the Law in Turkish to LANSMANBUL, as data controller, at info@lansmanbul.com, using the e-mail address registered in our system.</p>
      <p>Data subjects have the right to learn whether their personal data is processed, request information if it is, request correction if it is incomplete or inaccurate, and request its deletion.</p>
      <Small>By law, your application must include your name, surname, Turkish ID number, contact address and the subject of your request. LANSMANBUL reserves the right to verify your identity to prevent unlawful disclosure of your personal data.</Small>
    </>
  ),
};

export const ru = {
  title: 'Уведомление о файлах cookie на сайте',
  description: 'Политика cookie lansmanbul.com',
  Body: () => (
    <>
      <p>Это уведомление о cookie («Уведомление») подготовлено www.lansmanbul.com («LANSMANBUL») как оператором данных в соответствии с турецким Законом № 6698 о защите персональных данных («Закон»).</p>
      <p>Его цель — рассказать о персональных данных, которые автоматически получаются через cookie, размещаемые нашим сайтом на вашем устройстве: какие cookie мы используем и зачем, для чего обрабатываются и кому передаются данные, какие у вас права и как управлять cookie.</p>
      <p>LANSMANBUL принимает максимально возможные меры безопасности, чтобы персональные данные собирались, хранились и передавались законно и оставались конфиденциальными.</p>
      <p>Уведомление не распространяется на информацию, которую собирают внешние приложения, сайты и платформы третьих лиц вне контроля LANSMANBUL. LANSMANBUL не отвечает за персональные данные, которые третьи лица собирают, хранят и используют через свои сайты.</p>
      <p>LANSMANBUL может в любой момент обновить это Уведомление, опубликовав его на сайте. Изменения действуют с даты публикации.</p>

      <H2>Что такое cookie?</H2>
      <p>Сегодня cookie используют почти все сайты. Ниже мы прямо указываем, какие данные сайт LANSMANBUL хранит в вашем браузере.</p>
      <p>Cookie — это очень маленькие текстовые файлы, обычно из букв и цифр, которые посещаемые сайты сохраняют через браузер на вашем компьютере (или смартфоне, планшете). Cookie не содержат прямых персональных данных посетителя, таких как имя, пол или адрес.</p>
      <p>Cookie создаются серверами сайта, который вы посещаете, чтобы сервер узнал посетителя при повторном визите. Их можно сравнить с удостоверением, которое показывает владельцу сайта, что вернулся тот же посетитель.</p>

      <H2>A. Какие cookie и записи в браузере мы используем?</H2>
      <p>На сайте LANSMANBUL <strong>нет рекламных и таргетинговых cookie</strong>. Meta (Facebook) Pixel, Google Ads, Яндекс Метрика и подобные рекламные инструменты не используются. Для статистики посещений Google Analytics применяется только с вашего явного согласия.</p>
      <List>
        <Item title="1. Необходимые и функциональные записи">Некоторые данные, нужные для работы сайта, хранятся только в вашем браузере (локальное хранилище): проекты в избранном, отметка о том, что вы видели это уведомление, настройки поиска и фильтров. Для пользователей кабинета застройщика в браузере также хранятся данные входа, чтобы сеанс оставался открытым. Эти записи не отправляются на наши серверы и не используются для вашей идентификации.</Item>
        <Item title="2. Анонимная статистика проектов">Интерес к проектам (просмотры страниц, нажатия на WhatsApp, добавления в избранное) мы храним только в виде чисел. Подсчёт ведётся без cookie; IP-адрес, данные устройства и всё, что могло бы вас идентифицировать, не записывается. Хранится только «какой проект, какое действие, когда».</Item>
        <Item title="3. Аналитические cookie (только с вашего согласия)">Если вы выберете «Принять», включается Google Analytics 4. Он собирает число посещений, откуда пришли посетители (например, поисковик, соцсети), тип устройства, примерное местоположение (город/страна), просмотренные страницы и нажатия на WhatsApp. Google Analytics 4 не хранит IP-адреса; рекламные сигналы и персонализация выключены. Если выбрать «Отклонить», Google Analytics не загружается, а сайт работает так же. Выбор можно изменить в любой момент по ссылке «Настройки cookie» внизу страницы.</Item>
        <Item title="4. Картографический сервис третьей стороны">Для показа расположения проектов используются Яндекс Карты. При отображении карты Яндекс может размещать cookie на вашем устройстве по своим правилам. Карта выбора точки в кабинете застройщика работает на OpenStreetMap. Собранные этими сервисами данные регулируются их политиками конфиденциальности.</Item>
      </List>

      <H2>B. Правовое основание</H2>
      <p>Необходимые и функциональные записи обрабатываются на основании пунктов (c) и (f) части 2 статьи 5 Закона, так как нужны для работы сайта и наших законных интересов. Анонимная статистика проектов не является персональными данными.</p>
      <p>Аналитические cookie используются на основании вашего явного согласия по части 1 статьи 5 Закона. Отозвать согласие можно в любой момент по ссылке «Настройки cookie».</p>
      <p>Если мы когда-либо решим использовать рекламные cookie, они тоже будут включаться только после вашего явного согласия, а это уведомление будет обновлено.</p>

      <H2>C. Способ сбора</H2>
      <p>Указанные данные создаются автоматически через ваш браузер, пока вы пользуетесь сайтом.</p>

      <H2>D. Передача</H2>
      <p>Записи в вашем браузере третьим лицам не передаются. Анонимная статистика проекта может показываться его застройщику в виде общих чисел. Данные, собранные картографическим сервисом, поступают напрямую поставщику (Яндекс). Если вы разрешили Google Analytics, аналитические данные передаются Google LLC и на серверы Google за рубежом (например, в США); эта передача основана на вашем явном согласии по статье 9 Закона. Для выполнения требований закона сведения могут быть предоставлены уполномоченным государственным органам по их запросу.</p>

      <H2>E. Как управлять cookie</H2>
      <p>Для LANSMANBUL очень важно, чтобы посетители могли свободно решать, какие их персональные данные можно собирать.</p>
      <p>Чтобы заблокировать или ограничить cookie, достаточно изменить настройки браузера. Сведения об управлении cookie есть в настройках популярных браузеров (Chrome, Safari, Firefox, Edge). Для технических cookie, необходимых для работы сайта, управление выбором невозможно.</p>

      <H2>F. Права субъекта данных по статье 11 Закона</H2>
      <p>Запросы о своих правах по статье 11 Закона вы можете направить на турецком языке оператору данных LANSMANBUL по адресу info@lansmanbul.com с e-mail, зарегистрированного в нашей системе.</p>
      <p>Субъекты данных вправе узнать, обрабатываются ли их персональные данные, запросить сведения об этом, потребовать исправить неполные или неверные данные и потребовать их удаления.</p>
      <Small>По закону в обращении обязательно указываются имя, фамилия, турецкий идентификационный номер, адрес для связи и суть запроса. LANSMANBUL вправе проверить вашу личность, чтобы предотвратить незаконную передачу ваших персональных данных.</Small>
    </>
  ),
};

export const ar = {
  title: 'إشعار بشأن ملفات تعريف الارتباط المستخدمة في الموقع',
  description: 'سياسة ملفات تعريف الارتباط لموقع lansmanbul.com',
  Body: () => (
    <>
      <p>أعدّ موقع www.lansmanbul.com («LANSMANBUL») هذا الإشعار بصفته مسؤولًا عن البيانات، وفقًا لقانون حماية البيانات الشخصية التركي رقم 6698 («القانون»).</p>
      <p>يهدف الإشعار إلى إعلامك بالبيانات الشخصية التي يُحصل عليها تلقائيًا عبر ملفات تعريف الارتباط التي يضعها موقعنا على جهازك: أنواعها وأغراضها، وأغراض معالجة بياناتك ونقلها، وحقوقك، وكيفية إدارة هذه الملفات.</p>
      <p>تتخذ LANSMANBUL أعلى مستوى ممكن من التدابير الأمنية لضمان جمع البيانات الشخصية وحفظها ومشاركتها بصورة قانونية والحفاظ على سريتها.</p>
      <p>لا يشمل هذا الإشعار المعلومات التي تجمعها التطبيقات الخارجية ومواقع ومنصات الأطراف الثالثة الخارجة عن سيطرة LANSMANBUL، ولا تتحمل LANSMANBUL مسؤولية البيانات التي تجمعها الأطراف الثالثة وتحفظها وتستخدمها عبر مواقعها.</p>
      <p>يجوز لـ LANSMANBUL تحديث هذا الإشعار وتعديله في أي وقت بنشره على موقعنا، وتسري التحديثات من تاريخ نشرها.</p>

      <H2>ما هي ملفات تعريف الارتباط؟</H2>
      <p>تستخدم معظم المواقع اليوم ملفات تعريف الارتباط. ونبيّن أدناه بوضوح المعلومات التي يحفظها موقع LANSMANBUL في متصفحك.</p>
      <p>ملفات تعريف الارتباط ملفات نصية صغيرة جدًا، تتكوّن عادةً من حروف وأرقام، تحفظها المواقع التي تزورها عبر المتصفح على حاسوبك (أو على أجهزة أخرى كالهاتف الذكي أو الجهاز اللوحي). ولا تتضمن بيانات شخصية مباشرة عن الزائر مثل الاسم أو الجنس أو العنوان.</p>
      <p>تُنشئها خوادم الموقع الذي تزوره، ليتعرّف الخادم على الزائر عند عودته. ويمكن تشبيهها ببطاقة هوية تُظهر لصاحب الموقع أن الزائر نفسه قد عاد.</p>

      <H2>أ. ما ملفات تعريف الارتباط وسجلات المتصفح التي نستخدمها؟</H2>
      <p><strong>لا يستخدم موقع LANSMANBUL ملفات تعريف ارتباط إعلانية أو استهدافية</strong>. ولا توجد على موقعنا أدوات مثل Meta (Facebook) Pixel أو Google Ads أو Yandex Metrica أو ما شابهها. ولإحصاءات الزيارات يُستخدم Google Analytics فقط بموافقتك الصريحة.</p>
      <List>
        <Item title="1. السجلات الضرورية والوظيفية">تُحفظ بعض المعلومات اللازمة لعمل الموقع في متصفحك فقط (التخزين المحلي): المشاريع التي أضفتها إلى المفضلة، وأنك رأيت هذا الإشعار، وتفضيلات البحث والتصفية. وللمستخدمين الذين يسجّلون الدخول إلى لوحة المطوّر تُحفظ في المتصفح أيضًا معلومات الدخول التي تُبقي الجلسة مفتوحة. لا تُرسل هذه السجلات إلى خوادمنا ولا تُستخدم للتعرّف عليك.</Item>
        <Item title="2. إحصاءات المشاريع المجهولة">نحفظ مدى الاهتمام بالمشاريع (مشاهدات الصفحات، ونقرات زر واتساب، والإضافة إلى المفضلة) كأرقام فقط. يجري هذا العدّ دون ملفات تعريف ارتباط؛ ولا يُسجَّل عنوان IP ولا معلومات الجهاز ولا أي شيء قد يحدد هويتك. ما يُحفظ هو فقط «أي مشروع، أي إجراء، متى».</Item>
        <Item title="3. ملفات التحليلات (بموافقتك فقط)">إذا اخترت «قبول» في الإشعار يُفعَّل Google Analytics 4، الذي يجمع معلومات مثل عدد الزيارات، ومصدر قدوم الزوار (مثل محرك البحث أو وسائل التواصل)، ونوع الجهاز، والموقع التقريبي (على مستوى المدينة/الدولة)، والصفحات المعروضة، ونقرات زر واتساب. لا يحفظ Google Analytics 4 عناوين IP، وإشارات الإعلانات والتخصيص معطّلة. وإذا اخترت «رفض» لا يُحمَّل Google Analytics ويستمر الموقع في العمل بالطريقة نفسها. يمكنك تغيير اختيارك في أي وقت عبر رابط «تفضيلات ملفات تعريف الارتباط» أسفل الصفحة.</Item>
        <Item title="4. خدمة خرائط تابعة لطرف ثالث">تُستخدم خرائط Yandex لعرض مواقع المشاريع. وعند عرض الخريطة قد تضع Yandex ملفات تعريف ارتباط على جهازك وفق سياساتها. أما خريطة اختيار الموقع في لوحة المطوّر فتعتمد على OpenStreetMap. وتخضع المعلومات التي تجمعها هذه الخدمات لسياسات الخصوصية الخاصة بمزوّديها.</Item>
      </List>

      <H2>ب. الأساس القانوني</H2>
      <p>تُعالَج السجلات الضرورية والوظيفية استنادًا إلى البندين (c) و(f) من الفقرة 2 من المادة 5 من القانون، لأنها لازمة لتقديم الموقع ولمصالحنا المشروعة. وإحصاءات المشاريع المجهولة ليست بيانات شخصية.</p>
      <p>تُستخدم ملفات التحليلات استنادًا إلى موافقتك الصريحة بموجب الفقرة 1 من المادة 5 من القانون، ويمكنك سحب موافقتك في أي وقت عبر رابط «تفضيلات ملفات تعريف الارتباط».</p>
      <p>إذا قررنا مستقبلًا استخدام ملفات تعريف ارتباط إعلانية فلن تُفعَّل إلا بعد موافقتك الصريحة، وسيُحدَّث هذا الإشعار.</p>

      <H2>ج. طريقة الجمع</H2>
      <p>تُنشأ المعلومات أعلاه تلقائيًا عبر متصفحك أثناء استخدامك موقعنا.</p>

      <H2>د. النقل</H2>
      <p>لا تُنقل السجلات المحفوظة في متصفحك إلى أطراف ثالثة. وقد تُعرض إحصاءات المشروع المجهولة على مطوّره كأرقام إجمالية. وتُرسل المعلومات التي تجمعها خدمة الخرائط مباشرةً إلى مزوّدها (Yandex). وإذا سمحت بـ Google Analytics تُنقل بيانات التحليلات إلى Google LLC وخوادم Google في الخارج (مثل الولايات المتحدة)؛ ويستند هذا النقل إلى موافقتك الصريحة بموجب المادة 9 من القانون. وقد تُقدَّم المعلومات إلى الجهات العامة المختصة قانونًا عند طلبها للوفاء بالالتزامات القانونية.</p>

      <H2>هـ. كيفية إدارة تفضيلات ملفات تعريف الارتباط</H2>
      <p>من المهم جدًا لـ LANSMANBUL أن يتمكن الزوار من اختيار البيانات الشخصية التي يمكن جمعها عنهم بحرية.</p>
      <p>لحظر ملفات تعريف الارتباط أو تقييدها يكفي تغيير إعدادات متصفحك. وتتوفر معلومات إدارتها في إعدادات المتصفحات الشائعة (Chrome وSafari وFirefox وEdge). ولا يمكن إدارة التفضيلات بالنسبة لملفات تعريف الارتباط التقنية الضرورية لعمل موقعنا.</p>

      <H2>و. حقوق صاحب البيانات بموجب المادة 11 من القانون</H2>
      <p>بصفتك صاحب بيانات، يمكنك إرسال طلباتك المتعلقة بحقوقك بموجب المادة 11 من القانون باللغة التركية إلى LANSMANBUL بصفتها المسؤولة عن البيانات على العنوان info@lansmanbul.com، مستخدمًا بريدك الإلكتروني المسجّل في نظامنا.</p>
      <p>يحق لأصحاب البيانات معرفة ما إذا كانت بياناتهم الشخصية تُعالَج، وطلب معلومات عنها، وطلب تصحيحها إن كانت ناقصة أو غير صحيحة، وطلب حذفها.</p>
      <Small>يُشترط قانونًا أن يتضمن طلبك الاسم واللقب ورقم الهوية التركية وعنوان التواصل وموضوع الطلب. وتحتفظ LANSMANBUL بحق التحقق من هويتك لمنع الإفصاح غير القانوني عن بياناتك الشخصية.</Small>
    </>
  ),
};
