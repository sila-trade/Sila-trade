import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MAIL, type MailKind } from "@core/mail";
import { TEMPLATES, workflowMail, type Rendered } from "../src/mail/templates";

// docs/build/EMAILS.html, the record of every e-mail Sila sends, is built here from the templates themselves and the
// message catalogue the walks are checked against (server/test/spec/messages.json): for each kind of workflow e-mail,
// one for each part on a file that gets it, and every account e-mail. It was written by hand once and went stale (audit
// run 2 t4-22: bilingual subjects the rule had ended, and no bank e-mail after the credit's application). The guard
// fails when the record is not what the templates make; EMAILS_WRITE=1 writes it again.

type Row = { en: string; ar: string; to: string[]; mail: string[] };
const here = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.resolve(here, "../../docs/build/EMAILS.html");
const rows = (JSON.parse(fs.readFileSync(path.join(here, "spec/messages.json"), "utf8")) as { rows: Row[] }).rows;

// the file's particulars the catalogue takes out, put back the same for every e-mail
const FILL: Record<string, [string, string]> = {
  file: ["SF-27-01001", "SF-27-01001"], goods: ["LED panel lights", "ألواح إضاءة LED"], name: ["Ningbo Everbright Lighting Co., Ltd.", "Ningbo Everbright Lighting Co., Ltd."],
  named: ["Al-Wafra Logistics", "الوفرة للخدمات اللوجستية"], ref: ["KW-2027-0042", "KW-2027-0042"], date: ["12 Jan 2027", "12 يناير 2027"], n: ["3", "3"],
  bill: ["bill of lading", "بوليصة الشحن"],
};
const filled = (s: string, l: 0 | 1) => s.replace(/\{(\w+)\}/g, (m, k: string) => FILL[k]?.[l] ?? m);
// who reads it, by their part on the file; a party working from its request link has no account
const READER: Record<string, [string, string]> = {
  importer: ["Al-Sanam Trading Co.", "شركة السنام التجارية"], broker: ["Al-Bayan Customs Brokerage", "البيان للتخليص الجمركي"], supplier: ["Ningbo Everbright Lighting Co., Ltd.", "Ningbo Everbright Lighting Co., Ltd."],
  customs: ["Kuwait General Administration of Customs", "الإدارة العامة للجمارك"], forwarder: ["Al-Wafra Logistics", "الوفرة للخدمات اللوجستية"],
  agent: ["Gulf Shipping Agencies", "وكالات الخليج الملاحية"], line: ["Pearl Gulf Line L.L.C.", "Pearl Gulf Line L.L.C."], "importer's bank": ["National Bank of Kuwait", "بنك الكويت الوطني"],
  "supplier's bank": ["Bank of China, Ningbo Branch", "Bank of China, Ningbo Branch"], bank: ["National Bank of Kuwait", "بنك الكويت الوطني"],
  agency: ["Public Authority for Food and Nutrition", "الهيئة العامة للغذاء والتغذية"], clearance: ["Al-Bayan Customs Brokerage", "البيان للتخليص الجمركي"],
  "forwarder's agent": ["Gulf Shipping Agencies", "وكالات الخليج الملاحية"], "supplier's agent": ["Gulf Shipping Agencies", "وكالات الخليج الملاحية"], asked: ["Al-Wafra Logistics", "الوفرة للخدمات اللوجستية"],
};
const BY_LINK = new Set(["supplier", "forwarder", "agent", "line", "supplier's bank", "forwarder's agent", "supplier's agent"]);
const reader = (part: string) => { const r = READER[part]; if (!r) throw new Error(`the record names no reader for the ${part}: add one to READER`); return { en: r[0], ar: r[1] }; };
const FILE = { id: "SF-27-01001", goods: { en: "LED panel lights", ar: "ألواح إضاءة LED" }, arrives: { en: "12 Jan 2027", ar: "12 يناير 2027" }, at: { en: "Shuwaikh Port", ar: "ميناء الشويخ" } };
const URL_ = "https://sila-trading.com/request/?t=example";

