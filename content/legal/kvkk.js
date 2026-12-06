import Link from 'next/link';
import { H2, UL } from '../../components/LegalPage';

// Переводы «KVKK Aydınlatma Metni». Юридическую силу имеет турецкая версия (pages/kisisel-verilerin-korunmasi.js).
const A = ({ href, children }) => <Link href={href} className="text-emerald-700 underline">{children}</Link>;
const Mail = () => <a href="mailto:info@lansmanbul.com" className="text-emerald-700 underline">info@lansmanbul.com</a>;

export const en = {
  title: 'Personal Data Protection Notice (KVKK)',
  description: 'lansmanbul.com personal data protection notice',
  Body: () => (
    <>
      <p>This notice is issued under Article 10 of the Turkish Personal Data Protection Law No. 6698 (the “Law”) by LANSMANBUL (“LANSMANBUL”, “we”), which operates the website www.lansmanbul.com (the “Portal”). It explains how we process the personal data of visitors to the Portal and of developer companies (construction companies, contractors) that add projects to the Portal.</p>

      <H2>1. Data controller</H2>
      <p>The data controller is LANSMANBUL. For applications and questions: <Mail />.</p>

      <H2>2. Portal visitors</H2>
      <p>You do not need an account to browse projects on the Portal, and we do not ask for your name, phone number or e-mail. Your e-mail is collected only if you fill in the “Notify me when the price is announced” form yourself.</p>
      <UL>
        <li><strong>Contacting via WhatsApp:</strong> when you tap a “WhatsApp” button you are taken straight to the WhatsApp app. Your message and phone number go directly to the company you write to, not to LANSMANBUL; that company and WhatsApp are responsible for this correspondence.</li>
        <li><strong>Favourites and preferences:</strong> the projects you add to favourites and your cookie choice are stored only in your own browser and are not sent to us.</li>
        <li><strong>Anonymous project statistics:</strong> the number of views, WhatsApp taps and favourite additions for a project are kept without identifying you, only as “which project, which action, when”. No IP address or device information is recorded.</li>
        <li><strong>Google Analytics (only with your consent):</strong> if you choose “Accept” in the cookie notice, visit statistics are measured with Google Analytics. Details are in the <A href="/cerez-politikasi">Cookie Policy</A>.</li>
        <li><strong>Price notification (only if you ask):</strong> if you leave your e-mail to be told when a project’s price is announced, we keep your e-mail, which project it is for, your language and the date of consent. It is used only to send that notification and is not shared with developers; it is deleted after the notification is sent or within 12 months at the latest. You can ask for deletion at any time at info@lansmanbul.com. Legal ground: your explicit consent.</li>
        <li><strong>Technical logs:</strong> the hosting provider of the Portal may keep access logs (IP address, date and time, requested page) for security and for obligations under Turkish Law No. 5651.</li>
      </UL>

      <H2>3. Developer companies (developer panel)</H2>
      <p>For users who register as a company and add projects, the following data is processed:</p>
      <UL>
        <li><strong>Identity and contact:</strong> the authorised person’s name and surname, title, phone number and e-mail address.</li>
        <li><strong>Company details:</strong> company name, tax number (for sole proprietorships this may be the Turkish ID number) and website. The tax number is used to verify the company and for invoicing, and is not published on the Portal.</li>
        <li><strong>Account security:</strong> login e-mail and password (the password is stored encrypted by the authentication provider; LANSMANBUL cannot see it).</li>
        <li><strong>Project content:</strong> uploaded project information, photos, construction-site photos, the optional building permit document (not published, only viewed for verification) and a log of changes made to the project (who changed what and when).</li>
        <li><strong>Consent records:</strong> the date the personal data notice and terms of use were accepted; for decisions made through a project approval link sent via WhatsApp, the decision, date and time, IP address and browser information as proof of approval.</li>
        <li><strong>Statistics:</strong> anonymous view and tap counts for the company’s projects.</li>
      </UL>

      <H2>4. Purposes of processing</H2>
      <UL>
        <li>Publishing housing projects on the Portal and allowing visitors to view them;</li>
        <li>Verifying developer companies, managing their accounts, checking and publishing project information;</li>
        <li>Monitoring the accuracy of project information and photo rights, and keeping a record of changes;</li>
        <li>Providing project statistics to companies and invoicing paid services that may be offered in the future;</li>
        <li>Keeping the Portal secure, responding to requests and meeting legal obligations.</li>
      </UL>

      <H2>5. Legal grounds</H2>
      <p>Your personal data is processed under Article 5(2) of the Law on the following grounds: establishing and performing a contract for the developer account and project publication (c), legal obligations (ç), establishing, exercising or protecting a right (e) and our legitimate interests (f). Google Analytics cookies and the related transfer abroad are based on your explicit consent.</p>

      <H2>6. Transfers</H2>
      <UL>
        <li><strong>Infrastructure providers:</strong> the Portal uses hosting (Vercel Inc.) and database, file storage and authentication (Supabase Inc.) services. These providers’ servers are located abroad (USA); transfers are made in accordance with Article 9 of the Law.</li>
        <li><strong>E-mail infrastructure:</strong> account verification and password reset e-mails are sent through an e-mail delivery service.</li>
        <li><strong>Google:</strong> only if you allow Google Analytics, measurement data is transferred to Google.</li>
        <li><strong>Visitors:</strong> the project information, photos and sales contact number that the developer has approved for publication are published openly on the Portal. The tax number, the authorised person’s personal contact details and the permit document are not published.</li>
        <li><strong>Authorities:</strong> to competent public authorities and courts when required by law.</li>
      </UL>

      <H2>7. Retention period</H2>
      <p>Developer account data is kept while the account is active and, after it is closed, for the periods set by the relevant legislation (tax, commercial and limitation periods). Consent records and change history are kept for the limitation period as evidence in possible disputes. When the period ends, the data is deleted, destroyed or anonymised.</p>

      <H2>8. Your rights</H2>
      <p>Under Article 11 of the Law you have the right to: learn whether your personal data is processed and, if so, request information about it; learn the purpose of processing and whether it is used accordingly; know the third parties in Turkey or abroad to whom it is transferred; request correction if it is incomplete or inaccurate; request its deletion or destruction under Article 7 of the Law; request that these actions be notified to third parties to whom it was transferred; object to a result against you arising solely from automated analysis; and claim compensation if you suffer damage from unlawful processing.</p>
      <p>You can send your applications to <Mail />. Applications are answered free of charge within 30 days at the latest.</p>
    </>
  ),
};

