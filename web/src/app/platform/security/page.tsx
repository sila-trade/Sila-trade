"use client";
import { BadgeCheck, Building2, Eye, FileScan, Gavel, KeyRound, Landmark, Lock, Radar, ScrollText, ShieldCheck, UserCheck } from "lucide-react";
import { Card, CtaBand, IconTile, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/**
 * Platform: the record no one can rewrite, said as what it is worth (the owner, 21 December: "strengthen it"): evidence of
 * every document, signature and act on a shipment that holds in an audit, a dispute or a claim; how it holds (fingerprints,
 * a hash-chained history, batches anchored to a public blockchain); and the controls around it in one concise grid
 * (docs/compliance/isms/soa.md: only what is in place). The record proves who sent what and when; it never says a document
 * is genuine (the owner: authenticity is not Sila's angle). Never a certificate Sila doesn't hold: the hosting's audits
 * are its providers' (Render, Neon), named as theirs. Files are kept ten years after they close (the FAQ).
 */
export default function Security() {
  const tx = useTx();
  const layers = [
    { icon: Lock, title: tx("Encrypted in transit and at rest", "مشفّرة أثناء النقل وفي التخزين", "Шифрование при передаче и хранении"), line: tx("TLS 1.2 or later; secrets sealed with AES-256.", "TLS 1.2 أو أحدث، والأسرار مختومة بتشفير AES-256.", "TLS 1.2 и выше; секреты защищены AES-256.") },
    { icon: KeyRound, title: tx("Secure sign-in", "دخول آمن", "Безопасный вход"), line: tx("Passkeys or a second factor; lockout and session time-outs.", "مفاتيح المرور أو عامل تحقق ثانٍ، مع القفل وانتهاء الجلسات.", "Passkeys или второй фактор; блокировка и тайм-ауты сеансов.") },
    { icon: FileScan, title: tx("Uploads screened", "فحص الملفات المرفوعة", "Проверка загрузок"), line: tx("Only PDFs and images; scripts and embedded content refused.", "ملفات PDF والصور فقط، ويُرفض المحتوى البرمجي والمضمّن.", "Только PDF и изображения; скрипты и вложения отклоняются.") },
    { icon: UserCheck, title: tx("Signed by the sender", "موقّع من المرسل", "Подписано отправителем"), line: tx("By the sending company's authorised signatory.", "من المفوّض بالتوقيع لدى الشركة المرسلة.", "Уполномоченным подписантом компании-отправителя.") },
    { icon: BadgeCheck, title: tx("Companies verified", "شركات موثّقة", "Компании проверены"), line: tx("Registration, licences and signatories checked.", "التحقق من السجل التجاري والتراخيص والمفوضين بالتوقيع.", "Регистрация, лицензии и подписанты проверены.") },
    { icon: Radar, title: tx("Suppliers screened", "موردون مفحوصون", "Поставщики проверены"), line: tx("Against sanctions lists every morning.", "مقابل قوائم العقوبات كل صباح.", "По санкционным спискам каждое утро.") },
    { icon: Eye, title: tx("Only what is sent", "لكل جهة ما يُرسل إليها", "Только то, что отправлено"), line: tx("Customs sees only files sent to its post.", "لا ترى الجمارك إلا الملفات المرسلة إلى مركزها.", "Таможня видит только досье, направленные на её пост.") },
    { icon: ScrollText, title: tx("Every action logged", "كل إجراء مسجّل", "Журнал всех действий"), line: tx("Who did what and when, every view included.", "من فعل ماذا ومتى، بما في ذلك كل مشاهدة.", "Кто, что и когда сделал, включая просмотры.") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Evidence no one can rewrite", "سجل لا يستطيع أحد إعادة كتابته", "Записи, которые никто не может переписать")}
        sub={tx("Every document, signature and act on a shipment is kept as tamper-evident evidence: who sent what, when, and what each party did. It holds in an audit, a dispute or a claim, and no one, Sila included, can alter or remove a record without it showing.",
          "يُحفظ كل مستند وتوقيع وإجراء في الشحنة دليلاً يكشف أي عبث: من أرسل ماذا، ومتى، وماذا فعل كل طرف. ويصمد في التدقيق والنزاع والمطالبة، ولا يستطيع أحد، ولا صلة نفسها، تعديل سجل أو حذفه دون أن يظهر ذلك.",
          "Каждый документ, подпись и действие по поставке хранятся как свидетельство, защищённое от подделки: кто что отправил, когда и что сделала каждая сторона. Оно выдерживает аудит, спор или претензию, и никто, включая Sila, не может изменить или удалить запись незаметно.")}
        points={[
          tx("Every version kept, nothing overwritten", "كل نسخة محفوظة، ولا شيء يُستبدل", "Каждая версия сохраняется, ничего не перезаписывается"),
          tx("Each document signed by the company that sent it", "كل مستند موقّع من الشركة التي أرسلته", "Каждый документ подписан отправившей его компанией"),
          tx("Kept for ten years after the file closes", "يُحفظ عشر سنوات بعد إغلاق الملف", "Хранится десять лет после закрытия досье"),
        ]}
        visual={<ScreenMini scene="history" priority />} />
      <Section tone="white" title={tx("Where it counts", "حيث يُحدث الفرق", "Где это важно")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card icon={Landmark} title={tx("Post-clearance audit", "التدقيق اللاحق للإفراج", "Проверка после выпуска")}>{tx("What was declared, on which documents, sent by whom and when.", "ما الذي صُرّح به، وبأي مستندات، ومن أرسلها ومتى.", "Что задекларировано, по каким документам, кем и когда отправлено.")}</Card>
          <Card icon={Gavel} title={tx("Disputes", "النزاعات", "Споры")}>{tx("What each party sent, accepted and corrected, in order, with its time.", "ما أرسله كل طرف وقبله وصحّحه، بالترتيب ومع الوقت.", "Что каждая сторона отправила, приняла и исправила, по порядку и со временем.")}</Card>
          <Card icon={Building2} title={tx("Trade finance", "تمويل التجارة", "Торговое финансирование")}>{tx("The documents as they were issued, and who held title at each step.", "المستندات كما صدرت، ومن حاز الملكية في كل خطوة.", "Документы в том виде, в каком выпущены, и кто держал право на груз на каждом шаге.")}</Card>
          <Card icon={ShieldCheck} title={tx("Insurance claims", "مطالبات التأمين", "Страховые претензии")}>{tx("The shipment's documents and events, as they happened.", "مستندات الشحنة وأحداثها كما وقعت.", "Документы и события поставки так, как они происходили.")}</Card>
        </div>
      </Section>
      <Section title={tx("How the record holds", "كيف يبقى السجل ثابتاً", "Как сохраняется запись")}>
        <Stepper items={[
          { title: tx("Fingerprinted when signed", "بصمة تُؤخذ عند التوقيع", "Цифровой отпечаток при подписании"), body: tx("Change one character and it no longer matches.", "إن تغيّر حرف واحد لم تعد تطابقه.", "Измените один символ, и отпечаток перестанет совпадать.") },
          { title: tx("Chained, step by step", "متسلسل خطوة بخطوة", "Цепочка шаг за шагом"), body: tx("Each step carries the fingerprint of the one before, so none can be removed unseen.", "تحمل كل خطوة بصمة ما قبلها، فلا تُحذف خطوة دون أن يظهر ذلك.", "Каждый шаг содержит отпечаток предыдущего, поэтому ни один нельзя удалить незаметно.") },
          { title: tx("Anchored to a public blockchain", "مثبّت على سلسلة كتل عامة", "Закрепление в публичном блокчейне"), body: tx("Only fingerprints go on the chain, never trade data.", "لا يُكتب على السلسلة إلا البصمات، لا بيانات التجارة.", "В блокчейн попадают только отпечатки, никогда не торговые данные.") },
          { title: tx("Looked up by customs", "تبحث عنه الجمارك", "Поиск таможней"), body: tx("Customs finds a document by its number, with who sent it and when.", "تجد الجمارك المستند برقمه، مع من أرسله ومتى.", "Таможня находит документ по номеру, с отправителем и временем.") },
        ]} />
      </Section>
      {/* the controls around the record, in one concise grid (the owner, 21 December: "comprehensive but concise") */}
      <Section tone="white" title={tx("Protection at every layer", "حماية في كل طبقة", "Защита на каждом уровне")}>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[rgb(11_29_59/0.08)] bg-[rgb(11_29_59/0.08)] shadow-card lg:grid-cols-4">
          {layers.map((x) => (
            <div key={x.title} className="bg-white p-4 sm:p-6">
              <IconTile icon={x.icon} size="sm" />
              <h3 className="mt-3 text-[15px] font-semibold leading-snug text-fg sm:mt-4 sm:text-title">{x.title}</h3>
              <p className="mt-1 text-[13.5px] leading-snug text-muted sm:text-small">{x.line}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="sheet rounded-2xl p-5 sm:p-6">
            <h3 className="text-title font-semibold text-fg">{tx("Independently audited hosting", "استضافة خاضعة لتدقيق مستقل", "Хостинг с независимым аудитом")}</h3>
            <p className="mt-1.5 text-small text-muted">{tx("Sila runs on hosting independently audited to SOC 2 Type II and ISO/IEC 27001.", "تعمل صلة على استضافة خاضعة لتدقيق مستقل وفق SOC 2 Type II وISO/IEC 27001.", "Sila работает на хостинге, прошедшем независимый аудит по SOC 2 Type II и ISO/IEC 27001.")}</p>
          </div>
          <div className="sheet rounded-2xl p-5 sm:p-6">
            <h3 className="text-title font-semibold text-fg">{tx("Recognised in law", "معترف بها قانوناً", "Признано законом")}</h3>
            <p className="mt-1.5 text-small text-muted">{tx("Electronic documents and signatures are recognised under Kuwait's Law No. 20 of 2014 on electronic transactions.", "تعترف الكويت بالمستندات والتوقيعات الإلكترونية بموجب القانون رقم 20 لسنة 2014 في شأن المعاملات الإلكترونية.", "Электронные документы и подписи признаются Законом Кувейта № 20 от 2014 года об электронных сделках.")}</p>
          </div>
        </div>
      </Section>
      <CtaBand title={tx("Questions from your security team?", "أسئلة من فريق الأمان لديكم؟", "Вопросы от вашей службы безопасности?")} sub={tx("We walk them through encryption, signing, access and hosting.", "نشرح لهم التشفير والتوقيع والصلاحيات والاستضافة.", "Мы подробно расскажем о шифровании, подписании, доступе и хостинге.")}
        primary={{ href: "/contact/#security", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }} />
    </SitePage>
  );
}