// the account e-mails, each with the particulars it takes
const org = { en: "Al-Sanam Trading Co.", ar: "شركة السنام التجارية" }, by = { en: "Maha Al-Otaibi", ar: "مها العتيبي" };
const ACCOUNT: { [K in keyof typeof TEMPLATES]: Parameters<(typeof TEMPLATES)[K]>[0] } = {
  verify: { url: URL_, name: by, company: org }, reset: { url: URL_ }, invite: { url: URL_, org, by }, claim: { url: URL_, org }, joinConfirm: { url: URL_, org },
  joinInvite: { url: URL_, org, by }, joinRefused: { org }, signCode: { code: "482913", org }, emailChange: { url: URL_, name: by },
  emailChanged: { to: "ma•••@alsanam.com.kw", url: URL_ }, registerExisting: { signIn: URL_ }, mfaChanged: { on: true }, passwordChanged: {},
};

type Shown = { group: string; title: string; mail: Rendered; lang: "en" | "ar" };
function record(): string {
  const shown: Shown[] = [];
  // a workflow e-mail: the first catalogue message that goes as that kind, for each part it goes to
  for (const kind of Object.keys(MAIL) as MailKind[]) {
    const parts = new Map<string, Row>();
    for (const r of rows) if (r.mail.includes(kind)) for (const p of r.to) if (!parts.has(p)) parts.set(p, r);
    for (const [p, r] of [...parts].sort(([a], [c]) => a.localeCompare(c))) {
      const lang = p === "supplier" || p.startsWith("supplier's") || p === "line" ? "en" : "ar";
      const link = BY_LINK.has(p);
      shown.push({ group: p, title: kind, lang, mail: workflowMail({ kind, subject: { en: filled(r.en, 0), ar: filled(r.ar, 1) }, url: URL_, to: reader(p), link, file: FILE }, lang) });
    }
  }
  for (const k of Object.keys(ACCOUNT) as (keyof typeof TEMPLATES)[])
    shown.push({ group: "Accounts", title: k, lang: "en", mail: (TEMPLATES[k] as (d: unknown, l: "en" | "ar") => Rendered)(ACCOUNT[k], "en") });
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const groups = [...new Set(shown.map((x) => x.group))];
  const body = groups.map((g) => `<h2>${esc(g === "Accounts" ? g : `To the ${g}`)}</h2>\n${shown.filter((x) => x.group === g).map((x) =>
    `<div class="m"><div class="h"><b>${esc(x.title)}</b> · ${x.lang} · ${esc(x.mail.subject)}</div><iframe title="${esc(x.mail.subject)}" srcdoc="${esc(x.mail.html)}"></iframe></div>`).join("\n")}`).join("\n");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sila e-mails</title>
<style>:root{color-scheme:light}body{margin:0;background:#eef3f9;font-family:Inter,system-ui,sans-serif;color:#0b1b33}main{max-width:720px;margin:0 auto;padding:24px 16px}h1{font-size:22px;font-weight:600;margin:0 0 4px}h2{font-size:17px;font-weight:600;margin:32px 0 10px}
.m{background:#fff;border:1px solid #dbe5f0;border-radius:14px;margin:0 0 18px;overflow:hidden}.h{padding:12px 16px;border-bottom:1px solid #dbe5f0;font-size:13px;color:#5b6b82}iframe{width:100%;height:560px;border:0}</style></head>
<body><main><h1>Sila e-mails</h1><p>Every kind of e-mail Sila sends, once for each part on a file that gets it, and every account e-mail: made by server/test/emails-record.test.ts from the templates and the message catalogue.</p>
${body}
</main></body></html>
`;
}

describe("the e-mail record", () => {
  it("is what the templates make (EMAILS_WRITE=1 writes it again)", () => {
    const made = record();
    if (process.env.EMAILS_WRITE === "1") fs.writeFileSync(OUT, made);
    expect(fs.readFileSync(OUT, "utf8") === made, "docs/build/EMAILS.html is not what the templates make: run EMAILS_WRITE=1 npx vitest run test/emails-record.test.ts").toBe(true);
  });
});
