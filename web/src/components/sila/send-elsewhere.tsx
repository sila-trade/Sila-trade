"use client";
import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { api, ApiError } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import type { Me } from "@/lib/sila/me";
import { canSendEblAway } from "@/lib/sila/policy";
import { sendEblAway } from "@/lib/sila/store";
import type { Doc, Shipment } from "@/lib/sila/types";
import { SignDrawer } from "../sign-drawer";
import { btn, cx, field, Select, Btn } from "../ui";
import { useSay } from "./bits";
import { namesCodeWords, sendEblTitleWords, sendToWords, unknownCodeWords } from "@/lib/sila/ebl-words";
import { T_SEND_ELSEWHERE_UI } from "@/lib/sila/trade-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { refusalWords } from "@/lib/sila/live-ui";
import type { Bi } from "@/lib/i18n";
import { TEXT_MAX } from "@/lib/sila/types";

type Platform = { platform: string; name: string };
/** How the receiving party is named: the other platform's own code, or a code every platform knows. */
const LISTS = [
  { value: "own", words: T_SEND_ELSEWHERE_UI.partyCodeOnThatPlatform },
  { value: "lei", words: T_SEND_ELSEWHERE_UI.lei },
  { value: "duns", words: T_SEND_ELSEWHERE_UI.dunsNumber },
] as const;
const listOf = (v: string, platform: string) => (v === "lei" ? { codeList: "GLEIF", codeListName: "LEI" } : v === "duns" ? { codeList: "DNB", codeListName: "DUNS" } : { codeList: platform });

/**
 * The holder sends the eBL to a party on another eBL platform (DCSA PINT). Sila first asks that platform who the code
 * names, the holder confirms the name and signs; the eBL is then on its way until the platform's signed answer.
 */
