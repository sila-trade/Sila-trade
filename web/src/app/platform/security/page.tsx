"use client";
import { BadgeCheck, Eye, FileScan, KeyRound, Lock, Radar, ScrollText, Server, UserCheck } from "lucide-react";
import { Callout, Card, CtaBand, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/**
 * Platform: security and trust. The record no one can rewrite (fingerprints, a hash-chained history, batches anchored to
 * a public blockchain), and the controls around it (docs/compliance/isms/soa.md: only what is in place). Never a
 * certificate Sila doesn't hold: the hosting's audits are its providers' (Render, Neon), named as theirs.
 */
export default function Security() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("An unchanged record of every document", "سجل ثابت لكل مستند", "Неизменная запись каждого документа")}
        sub={tx("Every document and step on a shipment is kept unchanged for as long as the file is kept, ten years after it closes, so customs and the parties on the file can check that a document is genuine and unchanged. No one, Sila included, can alter or remove a record without it showing.",
          "يُحفظ كل مستند وكل خطوة في الشحنة دون تغيير طوال مدة حفظ الملف، عشر سنوات بعد إغلاقه، فتستطيع الجمارك والأطراف في الملف التحقق من أن المستند أصلي ولم يتغير. ولا يستطيع أحد، ولا صلة نفسها، تعديل سجل أو حذفه دون أن يظهر ذلك.", "Каждый документ и каждый шаг поставки хранятся неизменными весь срок хранения досье, десять лет после его закрытия, поэтому таможня и участники поставки могут проверить, что документ подлинный и не изменён. Никто, включая саму Sila, не может изменить или удалить запись незаметно.")}
        visual={<ScreenMini scene="history" />} />
      <Section tone="white" title={tx("How the record holds", "كيف يبقى السجل ثابتاً", "Как сохраняется запись")}>
        <Stepper items={[
          { title: tx("Fingerprinted when signed", "بصمة تُؤخذ عند التوقيع", "Цифровой отпечаток при подписании"), body: tx("Change one character and it no longer matches.", "إن تغيّر حرف واحد لم تعد تطابقه.", "Измените один символ — и отпечаток перестанет совпадать.") },
          { title: tx("Chained, step by step", "متسلسل خطوة بخطوة", "Цепочка шаг за шагом"), body: tx("Each step carries the fingerprint of the one before, so none can be removed unseen.", "تحمل كل خطوة بصمة ما قبلها، فلا تُحذف خطوة دون أن يظهر ذلك.", "Каждый шаг содержит отпечаток предыдущего, поэтому ни один нельзя удалить незаметно.") },
          // (Production keeps the chain in Sila's database; anchoring to a public network comes later, audit 228 KAR-07; what
          // the network shows is one fingerprint per batch and nothing else, ADR 0009, audit 228 KCH-05)
          { title: tx("Kept in Sila's chain of fingerprints", "محفوظ في سلسلة بصمات صلة", "Хранится в цепочке отпечатков Sila"), body: tx("The chain is held in Sila's database. Once it is anchored to a public blockchain, the network shows one fingerprint for each batch of records and nothing else: no company, document, document type, delivery or key.", "تُحفظ السلسلة في قاعدة بيانات صلة. وحين تُثبَّت على سلسلة كتل عامة، لا تُظهر الشبكة إلا بصمة واحدة لكل دفعة من السجلات: لا شركة ولا مستند ولا نوع مستند ولا تسليم ولا مفتاح.", "Цепочка хранится в базе данных Sila. Когда она будет закреплена в публичном блокчейне, сеть покажет один отпечаток на каждый пакет записей и ничего больше: ни компании, ни документа, ни типа документа, ни доставки, ни ключа.") },
          { title: tx("Looked up by customs", "تبحث عنه الجمارك", "Поиск таможней"), body: tx("Customs finds a document by its number, signed by its sender and unchanged since it was uploaded.", "تجد الجمارك المستند برقمه، موقّعاً من مرسله ولم يتغير منذ رفعه.", "Таможня находит документ по номеру, подписанный отправителем и не изменённый с момента загрузки.") },
        ]} />
      </Section>
      <Section title={tx("Protection at every layer", "حماية في كل طبقة", "Защита на каждом уровне")}>
        <div className="mb-4">
          <Callout title={tx("Where the data is held", "أين تُحفظ البيانات", "Где хранятся данные")}>
            {tx("Sila's data is held today in the European Union (Frankfurt), with providers whose infrastructure is independently audited. Hosting in the country of a government or bank that requires it comes before it works in Sila.",
              "تُحفظ بيانات صلة اليوم في الاتحاد الأوروبي (فرانكفورت)، لدى مزوّدين تخضع بنيتهم التحتية لتدقيق مستقل. وتُستضاف في بلد الجهة الحكومية أو البنك الذي يشترط ذلك قبل أن يعمل في صلة.",
              "Сегодня данные Sila хранятся в Европейском союзе (Франкфурт), у провайдеров, чья инфраструктура проходит независимый аудит. Размещение в стране госоргана или банка, который этого требует, обеспечивается до начала его работы в Sila.")}
          </Callout>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Lock} title={tx("Encrypted in transit and at rest", "مشفّرة أثناء النقل وفي التخزين", "Шифрование при передаче и хранении")}>{tx("TLS 1.2 or later on every connection, data encrypted where it is stored, and secrets sealed with AES-256.", "TLS 1.2 أو أحدث في كل اتصال، والبيانات مشفّرة حيث تُخزَّن، والأسرار مختومة بتشفير AES-256.", "TLS 1.2 или выше на каждом соединении, шифрование данных в местах хранения и защита секретов по AES-256.")}</Card>
          <Card icon={KeyRound} title={tx("Secure sign-in", "دخول آمن", "Безопасный вход")}>{tx("Passkeys or a second factor, password policy, lockout after repeated failures, and sessions that time out.", "مفاتيح المرور أو عامل تحقق ثانٍ، وسياسة كلمات مرور، وقفل بعد المحاولات الفاشلة، وجلسات تنتهي تلقائياً.", "Ключи доступа (passkeys) или второй фактор, политика паролей, блокировка после повторных неудачных попыток и ограничение времени сеанса.")}</Card>
          <Card icon={FileScan} title={tx("Uploads screened", "فحص الملفات المرفوعة", "Проверка загружаемых файлов")}>{tx("Only PDFs and images; files that carry scripts or embedded content are refused.", "ملفات PDF والصور فقط، ويُرفض أي ملف يحمل نصوصاً برمجية أو محتوى مضمّناً.", "Принимаются только PDF и изображения; файлы со скриптами или встроенным содержимым отклоняются.")}</Card>
          <Card icon={UserCheck} title={tx("Signed by the sender", "موقّع من المرسل", "Подписано отправителем")}>{tx("Each document is signed by the sending company's authorised signatory.", "يوقّع كل مستند المفوضُ بالتوقيع لدى الشركة المرسلة.", "Каждый документ подписывает уполномоченный подписант компании-отправителя.")}</Card>
          <Card icon={BadgeCheck} title={tx("Companies verified", "شركات موثّقة", "Компании верифицированы")}>{tx("Registration, licences and signatories checked before a company shows as verified.", "يُتحقق من السجل التجاري والتراخيص والمفوضين بالتوقيع قبل أن تظهر الشركة موثّقة.", "Регистрация, лицензии и подписанты проверяются до того, как компания отмечается как верифицированная.")}</Card>
          <Card icon={Radar} title={tx("Suppliers screened", "موردون مفحوصون", "Поставщики проходят проверку")}>{tx("Against sanctions lists every morning.", "يُفحصون مقابل قوائم العقوبات كل صباح.", "По санкционным спискам каждое утро.")}</Card>
          <Card icon={Eye} title={tx("Only what is sent", "لكل جهة ما يُرسل إليها فقط", "Только то, что отправлено")}>{tx("Each company sees its own shipments; customs sees only files sent to its post.", "ترى كل شركة شحناتها، ولا ترى الجمارك إلا الملفات المرسلة إلى مركزها الجمركي.", "Каждая компания видит свои поставки; таможня видит только файлы, направленные на её пост.")}</Card>
          <Card icon={ScrollText} title={tx("Every action logged", "كل إجراء مسجّل", "Журнал всех действий")}>{tx("Who did what and when, including every time a file is opened.", "من قام بكل إجراء ومتى، بما في ذلك كل مرة يُفتح فيها الملف.", "Кто, что и когда сделал, включая каждое открытие файла.")}</Card>
          <Card icon={Server} title={tx("Data residency", "إقامة البيانات", "Место хранения данных")}>{tx("Where an organisation's data must be held in a particular country, Sila agrees it with the organisation in writing.", "حيث يجب أن تُحفظ بيانات جهة ما في بلد بعينه، تتفق صلة على ذلك مع الجهة كتابةً.", "Если данные организации должны храниться в определённой стране, Sila согласует это с ней письменно.")}</Card>
        </div>
        <div className="mt-4">
          <Callout title={tx("Recognised in law", "معترف بها قانوناً", "Признано законом")}>
            {tx("Electronic documents and signatures are recognised under Kuwait's Law No. 20 of 2014 on electronic transactions.",
              "تعترف الكويت بالمستندات والتوقيعات الإلكترونية بموجب القانون رقم 20 لسنة 2014 في شأن المعاملات الإلكترونية.", "Электронные документы и подписи признаются Законом Кувейта № 20 от 2014 года об электронных сделках.")}
          </Callout>
        </div>
      </Section>
      <CtaBand title={tx("Questions from your security team?", "أسئلة من فريق الأمان لديكم؟", "Вопросы от вашей службы безопасности?")} sub={tx("We walk them through encryption, signing, access and hosting.", "نشرح لهم التشفير والتوقيع والصلاحيات والاستضافة.", "Мы подробно расскажем о шифровании, подписании, доступе и хостинге.")}
        primary={{ href: "/contact/#security", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }} />
    </SitePage>
  );
}
