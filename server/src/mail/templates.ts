import type { Bi } from "../../../web/src/lib/i18n";

// Every e-mail Sila sends, in Arabic and English together (the reader's language first when known). Plain and short:
// what happened, the one link, and who it is for. E-mails carry links, never documents.

export type Rendered = { subject: string; text: string; html: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(lang: "en" | "ar", subject: Bi, lines: Bi[], link: { url: string; label: Bi } | null, foot: Bi): Rendered {
  const order: ("en" | "ar")[] = lang === "ar" ? ["ar", "en"] : ["en", "ar"];
  const text = order.map((l) => [subject[l], "", ...lines.map((x) => x[l]), ...(link ? ["", `${link.label[l]}: ${link.url}`] : []), "", foot[l]].join("\n")).join("\n\n— — —\n\n");
  const block = (l: "en" | "ar") => `<div dir="${l === "ar" ? "rtl" : "ltr"}" style="font-family:${l === "ar" ? "'IBM Plex Sans Arabic'," : ""}Inter,Arial,sans-serif;font-size:15px;line-height:1.55;color:#0b1b33;margin:0 0 28px">
<p style="font-size:17px;font-weight:600;margin:0 0 12px">${esc(subject[l])}</p>
${lines.map((x) => `<p style="margin:0 0 10px">${esc(x[l])}</p>`).join("\n")}
${link ? `<p style="margin:18px 0"><a href="${esc(link.url)}" style="display:inline-block;background:#0f5fd7;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600">${esc(link.label[l])}</a></p>` : ""}
<p style="margin:16px 0 0;color:#5b6b82;font-size:13px">${esc(foot[l])}</p></div>`;
  const html = `<!doctype html><html><body style="background:#f4f8fc;padding:24px"><div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #dbe5f0;border-radius:14px;padding:28px">
<p style="font-family:Inter,Arial,sans-serif;font-weight:600;font-size:18px;color:#0b1b33;margin:0 0 20px">Sila · صلة</p>
${order.map(block).join('<hr style="border:none;border-top:1px solid #dbe5f0;margin:0 0 24px">')}
</div></body></html>`;
  return { subject: lang === "ar" ? `${subject.ar} · ${subject.en}` : `${subject.en} · ${subject.ar}`, text, html };
}

const b = (en: string, ar: string): Bi => ({ en, ar });
const NOT_YOU = b("If you didn't ask for this, you can ignore this e-mail.", "إن لم تطلب ذلك فتجاهل هذه الرسالة.");

export const TEMPLATES = {
  verify: (d: { url: string; name: string }, lang: "en" | "ar") => render(lang, b("Confirm your e-mail address", "أكّد بريدك الإلكتروني"),
    [b(`Hello ${d.name}, confirm this address to finish setting up your Sila account. The link works for 24 hours.`, `مرحباً ${d.name}، أكّد هذا العنوان لإكمال إعداد حسابك في صلة. الرابط صالح لمدة 24 ساعة.`)],
    { url: d.url, label: b("Confirm e-mail", "أكّد البريد") }, NOT_YOU),
  reset: (d: { url: string }, lang: "en" | "ar") => render(lang, b("Set a new password", "عيّن كلمة مرور جديدة"),
    [b("Someone asked to reset the password for this Sila account. The link works for one hour, once.", "طُلب إعادة تعيين كلمة المرور لهذا الحساب في صلة. الرابط صالح لساعة واحدة ولمرة واحدة.")],
    { url: d.url, label: b("Set a new password", "عيّن كلمة المرور") }, NOT_YOU),
  invite: (d: { url: string; org: Bi; by: Bi }, lang: "en" | "ar") => render(lang, b(`${d.by.en} added you to ${d.org.en} on Sila`, `أضافك ${d.by.ar} إلى ${d.org.ar} في صلة`),
    [b("Set your password to start. The link works for 7 days.", "عيّن كلمة المرور للبدء. الرابط صالح لمدة 7 أيام.")],
    { url: d.url, label: b("Accept and set a password", "اقبل وعيّن كلمة المرور") }, NOT_YOU),
  passwordChanged: (_d: Record<string, never>, lang: "en" | "ar") => render(lang, b("Your password was changed", "تغيّرت كلمة المرور"),
    [b("The password for your Sila account was just changed, and every other session was signed out.", "تغيّرت كلمة مرور حسابك في صلة للتو، وأُنهيت كل الجلسات الأخرى.")], null,
    b("If this wasn't you, reset your password now and contact Sila.", "إن لم تكن أنت فأعد تعيين كلمة المرور الآن وتواصل مع صلة.")),
  mfaChanged: (d: { on: boolean }, lang: "en" | "ar") => render(lang, d.on ? b("Two-step sign-in is on", "تم تفعيل الدخول بخطوتين") : b("Two-step sign-in is off", "تم إيقاف الدخول بخطوتين"),
    [d.on ? b("Signing in now also asks for a code from your authenticator app.", "يطلب الدخول الآن أيضاً رمزاً من تطبيق المصادقة.") : b("Signing in no longer asks for a code.", "لم يعد الدخول يطلب رمزاً.")], null,
    b("If this wasn't you, reset your password now and contact Sila.", "إن لم تكن أنت فأعد تعيين كلمة المرور الآن وتواصل مع صلة.")),
  /** an e-mail the rules wrote: a request link, a client's invitation */
  file: (d: { subject: Bi; url: string; org: Bi }, lang: "en" | "ar") => render(lang, d.subject,
    [b(`This link is for ${d.org.en}. Open it to see what is asked and to send the documents into the file.`, `هذا الرابط لـ${d.org.ar}. افتحه لترى المطلوب ولترسل المستندات إلى الملف.`)],
    { url: d.url, label: b("Open in Sila", "افتح في صلة") },
    b("Sila carries documents inside the platform only: this e-mail holds the link, never a document.", "تنقل صلة المستندات داخل المنصة فقط: هذه الرسالة تحمل الرابط ولا تحمل أي مستند.")),
};
export type Template = keyof typeof TEMPLATES;
