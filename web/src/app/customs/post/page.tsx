"use client";
import { useState } from "react";
import { ChevronRight, Lock } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { SignDrawer } from "@/components/sign-drawer";
import { useTx } from "@/components/sila/bits";
import { postOf } from "@/components/sila/customs";
import { btn, Card, CardHeader, cx, field, label, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC, LAYER, MODE, POSTS } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { whenOf } from "@/lib/sila/process";
import { approvePostRules, setPostConfig } from "@/lib/sila/store";
import type { Layer, PostConfig, Rule } from "@/lib/sila/types";
import { postNotice } from "@/lib/sila/engine";
import { arDays, arN, enDays } from "@/lib/i18n";

const LAYERS: Layer[] = ["baseline", "origin", "mode", "goods", "terms"];

/**
 * The post's own settings, for its head (research/10 A5): how many days before arrival files should be shared, and
 * which document rules apply to files arriving here. The baseline the law requires everywhere stays on. The head
 * signs the rules; a rule Sila adds later waits for the next signature, so the lane is the post's, not Sila's.
 */
export default function PostSettings() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [sign, setSign] = useState(false);
  const { tab, go, bar } = useHashTab(["overview", ...LAYERS] as const);
  if (!me) return null;
  if (!me.admin) return <Card className="p-8 text-center text-muted">{tx("For the head of the post.", "لرئيس المركز.")}</Card>;
  const st = me.st;
  const post = postOf(me);
  const c: PostConfig = st.posts[post] ?? { off: [] };
  const notice = postNotice(st, post);
  const below = c.belowBy && c.below ? c.below : undefined;
  const mode = POSTS[post].mode;
  // the customs rules that can apply here: every mode-free rule, and those for this post's mode (the payment's documents
  // are the parties' contract, not the post's)
  const rules = st.rules.filter((r) => r.active && r.layer !== "payment" && (!r.when.modes || r.when.modes.includes(mode)));
  const pending = c.approved ? rules.filter((r) => r.layer !== "baseline" && !c.off.includes(r.id) && !c.approved!.rules.includes(r.id)) : [];
  const on = (r: Rule) => r.layer === "baseline" || !c.off.includes(r.id);
  const when = (r: Rule) => L(whenOf(r));
  const approver = c.approved ? st.people[c.approved.by] : undefined;
  // the signed rules that apply here (a signature can predate a rule being retired or the post's mode narrowing it)
  const signed = c.approved ? rules.filter((r) => c.approved!.rules.includes(r.id)).length : 0;
  const layers = LAYERS.filter((x) => rules.some((r) => r.layer === x));
  const shown = tab !== "overview" && layers.includes(tab) ? tab : null;

  return (
    <>
      <PageHeader title={tx(`${L(POSTS[post].name)}: post settings`, `${L(POSTS[post].name)}: إعدادات المركز`)}
        sub={tx("Document rules and notice for files arriving here", "قواعد المستندات والإشعار المسبق للملفات الواصلة إلى هنا")} />
      <TabBar barRef={bar} label={tx("Post settings", "إعدادات المركز")} value={shown ?? "overview"} onChange={go}
        items={[{ value: "overview" as const, label: tx("Overview", "نظرة عامة") },
          ...layers.map((x) => { const n = pending.filter((r) => r.layer === x).length; return { value: x, label: L(LAYER[x]), count: n || rules.filter((r) => r.layer === x).length, tone: n ? "warn" as const : undefined }; })]} />
      {!shown ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader title={tx("Rules at this post", "القواعد في هذا المركز")} count={rules.filter(on).length} />
            <ul className="divide-y divide-line">
              {layers.map((x) => {
                const list = rules.filter((r) => r.layer === x);
                const off = list.filter((r) => !on(r)).length;
                const waiting = pending.filter((r) => r.layer === x).length;
                return (
                  <li key={x}><button onClick={() => go(x)} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-surface-2">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold">{L(LAYER[x])}</span>
                      <span className="block text-[12px] text-muted">{x === "baseline" ? tx(`${list.length} required by law at every post`, `${list.length} يفرضها القانون في كل المراكز`) : tx(`${list.length - off} apply${off ? ` · ${off} off here` : ""}`, `${list.length - off} منطبقة${off ? ` · ${off} متوقفة هنا` : ""}`)}{waiting > 0 && <span className="font-medium text-warn"> · {tx(`${waiting} new, not signed yet`, `${waiting} جديدة لم توقّع`)}</span>}</span>
                    </span>
                    <ChevronRight className="size-4 text-faint rtl:-scale-x-100" />
                  </button></li>
                );
              })}
            </ul>
          </Card>
          <div className="space-y-6">
            <Card>
              <CardHeader title={tx("Your signature", "توقيعك")} />
              <div className="space-y-3 px-5 py-4 text-[13px]">
                {c.approved
                  ? <p className="text-muted">{tx(`Signed by ${L(approver?.name ?? { en: "", ar: "" })} on ${fmtDate(c.approved.at, "en")}: ${signed} rules.`, `وقّعها ${L(approver?.name ?? { en: "", ar: "" })} في ${fmtDate(c.approved.at, "ar")}: ${arN(signed, ["قاعدة واحدة", "قاعدتان", "قواعد", "قاعدة"])}.`)}{pending.length ? <span className="font-medium text-warn">{tx(` ${pending.length} new rule${pending.length === 1 ? "" : "s"} to sign.`, ` ${arN(pending.length, ["قاعدة جديدة واحدة", "قاعدتان جديدتان", "قواعد جديدة", "قاعدة جديدة"])} للتوقيع.`)}</span> : ""}</p>
                  : <p className="text-muted">{tx("Not signed. All rules apply until you sign.", "لم توقَّع. تنطبق كل القواعد حتى توقّع.")}</p>}
                {/* nothing new to sign: re-signing stays possible, but it isn't the thing to do */}
                {!c.approved || pending.length
                  ? <button onClick={() => setSign(true)} className={cx(btn.primary, "w-full sm:w-auto")}>{tx("Sign the rules for this post", "وقّع قواعد هذا المركز")}</button>
                  : <button onClick={() => setSign(true)} className={cx(btn.secondary, "w-full sm:w-auto")}>{tx("Sign again", "وقّع مجدداً")}</button>}
              </div>
            </Card>
            <Card>
              <CardHeader title={tx("Notice", "الإشعار المسبق")} />
              <div className="px-5 py-4 text-[13px]">
                <label className={label} htmlFor="notice">{tx("Days before arrival a file should be sent, if you set them", "عدد الأيام قبل الوصول لإرسال الملف، إن حدّدتموها")}</label>
                <input id="notice" type="number" min={0} max={30} value={notice ?? ""} placeholder={tx("None", "لا شيء")} onChange={(e) => setPostConfig(me.actor, post, { notice: Math.max(0, Math.min(30, Math.round(Number(e.target.value) || 0))) })} className={cx(field, "w-28")} />
                <p className="mt-2 text-[12.5px] text-muted">{notice
                  ? tx("Files sent later are flagged, and officers are e-mailed at once about files arriving within it.", "تُعلَّم الملفات المرسلة بعد ذلك، ويُبلَّغ الموظفون فوراً بالملفات الواصلة خلالها.")
                  : tx("None set: officers hear of new files in their daily e-mail.", "لم تُحدَّد: يعلم الموظفون بالملفات الجديدة في رسالتهم اليومية.")}</p>
              </div>
            </Card>
            <Card>
              <CardHeader title={tx("Value worth a close look", "القيمة التي تستحق التدقيق")} />
              <div className="px-5 py-4 text-[13px]">
                <label className={label} htmlFor="below">{tx("Under this share of Kuwait's import price, in %", "دون هذه النسبة من سعر واردات الكويت، بالمئة")}</label>
                <input id="below" type="number" min={10} max={90} value={below ?? ""} placeholder="50" onChange={(e) => { const n = Math.round(Number(e.target.value) || 0); if (!n || (n >= 10 && n <= 90)) setPostConfig(me.actor, post, { below: n }); }} className={cx(field, "w-28")} />
                <p className="mt-2 text-[12.5px] text-muted">{below
                  ? tx("Set by the post's head.", "حدّده رئيس المركز.")
                  : tx("None set: half, the level of the EU's published method.", "لم تُحدَّد: النصف، وهو مستوى الطريقة المنشورة للاتحاد الأوروبي.")}</p>
              </div>
            </Card>
          </div>
        </div>
      ) : [shown].map((layer) => {
        const list = rules.filter((r) => r.layer === layer);
        return (
          <Card key={layer} className="max-w-4xl">
            <CardHeader title={L(LAYER[layer])} count={list.length} sub={layer === "baseline" ? tx("Required at every post", "مطلوبة في كل المراكز") : undefined} />
            <ul className="divide-y divide-line">
              {list.map((r) => (
                <li key={r.id} className={cx("flex flex-wrap items-start gap-x-5 gap-y-2 px-5 py-3", !on(r) && "opacity-55")}>
                  <div className="min-w-0 flex-1 basis-64">
                    <div className="text-[13.5px] font-semibold">{L(r.label ?? DOC[r.type].name)}{pending.includes(r) && <span className="ms-2 text-[12px] font-medium text-warn">{tx("New · not signed", "جديدة · لم توقَّع")}</span>}</div>
                    <div className="mt-0.5 text-[12px] text-muted">{when(r)} · {L(r.note)}</div>
                  </div>
                  {r.layer === "baseline"
                    ? <span className="inline-flex items-center gap-1.5 text-[12px] text-faint"><Lock className="size-3.5" />{tx("Always on", "مفعّلة دائماً")}</span>
                    : <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-muted"><input type="checkbox" checked={on(r)} onChange={(e) => setPostConfig(me.actor, post, { off: e.target.checked ? c.off.filter((x) => x !== r.id) : [...c.off, r.id] })} className="size-4 accent-sea-500" aria-label={tx(`${L(r.label ?? DOC[r.type].name)} applies at this post`, `${L(r.label ?? DOC[r.type].name)} تنطبق في هذا المركز`)} />{on(r) ? tx("Applies here", "تنطبق هنا") : tx("Off here", "متوقفة هنا")}</label>}
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="gov" act={{ name: "approvePostRules", subject: post }} title={tx(`Document rules for ${L(POSTS[post].name)}`, `قواعد المستندات لـ${L(POSTS[post].name)}`)}
        fields={[{ label: tx("Post", "المركز"), value: L(POSTS[post].name) }, { label: tx("Transport", "النقل"), value: L(MODE[mode]) }, { label: tx("Rules that apply", "القواعد المنطبقة"), value: String(rules.filter(on).length) }, { label: tx("Notice", "الإشعار"), value: notice ? tx(enDays(notice), `${arDays(notice)}`) : tx("None set", "لم يُحدَّد") }, { label: tx("Applies to", "تنطبق على"), value: tx("New files arriving here", "الملفات الجديدة الواصلة إلى هنا") }, { label: tx("Meaning", "المعنى"), value: tx("The documents Sila asks for on files to this post. Customs' own requirements and MicroClear are unchanged.", "المستندات التي تطلبها صلة في الملفات الواصلة إلى هذا المركز. متطلبات الجمارك ومايكروكلير كما هي.") }]}
        confirmLabel={tx("Sign the rules", "وقّع القواعد")} onSigned={() => approvePostRules(me.actor, post)} />
    </>
  );
}