/** The eBL platforms Sila is connected to (live only; none in the demo). */
export function usePlatforms(): Platform[] {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  useEffect(() => {
    if (!LIVE) return;
    let live = true;
    api<{ platforms: Platform[] }>("GET", "/api/dcsa/platforms").then((r) => { if (live) setPlatforms(r.platforms); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return platforms;
}

/** Sila's own code among eBL platforms (live, once eBL interop is open), under which its companies receive eBLs: asked
 * of the members' route, which answers whether interop is on or not (the public key route is there only when it is). */
export function useSilaPlatform(): string | null {
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    if (!LIVE) return;
    let live = true;
    api<{ platform?: string | null }>("GET", "/api/dcsa/platforms").then((r) => { if (live) setCode(r.platform ?? null); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return code;
}

export function SendElsewhere({ doc, ship, me }: { doc: Doc; ship: Shipment; me: Me }) {
  const say = useSay();
  const platforms = usePlatforms();
  const [open, setOpen] = useState(false);
  const [problems, setProblems] = useState<Bi[] | null>(null);
  const [platform, setPlatform] = useState("");
  const [list, setList] = useState<string>("own");
  const [code, setCode] = useState("");
  const [found, setFound] = useState<string | null>(null);
  const [err, setErr] = useState<Bi | null>(null);
  const [busy, setBusy] = useState(false);
  const [signing, setSigning] = useState(false);

  // (only the holder of an active eBL, verified on Sila, sends it on: the action's own rule)
  if (!LIVE || !platforms.length || !canSendEblAway(me.st, me.actor, doc)) return null;

  const start = () => {
    setOpen(true); setProblems(null); setFound(null); setErr(null);
    setPlatform((p) => p || platforms[0].platform);
    api<{ problems: Bi[] }>("GET", `/api/dcsa/ready?doc=${encodeURIComponent(doc.id)}`).then((r) => setProblems(r.problems)).catch((e: unknown) => setProblems([refusalWords(e)]));
  };
  const check = async () => {
    setBusy(true); setErr(null); setFound(null);
    try {
      const r = await api<{ partyName: string }>("POST", "/api/dcsa/receiver", { platform, code: code.trim(), ...listOf(list, platform) });
      setFound(r.partyName);
    } catch (e) {
      setErr(e instanceof ApiError && e.status === 404 ? unknownCodeWords(platform) : refusalWords(e));
    } finally { setBusy(false); }
  };
  const platformName = platforms.find((p) => p.platform === platform)?.name ?? platform;

  return (
    <>
      {!open ? (
        <button onClick={start} className={cx(btn.ghost, "w-full")}><Send className="size-4" />{say(T_SEND_ELSEWHERE_UI.sendToAnotherEblPlatform)}</button>
      ) : (
        <div className="space-y-2.5 rounded-lg border border-line p-3">
          <div className="text-[13px] font-semibold">{say(T_SEND_ELSEWHERE_UI.sendToAnotherEblPlatform)}</div>
          {problems === null ? <p className="text-[12.5px] text-muted">{say(T_SEND_ELSEWHERE_UI.checkingTheEbl)}</p>
            : problems.length ? (
              <div className="text-[12.5px]">
                <p className="text-muted">{say(T_SEND_ELSEWHERE_UI.beforeThisEblCanLeave)}</p>
                <ul className="mt-1 list-disc space-y-0.5 ps-5">{problems.map((p) => <li key={p.en}>{say(p)}</li>)}</ul>
              </div>
            ) : (
              <>
                <label className="block text-[12px] text-muted">{say(T_SEND_ELSEWHERE_UI.platform)}
                  <Select value={platform} onChange={(e) => { setPlatform(e.target.value); setFound(null); }} className={cx(field, "mt-1")}>
                    {platforms.map((p) => <option key={p.platform} value={p.platform}>{p.name} ({p.platform})</option>)}
                  </Select>
                </label>
                <div className="space-y-2">
                  <label className="block text-[12px] text-muted">{say(T_SEND_ELSEWHERE_UI.codeType)}
                    <Select value={list} onChange={(e) => { setList(e.target.value); setFound(null); }} className={cx(field, "mt-1")}>
                      {LISTS.map((l) => <option key={l.value} value={l.value}>{say(l.words)}</option>)}
                    </Select>
                  </label>
                  <label className="block text-[12px] text-muted">{say(T_SEND_ELSEWHERE_UI.receivingPartySCode)}
                    <input maxLength={TEXT_MAX.ref} value={code} onChange={(e) => { setCode(e.target.value); setFound(null); }} className={cx(field, "ltr mt-1 font-mono")} autoComplete="off" />
                  </label>
                </div>
                {found
                  ? <p className="text-[12.5px]">{say(namesCodeWords(platformName, found))}</p>
                  : err && <p role="alert" className="text-[12.5px] text-bad">{say(err)}</p>}
              </>
            )}
          <div className="flex flex-wrap gap-2">
            {problems?.length === 0 && (found
              ? <button onClick={() => setSigning(true)} className={btn.primary}><Send className="size-4" />{say(sendToWords(found))}</button>
              : <Btn wait={needOf([[!code.trim(), T_SEND_ELSEWHERE_UI.receivingPartySCode]])} ask busy={busy} onClick={check} className={btn.primary}>{busy ? say(T_SEND_ELSEWHERE_UI.asking) : say(T_SEND_ELSEWHERE_UI.checkTheParty)}</Btn>)}
            <button onClick={() => setOpen(false)} className={btn.ghost}>{say(UI.cancel)}</button>
          </div>
        </div>
      )}
      <SignDrawer open={signing} onClose={() => setSigning(false)} tone="company" act={{ name: "sendEblAway", subject: ship.id }}
        title={say(sendEblTitleWords(ship.id, found ?? "", platformName))}
        fields={[{ label: say(T_SEND_ELSEWHERE_UI.ebl), value: doc.number, mono: true }, { label: say(T_SEND_ELSEWHERE_UI.to), value: found ?? "" }, { label: say(T_SEND_ELSEWHERE_UI.platform), value: `${platformName} (${platform})` }, { label: say(T_SEND_ELSEWHERE_UI.code), value: code.trim(), mono: true }]}
        confirmLabel={say(T_SEND_ELSEWHERE_UI.sendTheEbl)}
        onSigned={async () => { if (await sendEblAway(me.actor, ship.id, doc.id, { name: found ?? "", platform, code: code.trim(), ...listOf(list, platform) })) { setOpen(false); } }} />
    </>
  );
}