export const ru = {
  title: 'Уведомление о защите персональных данных (KVKK)',
  description: 'Уведомление lansmanbul.com о защите персональных данных',
  Body: () => (
    <>
      <p>Это уведомление подготовлено в соответствии со статьёй 10 турецкого Закона № 6698 о защите персональных данных («Закон») компанией LANSMANBUL («LANSMANBUL», «мы»), которая управляет сайтом www.lansmanbul.com («Портал»). Оно объясняет, как мы обрабатываем персональные данные посетителей Портала и компаний-застройщиков (строительных компаний, подрядчиков), которые добавляют на Портал свои проекты.</p>

      <H2>1. Оператор данных</H2>
      <p>Оператор данных — LANSMANBUL. Обращения и вопросы: <Mail />.</p>

      <H2>2. Посетители Портала</H2>
      <p>Чтобы смотреть проекты на Портале, регистрация не нужна, и мы не спрашиваем ваше имя, телефон или e-mail. E-mail мы получаем, только если вы сами заполните форму «Сообщить, когда появится цена».</p>
      <UL>
        <li><strong>Связь через WhatsApp:</strong> при нажатии кнопки «WhatsApp» вы переходите прямо в приложение WhatsApp. Ваше сообщение и номер телефона получает компания, которой вы пишете, а не LANSMANBUL; за эту переписку отвечают эта компания и WhatsApp.</li>
        <li><strong>Избранное и настройки:</strong> проекты, добавленные в избранное, и ваш выбор по cookie хранятся только в вашем браузере и нам не отправляются.</li>
        <li><strong>Анонимная статистика проектов:</strong> число просмотров, нажатий на WhatsApp и добавлений в избранное хранится без вашей идентификации — только как «какой проект, какое действие, когда». IP-адрес и данные устройства не записываются.</li>
        <li><strong>Google Analytics (только с вашего согласия):</strong> если в уведомлении о cookie вы выберете «Принять», статистика посещений измеряется с помощью Google Analytics. Подробнее — в <A href="/cerez-politikasi">Политике cookie</A>.</li>
        <li><strong>Уведомление о цене (только по вашему желанию):</strong> если вы оставите e-mail, чтобы узнать, когда появится цена проекта, мы храним e-mail, проект, язык и дату согласия. Это используется только для этого уведомления и не передаётся застройщикам; удаляется после отправки уведомления или не позднее чем через 12 месяцев. Удалить можно в любой момент, написав на info@lansmanbul.com. Правовое основание: ваше явное согласие.</li>
        <li><strong>Технические журналы:</strong> хостинг-провайдер Портала может хранить журналы доступа (IP-адрес, дата и время, запрошенная страница) для безопасности и в рамках обязанностей по турецкому Закону № 5651.</li>
      </UL>

      <H2>3. Компании-застройщики (кабинет застройщика)</H2>
      <p>Для пользователей, которые регистрируются как компания и добавляют проекты, обрабатываются следующие данные:</p>
      <UL>
        <li><strong>Личность и контакты:</strong> имя и фамилия уполномоченного лица, должность, номер телефона, e-mail.</li>
        <li><strong>Данные компании:</strong> название, налоговый номер (у индивидуальных предпринимателей это может быть турецкий ИНН/номер удостоверения личности), сайт. Налоговый номер используется для проверки компании и выставления счетов и на Портале не публикуется.</li>
        <li><strong>Безопасность аккаунта:</strong> e-mail для входа и пароль (пароль хранит в зашифрованном виде провайдер аутентификации; LANSMANBUL его не видит).</li>
        <li><strong>Содержимое проектов:</strong> загруженные сведения о проекте, фотографии, фото со стройки, по желанию — разрешение на строительство (не публикуется, используется только для проверки) и журнал изменений проекта (кто, когда и что изменил).</li>
        <li><strong>Записи о согласии:</strong> дата принятия уведомления о персональных данных и условий использования; для решений, принятых по ссылке подтверждения проекта, отправленной через WhatsApp, — решение, дата и время, IP-адрес и данные браузера как доказательство согласия.</li>
        <li><strong>Статистика:</strong> анонимные числа просмотров и нажатий по проектам компании.</li>
      </UL>

      <H2>4. Цели обработки</H2>
      <UL>
        <li>Публикация жилых проектов на Портале и возможность для посетителей их просматривать;</li>
        <li>Проверка компаний-застройщиков, управление их аккаунтами, проверка и публикация сведений о проектах;</li>
        <li>Контроль достоверности сведений о проектах и прав на фото, ведение журнала изменений;</li>
        <li>Предоставление компаниям статистики проектов и выставление счетов за платные услуги, которые могут появиться в будущем;</li>
        <li>Обеспечение безопасности Портала, ответы на обращения и выполнение требований закона.</li>
      </UL>

      <H2>5. Правовые основания</H2>
      <p>Ваши персональные данные обрабатываются на основании части 2 статьи 5 Закона: заключение и исполнение договора по аккаунту застройщика и публикации проекта (c), обязанности по закону (ç), установление, осуществление или защита права (e) и наши законные интересы (f). Cookie Google Analytics и связанная с ними передача данных за рубеж основаны на вашем явном согласии.</p>

      <H2>6. Передача данных</H2>
      <UL>
        <li><strong>Поставщики инфраструктуры:</strong> Портал работает на хостинге Vercel Inc. и использует базу данных, хранилище файлов и аутентификацию Supabase Inc. Серверы этих поставщиков находятся за рубежом (США); передача осуществляется в соответствии со статьёй 9 Закона.</li>
        <li><strong>Почтовая инфраструктура:</strong> письма для подтверждения аккаунта и сброса пароля отправляются через сервис рассылки e-mail.</li>
        <li><strong>Google:</strong> только если вы разрешили Google Analytics, данные измерений передаются Google.</li>
        <li><strong>Посетители:</strong> сведения о проекте, фото и номер отдела продаж, которые застройщик разрешил публиковать, открыто показываются на Портале. Налоговый номер, личные контакты уполномоченного лица и документ о разрешении не публикуются.</li>
        <li><strong>Государственные органы:</strong> уполномоченным государственным органам и судам — если этого требует закон.</li>
      </UL>

      <H2>7. Срок хранения</H2>
      <p>Данные аккаунта застройщика хранятся, пока аккаунт активен, а после его закрытия — в течение сроков, установленных законодательством (налоговых, коммерческих и сроков исковой давности). Записи о согласии и история изменений хранятся в течение срока исковой давности как доказательство на случай споров. По истечении срока данные удаляются, уничтожаются или обезличиваются.</p>

      <H2>8. Ваши права</H2>
      <p>По статье 11 Закона вы вправе: узнать, обрабатываются ли ваши персональные данные, и если да — запросить сведения об этом; узнать цель обработки и соответствует ли ей использование данных; знать третьих лиц в Турции или за рубежом, которым данные переданы; потребовать исправления неполных или неверных данных; потребовать их удаления или уничтожения в рамках статьи 7 Закона; потребовать уведомить об этих действиях третьих лиц, которым данные были переданы; возразить против неблагоприятного для вас результата, полученного исключительно автоматическим анализом; потребовать возмещения ущерба, причинённого незаконной обработкой.</p>
      <p>Обращения можно направить на <Mail />. Ответ даётся бесплатно не позднее чем через 30 дней.</p>
    </>
  ),
};

