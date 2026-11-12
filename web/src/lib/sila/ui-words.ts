import type { Bi } from "../i18n";

// The few words every page uses the same way, whatever it shows (a page model's form, a dialog): said once here so a
// screen writes none of its own (the owner's consolidation plan, step 2: a screen holds no text but its fields' labels).

const b = (en: string, ar: string): Bi => ({ en, ar });

export const UI = {
  cancel: b("Cancel", "إلغاء"),
  view: b("View", "عرض"),
  open: b("Open", "فتح"),
  openIt: b("Open it", "افتحوه"),
  choose: b("Choose", "اختاروا"),
  update: b("Update", "حدّثوا"),
  withdraw: b("Withdraw", "اسحبوا الطلب"),
  declineIt: b("Decline it", "اعتذروا عنه"),
  yourName: b("Your name", "اسمكم"),
  company: b("Company", "الشركة"),
  email: b("E-mail", "البريد"),
  itsEmail: b("Its e-mail", "بريدها الإلكتروني"),
  signIn: b("Sign in", "تسجيل الدخول"),
} as const;
