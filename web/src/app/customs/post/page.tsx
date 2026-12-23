"use client";
import { useState } from "react";
import { useT } from "@/components/i18n-provider";
import { useSay } from "@/components/sila/bits";
import { postOf } from "@/components/sila/customs";
import { Card, CardHeader, cx, field, label, PageHeader, TabBar, useHashTab, PageEmpty } from "@/components/ui";
import { useMe } from "@/lib/sila/me";
import { setPostConfig } from "@/lib/sila/store";
import { headsPost } from "@/lib/sila/policy";
import { postPage } from "@/lib/sila/post-page";
import { POST_NOTICE_MOST, type Layer } from "@/lib/sila/types";
import { POST_UI } from "@/lib/sila/customs-ui";
import { NumberField } from "@/components/sila/number-field";
import { noticeDaysWords } from "@/lib/sila/org-words";

const LAYERS: Layer[] = ["baseline", "origin", "mode", "goods", "terms"];

/**
 * The notice field: kept as typed, and saved once, when its head leaves it (or presses Enter), never on each keystroke;
 * a value that isn't a whole number of days from 0 to POST_NOTICE_MOST (the command's own bounds) is never made into
 * one, nor sent: the field is marked, and holds what was typed (audit FD-113: typing "20" sent 2 and then 20, each
 * re-dating every open file of the post, and "45" was sent as 30, "2.5" as 3, "abc" as none, with no word said).
 */
function NoticeField({ notice, readOnly, placeholder, save }: { notice?: number; readOnly: boolean; placeholder: string; save: (n: number) => void }) {
  const say = useSay();
  const [typed, setTyped] = useState<{ n: number | undefined; text: string } | null>(null);
  const n = typed?.n, empty = !typed?.text.trim();
  const whole = empty || (n !== undefined && Number.isInteger(n) && n >= 0 && n <= POST_NOTICE_MOST);
  const commit = () => {
    if (!typed || !whole) return;
    const next = empty ? 0 : n!;
    if (next !== (notice ?? 0)) save(next);
    setTyped(null);
  };
  return (
    <>
      <NumberField id="notice" integer value={notice ?? ""} placeholder={placeholder} readOnly={readOnly} aria-invalid={whole ? undefined : true} aria-describedby={whole ? undefined : "notice-problem"}
        onValue={(v, text) => setTyped({ n: v, text })} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }}
        className={cx(field, "w-28", !whole && "border-bad")} />
      {!whole && <p id="notice-problem" role="alert" className="mt-1 text-[12.5px] text-bad">{say(noticeDaysWords(POST_NOTICE_MOST))}</p>}
    </>
  );
}

/**
 * The post's own way of working, for its head (research/10 A5): how many days before arrival files should be sent.
 * The document rules that apply here are shown as they stand: Sila writes each from the law it cites, the same at every
 * post (the documents a declaration needs are the law's and the Director General's, GCC Common Customs Law Art. 48).
 */
export default function PostSettings() {
  const me = useMe();
  const { L } = useT();
  const say = useSay();
  const { tab, go, bar } = useHashTab(["overview", ...LAYERS] as const);
  if (!me) return null;
  if (!me.admin) return <PageEmpty title={say(POST_UI.forTheHeadOfThe)} />;
  const st = me.st;
  const post = postOf(me);
  // the post's settings as their model has them (post-page.ts postPage): its notice, and the rules layer by layer
  const page = postPage(st, post), notice = page.data.notice;
  const layers = page.layers.map((l) => l.data.layer);
  const shown = tab !== "overview" && layers.includes(tab) ? tab : null;

  return (
    <>
      <PageHeader title={say(page.title)} sub={say(page.sub)} />
      <TabBar barRef={bar} label={say(POST_UI.postSettings)} value={shown ?? "overview"} onChange={go}
        items={[{ value: "overview" as const, label: say(POST_UI.overview) },
          ...page.layers.map((l) => ({ value: l.data.layer, label: L(l.title), count: l.count }))]} />
      {!shown ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader title={say(POST_UI.notice)} />
            <div className="px-5 py-4 text-[13px]">
              <label className={label} htmlFor="notice">{say(POST_UI.daysBeforeArrivalAFile)}</label>
              <NoticeField notice={notice} readOnly={!headsPost(st, me.actor, post)} placeholder={say(POST_UI.none)} save={(n) => setPostConfig(me.actor, post, { notice: n })} />
              <p className="mt-2 text-[12.5px] text-muted">{say(page.notice)}</p>
            </div>
          </Card>
          {/* (each layer of rules with its count is a tab above: never listed twice, SIM-S3-005) */}
        </div>
      ) : page.layers.filter((l) => l.data.layer === shown).map((l) => {
        return (
          <Card key={l.data.layer} className="max-w-4xl">
            <CardHeader title={L(l.title)} count={l.count} />
            <ul className="divide-y divide-line">
              {l.rules.map((r) => (
                <li key={r.data.id} className="px-5 py-3">
                  <div className="text-[13.5px] font-semibold">{L(r.name)}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{L(r.when)} · {L(r.note)}</div>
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
