"use client";
import { useState } from "react";
import { DateField } from "../date-field";
import type { Bi } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { FileUp } from "lucide-react";
import { useSay } from "./bits";
import { Btn, btn, cx, field, label, Modal } from "../ui";
import { LIVE } from "@/lib/mode";
import { uploadChosen, uploadTrouble } from "@/lib/live/state";
import type { Me } from "@/lib/sila/me";
import { recordClient } from "@/lib/sila/store";
import { BROKER_DESK_UI } from "@/lib/sila/broker-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";

/**
 * A client that authorized the brokerage outside Sila, recorded as Kuwait Customs has it: its name, commercial
 * registration, import licence (with a copy) and importer code, and the authorization it signed (actions.ts
 * recordClient). Its page opens once it is recorded, where its shipments are opened.
 */
export function RecordClient({ me, onClose }: { me: Me; onClose: () => void }) {
  const say = useSay();
  const router = useRouter();
  const [f, setF] = useState({ name: "", nameAr: "", cr: "", licence: "", until: "", code: "", email: "", no: "", on: "" });
  const [copy, setCopy] = useState<{ name: string; size: number; sha256?: string; mime?: string } | null>(null);
  // (the authorization the client signed, its copy kept with the appointment: owner's decision 6, audit t2-05)
  const [auth, setAuth] = useState<{ name: string; size: number; sha256?: string; mime?: string } | null>(null);
  // (one for each upload, said under its own control: audit r2 FD-124's sibling)
  const [failed, setFailed] = useState<{ copy?: Bi; auth?: Bi }>({});
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const wait = needOf([[!f.name.trim(), BROKER_DESK_UI.companyName], [!/\d/.test(f.cr), BROKER_DESK_UI.crNumber], [!f.licence.trim(), BROKER_DESK_UI.importLicenceNumber],
    [!f.until, BROKER_DESK_UI.licenceRunsTo], [!copy, BROKER_DESK_UI.licenceCopy], [!f.code.trim(), BROKER_DESK_UI.importerCode], [!f.no.trim(), BROKER_DESK_UI.authorizationNo], [!f.on, BROKER_DESK_UI.authorizationOn], [!auth, BROKER_DESK_UI.authorizationCopy]]);
  const row = (k: keyof typeof f, name: { en: string; ar: string }, x: { type?: string; ltr?: boolean; max?: number } = {}) => (
    <div><label className={label} htmlFor={`rc-${k}`}>{say(name)}</label>
      <input maxLength={x.max ?? TEXT_MAX.name} id={`rc-${k}`} type={x.type ?? "text"} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} className={cx(field, x.ltr && "ltr")} /></div>
  );
  // (a day, in Sila's own date field, as every form's: OD-66, audit r2 FC-115)
  const day = (k: "until" | "on", name: { en: string; ar: string }) => (
    <div><label className={label} htmlFor={`rc-${k}`}>{say(name)}</label><DateField id={`rc-${k}`} value={f[k]} onChange={(v) => set({ [k]: v })} /></div>
  );
  return (
    <Modal open onClose={onClose} title={say(BROKER_DESK_UI.recordAClient)}
      footer={<><button onClick={onClose} className={btn.ghost}>{say(UI.cancel)}</button>
        <Btn wait={wait} className={btn.primary} onClick={async () => {
          const id = await recordClient(me.actor, { name: f.name.trim(), ...(f.nameAr.trim() ? { nameAr: f.nameAr.trim() } : {}), cr: f.cr, licence: f.licence.trim(), customsCode: f.code.trim(),
            ...(f.email.trim() ? { email: f.email.trim() } : {}), authorization: { no: f.no.trim(), on: f.on, file: auth! } }, { file: copy!, validUntil: f.until });
          if (id) { onClose(); router.push(`/broker/clients/?id=${id}`); }
        }}>{say(BROKER_DESK_UI.recordTheClient)}</Btn></>}>
      <p className="mb-3 text-[13px] text-muted">{say(BROKER_DESK_UI.recordAClientSub)}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {row("name", BROKER_DESK_UI.companyName)}
        {row("nameAr", BROKER_DESK_UI.nameInArabic)}
        {row("cr", BROKER_DESK_UI.crNumber, { ltr: true, max: TEXT_MAX.paperNo })}
        {row("code", BROKER_DESK_UI.importerCode, { ltr: true, max: TEXT_MAX.paperNo })}
        {row("licence", BROKER_DESK_UI.importLicenceNumber, { ltr: true, max: TEXT_MAX.paperNo })}
        {day("until", BROKER_DESK_UI.licenceRunsTo)}
        <div className="sm:col-span-2">
          <span className={label}>{say(BROKER_DESK_UI.licenceCopy)}</span>
          <label className={cx(btn.secondary, "cursor-pointer")}>
            <FileUp className="size-4" />{copy ? copy.name : say(BROKER_DESK_UI.licenceCopy)}
            <input type="file" accept="application/pdf,image/*" className="sr-only" onChange={async (e) => {
              const fs = [...(e.target.files ?? [])]; if (!fs.length) return;
              setFailed((t) => ({ ...t, copy: undefined }));
              if (!LIVE) { setCopy({ name: fs[0].name, size: fs[0].size }); return; }
              try { const { up } = await uploadChosen(fs); setCopy(up); } catch (err) { setFailed((t) => ({ ...t, copy: uploadTrouble(fs, err) })); }
            }} />
          </label>
          {failed.copy && <p role="alert" className="mt-1 text-[12.5px] text-danger">{say(failed.copy)}</p>}
        </div>
        {row("no", BROKER_DESK_UI.authorizationNo, { ltr: true })}
        {day("on", BROKER_DESK_UI.authorizationOn)}
        <div className="sm:col-span-2">
          <span className={label}>{say(BROKER_DESK_UI.authorizationCopy)}</span>
          <label className={cx(btn.secondary, "cursor-pointer")}>
            <FileUp className="size-4" />{auth ? auth.name : say(BROKER_DESK_UI.authorizationCopy)}
            <input type="file" accept="application/pdf,image/*" className="sr-only" onChange={async (e) => {
              const fs = [...(e.target.files ?? [])]; if (!fs.length) return;
              setFailed((t) => ({ ...t, auth: undefined }));
              if (!LIVE) { setAuth({ name: fs[0].name, size: fs[0].size }); return; }
              try { const { up } = await uploadChosen(fs); setAuth(up); } catch (err) { setFailed((t) => ({ ...t, auth: uploadTrouble(fs, err) })); }
            }} />
          </label>
          {failed.auth && <p role="alert" className="mt-1 text-[12.5px] text-danger">{say(failed.auth)}</p>}
        </div>
        <div className="sm:col-span-2">{row("email", BROKER_DESK_UI.emailOptional, { type: "email", ltr: true, max: TEXT_MAX.email })}</div>
      </div>
    </Modal>
  );
}
