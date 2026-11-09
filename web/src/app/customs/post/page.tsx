"use client";
import { ChevronRight } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useSay, useTx } from "@/components/sila/bits";
import { postOf } from "@/components/sila/customs";
import { Card, CardHeader, cx, field, label, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { DOC, LAYER, POSTS } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { whenOf } from "@/lib/sila/process";
import { setPostConfig } from "@/lib/sila/store";
import { headsPost } from "@/lib/sila/policy";
import type { Layer } from "@/lib/sila/types";
import { postNotice } from "@/lib/sila/engine";
import { postSettingsWords } from "@/lib/sila/org-words";

const LAYERS: Layer[] = ["baseline", "origin", "mode", "goods", "terms"];

/**
 * The post's own way of working, for its head (research/10 A5): how many days before arrival files should be sent.
 * The document rules that apply here are shown as they stand: Sila writes each from the law it cites, the same at every
 * post (the documents a declaration needs are the law's and the Director General's, GCC Common Customs Law Art. 48).
 */
export default function PostSettings() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx(), say = useSay();
  const { tab, go, bar } = useHashTab(["overview", ...LAYERS] as const);
  if (!me) return null;
  if (!me.admin) return <Card className="p-8 text-center text-muted">{tx("For the head of the post.", "لرئيس المركز.")}</Card>;
  const st = me.st;
  const post = postOf(me);
  const notice = postNotice(st, post);
  const mode = POSTS[post].mode;
  // the customs rules that can apply here: every mode-free rule, and those for this post's mode (the payment's documents
  // are the parties' contract, not customs')
  const rules = st.rules.filter((r) => r.active && r.layer !== "payment" && (!r.when.modes || r.when.modes.includes(mode)));
  const layers = LAYERS.filter((x) => rules.some((r) => r.layer === x));
  const shown = tab !== "overview" && layers.includes(tab) ? tab : null;

  return (
    <>
      <PageHeader title={say(postSettingsWords(L(POSTS[post].name)))}
        sub={tx("Your notice before arrival, and the document rules that apply here: written from the law each cites, the same at every post",
          "الإشعار المسبق قبل الوصول، وقواعد المستندات المنطبقة هنا: مستمدة من القانون الذي تذكره كلٌّ منها، وهي واحدة في كل المراكز")} />
      <TabBar barRef={bar} label={tx("Post settings", "إعدادات المركز")} value={shown ?? "overview"} onChange={go}
        items={[{ value: "overview" as const, label: tx("Overview", "نظرة عامة") },
          ...layers.map((x) => ({ value: x, label: L(LAYER[x]), count: rules.filter((r) => r.layer === x).length }))]} />
      {!shown ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader title={tx("Notice", "الإشعار المسبق")} />
            <div className="px-5 py-4 text-[13px]">
              <label className={label} htmlFor="notice">{tx("Days before arrival a file should be sent, if you set them", "عدد الأيام قبل الوصول لإرسال الملف، إن حدّدتموها")}</label>
              <input id="notice" type="number" min={0} max={30} value={notice ?? ""} placeholder={tx("None", "لا شيء")} disabled={!headsPost(st, me.actor, post)} onChange={(e) => setPostConfig(me.actor, post, { notice: Math.max(0, Math.min(30, Math.round(Number(e.target.value) || 0))) })} className={cx(field, "w-28")} />
              <p className="mt-2 text-[12.5px] text-muted">{notice
                ? tx("Files sent later are flagged.", "تُعلَّم الملفات المرسلة بعد ذلك.")
                : tx("None set: no file is flagged as sent late.", "لم تُحدَّد: لا يُعلَّم أي ملف بأنه أُرسل متأخراً.")}</p>
            </div>
          </Card>
          <Card>
            <CardHeader title={tx("Rules at this post", "القواعد في هذا المركز")} count={rules.length} />
            <ul className="divide-y divide-line">
              {layers.map((x) => (
                <li key={x}><button onClick={() => go(x)} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-surface-2">
                  <span className="min-w-0 flex-1 text-[13.5px] font-semibold">{L(LAYER[x])}</span>
                  <span className="text-[12.5px] tabular-nums text-muted">{rules.filter((r) => r.layer === x).length}</span>
                  <ChevronRight className="size-4 text-faint rtl:-scale-x-100" />
                </button></li>
              ))}
            </ul>
          </Card>
        </div>
      ) : [shown].map((layer) => {
        const list = rules.filter((r) => r.layer === layer);
        return (
          <Card key={layer} className="max-w-4xl">
            <CardHeader title={L(LAYER[layer])} count={list.length} />
            <ul className="divide-y divide-line">
              {list.map((r) => (
                <li key={r.id} className="px-5 py-3">
                  <div className="text-[13.5px] font-semibold">{L(r.label ?? DOC[r.type].name)}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{L(whenOf(r))} · {L(r.note)}</div>
                  <div className="mt-0.5 text-[12px] text-faint">{L(r.source)}</div>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </>
  );
}
