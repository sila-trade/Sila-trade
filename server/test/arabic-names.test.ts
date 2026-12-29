import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { TEMPLATES } from "../src/mail/templates";
import { personName } from "../src/auth/accounts";

// A company or a person that gave its name in Arabic is called by it in every Arabic half: the account e-mails' greeting
// (audit A to Z t1-07, t8-16: "مرحباً Abdulaziz Al-Mutawa" though "عبدالعزيز المطوع" was given) and the notice that a
// company registered (t1-27: "اكتمل تسجيل T1 Al-Jahra Household Supplies Co. W.L.L. في صلة", the name the broker typed
// when it invited the company, not the one it registered with).

const URL = "https://sila-trading.com/verify-email/?token=abc";
const name = { en: "Abdulaziz Al-Mutawa", ar: "عبدالعزيز المطوع" };
const halves = (text: string) => { const [first, second] = text.split("— — —"); return { first, second }; };

describe("the account e-mails greet by the name in each language", () => {
  for (const t of ["verify", "emailChange"] as const) for (const lang of ["en", "ar"] as const) {
    it(`${t}, read in ${lang === "en" ? "English" : "Arabic"} first`, () => {
      const { first, second } = halves(TEMPLATES[t]({ url: URL, name }, lang).text);
      const [en, ar] = lang === "en" ? [first, second] : [second, first];
      expect(ar).toContain("مرحباً عبدالعزيز المطوع،");
      expect(ar).not.toContain("Abdulaziz");
      expect(en).toContain("Hello Abdulaziz Al-Mutawa,");
    });
  }
  it("a name kept as one (a mail queued before) reads the same in both", () => {
    expect(TEMPLATES.verify({ url: URL, name: "Reem" }, "ar").text).toContain("مرحباً \u2068Reem\u2069،");
  });
  it("the resend and the change of address take the name from the person's seat", async () => {
    const asked: unknown[][] = [];
    const q = (rows: unknown[]) => ({ query: async (_: string, p?: unknown[]) => { asked.push(p ?? []); return { rows, rowCount: rows.length }; } }) as never;
    expect(await personName(q([{ name }]), "u-1", "Abdulaziz")).toEqual(name);
    expect(asked[0]).toEqual(["u-1"]);
    // (no Arabic given: the English one in both; no seat: the account's own name)
    expect(await personName(q([{ name: { en: "Chen Wei", ar: "" } }]), "u-2", "Chen")).toEqual({ en: "Chen Wei", ar: "Chen Wei" });
    expect(await personName(q([]), "u-3", "Chen Wei")).toEqual({ en: "Chen Wei", ar: "Chen Wei" });
  });
});

describe("the notice that a company registered", () => {
  it("names it as it registered, in Arabic on the Arabic side", () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const client = COMMANDS.inviteClient(st, { org: "bahar", person: "p-ali" }, "T1 Al-Jahra Household Supplies", "ops@jahra.example")!;
    COMMANDS.registerCompany(st, null, { kind: "trading", name: "T1 Al-Jahra Household Supplies Co. W.L.L.", nameAr: "شركة تي1 الجهراء للأدوات المنزلية ذ.م.م", cr: "CR 551201", city: "Kuwait",
      email: "ops@jahra.example", licence: "IL-2026-55120", customsCode: "551201", person: { name: "Noura Al-Jahra", role: "Director", email: "noura@jahra.example" } }, client);
    const told = st.notices.find((n) => n.org === "bahar" && n.title.en.includes("registered on Sila"))!;
    expect(told.title).toEqual({ en: "T1 Al-Jahra Household Supplies Co. W.L.L. registered on Sila", ar: "اكتمل تسجيل شركة تي1 الجهراء للأدوات المنزلية ذ.م.م في صلة" });
    const mail = st.mails.find((m) => m.to === "bahar" && m.subject.en.includes("registered on Sila"))!;
    expect(mail.subject.ar).toContain("شركة تي1 الجهراء للأدوات المنزلية ذ.م.م");
  });
});
