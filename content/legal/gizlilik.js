import Link from 'next/link';
import { H2, UL } from '../../components/LegalPage';

// Переводы «Gizlilik Politikası». Юридическую силу имеет турецкая версия.
const A = ({ href, children }) => <Link href={href} className="text-emerald-700 underline">{children}</Link>;
const Mail = () => <a href="mailto:info@lansmanbul.com" className="text-emerald-700 underline">info@lansmanbul.com</a>;

export const en = {
  title: 'Privacy Policy',
  description: 'lansmanbul.com privacy policy',
  Body: () => (
    <>
      <p>LANSMANBUL is an information platform that stands on the buyer’s side. In short, this is our approach to privacy:</p>
      <H2>For visitors</H2>
      <UL>
        <li>You don’t need an account, and you don’t need to give your name, phone or e-mail to browse projects. Your e-mail is collected only if you fill in the “Notify me when the price is announced” form yourself, and is used only for that notification.</li>
        <li>When you write on WhatsApp, your message goes directly to the company; LANSMANBUL does not see this correspondence.</li>
        <li>We do not use advertising, retargeting or cookies that follow you on other websites.</li>
        <li>Visit statistics (Google Analytics) run only if you allow them; you can withdraw consent at any time via the “Cookie preferences” link at the bottom of the page.</li>
        <li>We count how much interest projects get only as numbers, without identifying you.</li>
      </UL>
      <H2>For developer companies</H2>
      <UL>
        <li>The tax number and the authorised person’s personal contact details given at registration are not published on the site.</li>
        <li>The building permit document you upload is seen only by our team for verification.</li>
        <li>Changes to published projects are logged to keep the information accurate.</li>
      </UL>
      <H2>Details</H2>
      <p>Which data is processed, for what purpose and on what legal ground, to whom it is transferred and your rights are explained in the <A href="/kisisel-verilerin-korunmasi">Personal Data Protection Notice</A>; cookies and browser storage are explained in the <A href="/cerez-politikasi">Cookie Policy</A>. Questions: <Mail />.</p>
    </>
  ),
};

export const ru = {
  title: 'Политика конфиденциальности',
  description: 'Политика конфиденциальности lansmanbul.com',
  Body: () => (
    <>
      <p>LANSMANBUL — информационная платформа на стороне покупателя. Коротко о нашем подходе к конфиденциальности:</p>
      <H2>Для посетителей</H2>
      <UL>
        <li>Чтобы смотреть проекты, не нужно регистрироваться и оставлять имя, телефон или e-mail. E-mail мы получаем, только если вы сами заполните форму «Сообщить, когда появится цена», и используем только для этого уведомления.</li>
        <li>Когда вы пишете в WhatsApp, сообщение уходит прямо в компанию; LANSMANBUL эту переписку не видит.</li>
        <li>Мы не используем рекламу, ретаргетинг и cookie, которые следят за вами на других сайтах.</li>
        <li>Статистика посещений (Google Analytics) работает только с вашего разрешения; отозвать его можно в любой момент по ссылке «Настройки cookie» внизу страницы.</li>
        <li>Интерес к проектам мы считаем только в цифрах, не определяя, кто вы.</li>
      </UL>
      <H2>Для застройщиков</H2>
      <UL>
        <li>Налоговый номер и личные контакты уполномоченного лица, указанные при регистрации, на сайте не публикуются.</li>
        <li>Загруженное разрешение на строительство видит только наша команда — для проверки.</li>
        <li>Изменения в опубликованных проектах записываются, чтобы информация оставалась достоверной.</li>
      </UL>
      <H2>Подробнее</H2>
      <p>Какие данные, с какой целью и на каком основании обрабатываются, кому передаются и какие у вас права — в <A href="/kisisel-verilerin-korunmasi">Уведомлении о защите персональных данных</A>; о cookie и хранении в браузере — в <A href="/cerez-politikasi">Политике cookie</A>. Вопросы: <Mail />.</p>
    </>
  ),
};

export const ar = {
  title: 'سياسة الخصوصية',
  description: 'سياسة الخصوصية لموقع lansmanbul.com',
  Body: () => (
    <>
      <p>LANSMANBUL منصة معلومات تقف إلى جانب المشتري. باختصار، هذا نهجنا في الخصوصية:</p>
      <H2>للزوار</H2>
      <UL>
        <li>لا تحتاج إلى حساب، ولا إلى تقديم اسمك أو هاتفك أو بريدك الإلكتروني لتصفّح المشاريع. لا نحصل على بريدك إلا إذا ملأت بنفسك نموذج «أبلغني عند إعلان السعر»، ونستخدمه لهذا الإشعار فقط.</li>
        <li>عندما تراسل عبر واتساب تذهب رسالتك مباشرةً إلى الشركة؛ ولا ترى LANSMANBUL هذه المراسلات.</li>
        <li>لا نستخدم الإعلانات أو إعادة الاستهداف أو ملفات تعريف الارتباط التي تتعقبك على مواقع أخرى.</li>
        <li>تعمل إحصاءات الزيارات (Google Analytics) فقط إذا سمحت بها؛ ويمكنك سحب موافقتك في أي وقت عبر رابط «تفضيلات ملفات تعريف الارتباط» أسفل الصفحة.</li>
        <li>نحسب مدى الاهتمام بالمشاريع كأرقام فقط، دون التعرّف على هويتك.</li>
      </UL>
      <H2>للشركات المطوّرة</H2>
      <UL>
        <li>لا يُنشر على الموقع الرقم الضريبي ولا بيانات التواصل الشخصية للشخص المفوَّض التي تقدّمها عند التسجيل.</li>
        <li>لا يرى رخصة البناء التي ترفعها إلا فريقنا لأغراض التحقق.</li>
        <li>تُسجَّل التغييرات على المشاريع المنشورة للحفاظ على دقة المعلومات.</li>
      </UL>
      <H2>التفاصيل</H2>
      <p>البيانات التي تُعالَج، وأغراضها وأسسها القانونية، والجهات التي تُنقل إليها، وحقوقك — موضّحة في <A href="/kisisel-verilerin-korunmasi">إشعار حماية البيانات الشخصية</A>؛ أما ملفات تعريف الارتباط والتخزين في المتصفح ففي <A href="/cerez-politikasi">سياسة ملفات تعريف الارتباط</A>. للاستفسارات: <Mail />.</p>
    </>
  ),
};