export const ar = {
  title: 'إشعار حماية البيانات الشخصية (KVKK)',
  description: 'إشعار lansmanbul.com بشأن حماية البيانات الشخصية',
  Body: () => (
    <>
      <p>أُعدّ هذا الإشعار وفقًا للمادة 10 من قانون حماية البيانات الشخصية التركي رقم 6698 («القانون») من قِبل LANSMANBUL («LANSMANBUL» أو «نحن»)، التي تدير موقع www.lansmanbul.com («البوابة»)، لبيان كيفية معالجة البيانات الشخصية لزوار البوابة وللشركات المطوّرة (شركات البناء والمقاولين) التي تضيف مشاريعها إليها.</p>

      <H2>1. المسؤول عن البيانات</H2>
      <p>المسؤول عن البيانات هو LANSMANBUL. للطلبات والاستفسارات: <Mail />.</p>

      <H2>2. زوار البوابة</H2>
      <p>لا يلزم إنشاء حساب لتصفّح المشاريع على البوابة، ولا نطلب منك اسمك أو رقم هاتفك أو بريدك الإلكتروني. لا نحصل على بريدك الإلكتروني إلا إذا ملأت بنفسك نموذج «أبلغني عند إعلان السعر».</p>
      <UL>
        <li><strong>التواصل عبر واتساب:</strong> عند الضغط على زر «واتساب» تنتقل مباشرةً إلى تطبيق واتساب. تصل رسالتك ورقم هاتفك مباشرةً إلى الشركة التي تراسلها، لا إلى LANSMANBUL؛ وتكون تلك الشركة وواتساب مسؤولتين عن هذه المراسلات.</li>
        <li><strong>المفضلة والتفضيلات:</strong> تُحفظ المشاريع التي تضيفها إلى المفضلة واختيارك بشأن ملفات تعريف الارتباط في متصفحك فقط، ولا تُرسل إلينا.</li>
        <li><strong>إحصاءات المشاريع المجهولة:</strong> تُحفظ أعداد المشاهدات ونقرات واتساب والإضافة إلى المفضلة لكل مشروع دون التعرّف على هويتك، بصيغة «أي مشروع، أي إجراء، متى» فقط. لا يُسجَّل عنوان IP ولا معلومات الجهاز.</li>
        <li><strong>Google Analytics (بموافقتك فقط):</strong> إذا اخترت «قبول» في إشعار ملفات تعريف الارتباط، تُقاس إحصاءات الزيارات عبر Google Analytics. التفاصيل في <A href="/cerez-politikasi">سياسة ملفات تعريف الارتباط</A>.</li>
        <li><strong>إشعار السعر (بطلبك فقط):</strong> إذا تركت بريدك الإلكتروني لإبلاغك عند إعلان سعر مشروع، نحفظ بريدك والمشروع ولغتك وتاريخ الموافقة. يُستخدم ذلك لإرسال هذا الإشعار فقط ولا يُشارك مع المطوّرين، ويُحذف بعد إرسال الإشعار أو خلال 12 شهرًا كحد أقصى. يمكنك طلب الحذف في أي وقت عبر info@lansmanbul.com. الأساس القانوني: موافقتك الصريحة.</li>
        <li><strong>السجلات التقنية:</strong> قد يحتفظ مزوّد الاستضافة بسجلات الوصول (عنوان IP، التاريخ والوقت، الصفحة المطلوبة) لأغراض الأمان وللالتزامات بموجب القانون التركي رقم 5651.</li>
      </UL>

      <H2>3. الشركات المطوّرة (لوحة المطوّر)</H2>
      <p>تُعالَج البيانات التالية للمستخدمين الذين يسجّلون كشركة ويضيفون مشاريع:</p>
      <UL>
        <li><strong>الهوية والتواصل:</strong> اسم الشخص المفوَّض ولقبه، المسمّى الوظيفي، رقم الهاتف، البريد الإلكتروني.</li>
        <li><strong>بيانات الشركة:</strong> اسم الشركة، الرقم الضريبي (قد يكون رقم الهوية التركية في المؤسسات الفردية)، الموقع الإلكتروني. يُستخدم الرقم الضريبي للتحقق من الشركة وللفوترة، ولا يُنشر على البوابة.</li>
        <li><strong>أمان الحساب:</strong> البريد الإلكتروني لتسجيل الدخول وكلمة المرور (يحفظ مزوّد المصادقة كلمة المرور مشفّرة، ولا تستطيع LANSMANBUL رؤيتها).</li>
        <li><strong>محتوى المشاريع:</strong> معلومات المشروع المرفوعة، الصور، صور موقع البناء، رخصة البناء اختياريًا (لا تُنشر وتُستخدم للتحقق فقط)، وسجلّ التغييرات على المشروع (من غيّر ماذا ومتى).</li>
        <li><strong>سجلات الموافقة:</strong> تاريخ قبول إشعار البيانات الشخصية وشروط الاستخدام؛ وفي القرارات المتخذة عبر رابط تأكيد المشروع المرسل عبر واتساب: القرار والتاريخ والوقت وعنوان IP ومعلومات المتصفح كدليل على الموافقة.</li>
        <li><strong>الإحصاءات:</strong> أعداد مجهولة للمشاهدات والنقرات على مشاريع الشركة.</li>
      </UL>

      <H2>4. أغراض المعالجة</H2>
      <UL>
        <li>نشر المشاريع السكنية على البوابة وتمكين الزوار من الاطلاع عليها؛</li>
        <li>التحقق من الشركات المطوّرة وإدارة حساباتها ومراجعة معلومات المشاريع ونشرها؛</li>
        <li>متابعة دقة معلومات المشاريع وحقوق الصور، وتسجيل التغييرات؛</li>
        <li>تقديم إحصاءات المشاريع للشركات، وفوترة الخدمات المدفوعة التي قد تُقدَّم مستقبلًا؛</li>
        <li>ضمان أمان البوابة، والرد على الطلبات، والوفاء بالالتزامات القانونية.</li>
      </UL>

      <H2>5. الأسس القانونية</H2>
      <p>تُعالَج بياناتك الشخصية استنادًا إلى الفقرة 2 من المادة 5 من القانون: إبرام العقد وتنفيذه بشأن حساب المطوّر ونشر المشروع (c)، والالتزامات القانونية (ç)، وإنشاء حق أو استعماله أو حمايته (e)، ومصالحنا المشروعة (f). أما ملفات تعريف الارتباط الخاصة بـ Google Analytics والنقل المرتبط بها إلى الخارج فتستند إلى موافقتك الصريحة.</p>

      <H2>6. نقل البيانات</H2>
      <UL>
        <li><strong>مزوّدو البنية التحتية:</strong> تعمل البوابة باستضافة Vercel Inc. وبخدمات قاعدة البيانات وتخزين الملفات والمصادقة من Supabase Inc. توجد خوادم هؤلاء المزوّدين في الخارج (الولايات المتحدة)، ويجري النقل وفقًا للمادة 9 من القانون.</li>
        <li><strong>البريد الإلكتروني:</strong> تُرسل رسائل التحقق من الحساب وإعادة تعيين كلمة المرور عبر خدمة إرسال بريد إلكتروني.</li>
        <li><strong>Google:</strong> تُنقل بيانات القياس إلى Google فقط إذا سمحت بـ Google Analytics.</li>
        <li><strong>الزوار:</strong> تُنشر علنًا على البوابة معلومات المشروع والصور ورقم التواصل للمبيعات التي وافق المطوّر على نشرها. لا يُنشر الرقم الضريبي ولا بيانات التواصل الشخصية للشخص المفوَّض ولا وثيقة الرخصة.</li>
        <li><strong>الجهات المختصة:</strong> إلى الجهات العامة والقضائية المختصة عند طلبها وفق التشريعات.</li>
      </UL>

      <H2>7. مدة الاحتفاظ</H2>
      <p>تُحفظ بيانات حساب المطوّر ما دام الحساب نشطًا، وبعد إغلاقه طوال المدد المحددة في التشريعات ذات الصلة (الضريبية والتجارية ومدد التقادم). وتُحفظ سجلات الموافقة وسجلّ التغييرات طوال مدة التقادم كدليل في النزاعات المحتملة. وعند انتهاء المدة تُحذف البيانات أو تُتلف أو تُجعل مجهولة الهوية.</p>

      <H2>8. حقوقك</H2>
      <p>بموجب المادة 11 من القانون يحق لك: معرفة ما إذا كانت بياناتك الشخصية تُعالَج، وطلب معلومات عنها إن كانت كذلك؛ ومعرفة غرض المعالجة ومدى استخدامها وفقه؛ ومعرفة الأطراف الثالثة داخل تركيا أو خارجها التي نُقلت إليها؛ وطلب تصحيحها إن كانت ناقصة أو غير صحيحة؛ وطلب حذفها أو إتلافها في إطار المادة 7 من القانون؛ وطلب إبلاغ الأطراف الثالثة التي نُقلت إليها بهذه الإجراءات؛ والاعتراض على نتيجة ضدك ناتجة حصرًا عن تحليل آلي؛ والمطالبة بالتعويض إذا تضررت من معالجة مخالفة للقانون.</p>
      <p>يمكنك إرسال طلباتك إلى <Mail />. يُرد على الطلبات مجانًا خلال 30 يومًا كحد أقصى.</p>
    </>
  ),
};
