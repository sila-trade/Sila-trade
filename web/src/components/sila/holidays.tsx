"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useSay } from "@/components/sila/bits";
import { DateField } from "@/components/date-field";
import { Badge, btn, Btn, Card, CardHeader, cx, field, label, Modal } from "@/components/ui";
import { fmtDate, kwDay } from "@/lib/format";
import { clock } from "@/lib/sila/env";
import { calendarDays, type Holiday } from "@/lib/sila/home";
import { useMe } from "@/lib/sila/me";
import { canEditRules } from "@/lib/sila/policy";
import { removeHoliday, setHoliday } from "@/lib/sila/store";
import { TEXT_MAX } from "@/lib/sila/types";
import { AD_RULES_UI } from "@/lib/sila/admin-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { holidaySourceWords } from "@/lib/sila/watch-words";

// Sila's calendar on the rules page (audit 228 KTF-03, the owner): the days Kuwait's banks and government close beyond
// the weekend, each with who announced it and when Sila read it. Sila's admin adds a day from its announcement, confirms
// one the banks expect (or moves it to the day announced) and takes one off, without a release; every due date and a
// credit's banking days count by it at once.

type Form = { day: string; en: string; ar: string; byEn: string; byAr: string; at: string; url: string; banks: boolean; tentative: boolean; was?: string };
const blank = (): Form => ({ day: "", en: "", ar: "", byEn: "", byAr: "", at: kwDay(clock()), url: "", banks: false, tentative: false });
const formOf = (h: Holiday): Form => ({ day: h.day, en: h.name.en, ar: h.name.ar, byEn: h.by.en, byAr: h.by.ar, at: h.at, url: h.url ?? "", banks: !!h.banks, tentative: !!h.tentative, was: h.day });

export function Holidays() {
  const me = useMe();
  const { L, lang } = useT();
  const say = useSay();
  const [f, setF] = useState<Form | null>(null);
  const [earlier, setEarlier] = useState(false);
  if (!me) return null;
  const edit = canEditRules(me.st, me.actor);
  const today = kwDay(clock());
  const days = calendarDays().filter((h) => !h.off);
  const shown = earlier ? days : days.filter((h) => h.day >= today);
  const save = async () => {
    if (!f) return;
    // (the form stays as typed on a refusal: audit CR10-004)
    if (!(await setHoliday(me.actor, { day: f.day, name: { en: f.en, ar: f.ar }, by: { en: f.byEn, ar: f.byAr }, at: f.at, url: f.url, banks: f.banks, tentative: f.tentative, ...(f.was ? { was: f.was } : {}) }))) return;
    setF(null);
  };
  const text = (id: string, lab: string, k: "en" | "ar" | "byEn" | "byAr" | "url", max: number, ltr = false) => f && (
    <div className={k === "url" ? "sm:col-span-2" : undefined}><label className={label} htmlFor={id}>{lab}</label>
      <input id={id} maxLength={max} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={cx(field, ltr && "ltr")} /></div>
  );
  return (
    <Card>
      <CardHeader title={say(AD_RULES_UI.holidays)} count={shown.length} sub={say(AD_RULES_UI.holidaysSub)}
        action={edit && <button onClick={() => setF(blank())} className={btn.secondary}><Plus className="size-4" />{say(AD_RULES_UI.addADay)}</button>} />
      <ul className="divide-y divide-line">
        {shown.map((h) => (
          <li key={h.day} className="flex flex-wrap items-start gap-x-5 gap-y-2 px-5 py-3">
            <span className="w-32 text-[13px] font-semibold tabular-nums">{fmtDate(h.day, lang)}</span>
            <div className="min-w-0 flex-1 basis-64">
              <div className="text-[13.5px]">{L(h.name)}{h.banks && <span className="text-muted"> · {say(AD_RULES_UI.banksOnly)}</span>}</div>
              <div className="mt-0.5 text-[12px] text-faint">{L(holidaySourceWords(h.by, h.at))}</div>
            </div>
            {h.tentative && <Badge tone="warn">{say(AD_RULES_UI.awaitingAnnouncement)}</Badge>}
            {edit && <span className="flex gap-2">
              <button onClick={() => setF(formOf(h))} className={btn.ghost}>{say(AD_RULES_UI.confirmOrMove)}</button>
              <button onClick={() => removeHoliday(me.actor, h.day)} className={btn.ghost}>{say(AD_RULES_UI.removeDay)}</button>
            </span>}
          </li>
        ))}
      </ul>
      {!earlier && shown.length < days.length && <div className="px-5 py-3"><button onClick={() => setEarlier(true)} className={btn.ghost}>{say(AD_RULES_UI.earlierDays)}</button></div>}
      <Modal open={!!f} onClose={() => setF(null)} title={say(f?.was ? AD_RULES_UI.confirmOrMove : AD_RULES_UI.addADay)} wide
        footer={f && <><button onClick={() => setF(null)} className={btn.secondary}>{say(UI.cancel)}</button>
          <Btn wait={needOf([[!f.day, AD_RULES_UI.day], [!f.en.trim(), AD_RULES_UI.nameInEnglish], [!f.ar.trim(), AD_RULES_UI.nameInArabic], [!f.byEn.trim(), AD_RULES_UI.announcedByEnglish], [!f.byAr.trim(), AD_RULES_UI.announcedByArabic], [!f.at, AD_RULES_UI.readOn]])}
            onClick={save} className={btn.primary}>{say(AD_RULES_UI.saveTheDay)}</Btn></>}>
        {f && <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="hol-day">{say(AD_RULES_UI.day)}</label><DateField id="hol-day" value={f.day} onChange={(v) => setF({ ...f, day: v })} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="hol-at">{say(AD_RULES_UI.readOn)}</label><DateField id="hol-at" value={f.at} onChange={(v) => setF({ ...f, at: v })} className={cx(field, "ltr")} /></div>
          {text("hol-en", say(AD_RULES_UI.nameInEnglish), "en", TEXT_MAX.title, true)}
          {text("hol-ar", say(AD_RULES_UI.nameInArabic), "ar", TEXT_MAX.title)}
          {text("hol-by-en", say(AD_RULES_UI.announcedByEnglish), "byEn", TEXT_MAX.line, true)}
          {text("hol-by-ar", say(AD_RULES_UI.announcedByArabic), "byAr", TEXT_MAX.line)}
          {text("hol-url", say(AD_RULES_UI.wherePublished), "url", TEXT_MAX.short, true)}
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={f.banks} onChange={(e) => setF({ ...f, banks: e.target.checked })} className="size-4 accent-[#0e2a4f]" />{say(AD_RULES_UI.banksOnly)}</label>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={f.tentative} onChange={(e) => setF({ ...f, tentative: e.target.checked })} className="size-4 accent-[#0e2a4f]" />{say(AD_RULES_UI.awaitingAnnouncement)}</label>
        </div>}
        {f?.was && <p className="mt-3 text-[12.5px] text-muted">{say(AD_RULES_UI.dayMovedHint)}</p>}
      </Modal>
    </Card>
  );
}
