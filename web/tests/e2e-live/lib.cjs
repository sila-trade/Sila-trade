// Helpers for the live runs: a browser per person, signing, polling the server's state, the test mailbox, and the
// screens every run goes through (registering, accepting an invitation, uploading papers).
// when this run began: the days the suites enter count from it
const T0 = Date.now();
const fs = require("fs"); const path = require("path"); const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8080", OUT = path.resolve(__dirname, "out");
// PHONE=1: every person works on a phone's screen instead of a laptop's (Sila's staff at their desks)
const LAPTOP = { width: 1360, height: 900 }, SCREEN = process.env.PHONE ? { width: 390, height: 844 } : LAPTOP;
// (one blank page: a PDF the upload check opens and takes, as the bank set and the filing package copy it; audit 228 KDR-03)
const PDF = (tag) => Buffer.from(`%PDF-1.7\n% ${tag}\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n`);

/**
 * Keycloak's sign-in page (docs/adr/0015), in Sila's look: the address (filled in when Sila sent one), the password,
 * and the authenticator code when the person has one.
 */
async function keycloakImpl(p, user, pw) {
  // Keycloak's own form, not the Sila page the browser is leaving
  const form = p.locator("#kc-form-login");
  await form.waitFor({ timeout: 20000 });
  const name = form.locator("#username");
  if (user && (await name.count()) && (await name.isEditable()) && !(await name.inputValue())) await name.fill(user);
  await form.locator("#password").fill(pw);
  await form.locator("#kc-login").click();
}
/**
 * sign in the signing drawer: the statement confirmed, then its confirm button (the last one), and the proof. A
 * person in a seat signs in again at Keycloak in the window that opens (unless they did a little while ago in this
 * session); someone on a request link types their name and the code Sila e-mailed to the company (read from the test
 * mailbox), unless they typed one a little while ago in this browser.
 */
async function signHereImpl(p, secret, button) {
  const sd = p.getByLabel("Review and sign");
  await sd.getByText(/^(Sign in again|Password confirmed at .+|Code confirmed at .+|Your full name|Your full name and the code Sila e-mailed)$/).first().waitFor({ timeout: 10000 });
  // the panel is drawn on the screen, not inside a card of the page (a frosted card clips a fixed panel to itself)
  const box = await sd.boundingBox(), vh = p.viewportSize()?.height;
  if (box && vh && Math.abs(box.height - vh) > 2) throw new Error(`the signing panel is drawn inside the page: ${Math.round(box.height)}px of the screen's ${vh}`);
  const name = sd.locator("#sign-name");
  // a company whose papers name its signatories: the signer picks theirs (the one named, else the first on the list)
  if (await name.count() && (await name.evaluate((e) => e.tagName)) === "SELECT") {
    const listed = await name.locator("option").allInnerTexts();
    await name.selectOption(listed.includes(secret) ? secret : listed[1]);
  } else if (await name.count()) await name.fill(secret);
  const code = sd.locator("#sign-code");
  if (await code.count()) await code.fill(await mailedCode(p));
  // (the signing statement's own box, by its words: a drawer can hold another choice, the appointment's "Send my files to
  // customs")
  await sd.getByRole("checkbox", { name: /I understand that this action|أفهم أن هذا الإجراء/ }).check();
  const confirm = button ? sd.getByRole("button", { name: button }) : sd.getByRole("button").last();
  // signed in again a little while ago in this session (on a link, the code typed in this browser): the statement
  // signs without the sign-in window
  if ((await name.count()) || (await sd.getByText(/^(Password|Code) confirmed at/).count())) await confirm.click();
  else {
    const [win] = await Promise.all([p.context().waitForEvent("page", { timeout: 15000 }), confirm.click()]);
    await keycloakImpl(win, null, secret);
    await win.waitForEvent("close", { timeout: 20000 }).catch(() => {});
    // a sign-in window still open: what it says goes with the error below
    if (!win.isClosed()) p.signWin = (await win.locator("body").innerText().catch(() => "")).split("\n").filter(Boolean).slice(0, 8).join(" / ") + ` @ ${win.url().replace(/\?.*/, "")}`;
  }
  // signed, the panel shows it a moment and closes; the act goes once it has
  await sd.waitFor({ state: "detached", timeout: 20000 }).catch(() => {});
  if (await sd.count()) throw new Error(`signing didn't finish: ${(await sd.innerText()).split("\n").slice(-6).join(" / ")}${p.signWin ? ` | sign-in window: ${p.signWin}` : ""}`);
  await p.waitForTimeout(600);
}

/** the code Sila e-mailed to the bank whose link this page is on: its address from the link's state, the code from the mailbox */
// (a run on a hosted platform, where the test routes are off, reads it from that platform's outbox instead: useMailedCode)
let mailedCodeFrom = null;
const useMailedCode = (fn) => { mailedCodeFrom = fn; };
async function mailedCode(p) {
  if (mailedCodeFrom) return mailedCodeFrom(p);
  const r = await (await p.request.get(`${B}/api/state`, { headers: { "x-sila-link": p.link } })).json();
  const to = r.state.orgs[r.me.org]?.email;
  for (let i = 0; i < 20; i++) {
    const m = (await (await fetch(`${B}/api/test/mail?to=${encodeURIComponent(to)}`)).json())?.payload;
    if (m?.template === "signCode") return m.data.code;
    await p.waitForTimeout(300);
  }
  throw new Error(`no signing code e-mailed to the bank (${to})`);
}

/** an authenticator app: the code now for the secret Keycloak's set-up page carries (RFC 6238: SHA-1, 30 s, 6 digits) */
function totpOf(secret, at = Date.now()) {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(Math.floor(at / 30000)));
  const h = require("crypto").createHmac("sha1", Buffer.from(secret, "utf8")).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, "0");
}
/** Keycloak's set-up page for an authenticator: read its secret, enter the code; the secret, for the codes after */
async function enrolImpl(p, pw) {
  // Keycloak asks for the password again first when the sign-in is more than a few minutes old
  await p.locator("#kc-totp-settings-form, #kc-form-login").first().waitFor({ timeout: 20000 });
  if (await p.locator("#kc-form-login").count()) await keycloakImpl(p, null, pw);
  await p.locator("#kc-totp-settings-form").waitFor({ timeout: 20000 });
  const secret = await p.locator("input[name=totpSecret]").inputValue();
  await p.fill("#totp", totpOf(secret));
  await p.locator("#kc-totp-settings-form").locator("[type=submit]").first().click();
  return secret;
}

const dotted = (hs) => hs.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, "$1.$2.$3.$4.$5");
/**
 * The page settled: its state arrived and nothing it asked Sila is still out (the app's data-ready and data-busy,
 * web/src/lib/live/api.ts), then one frame for the screen to draw it. Every read of a screen waits on this, never on
 * a guess at how long a machine takes: on CI's slower machines a fixed wait read a file's page before it loaded
 * (release run 53057359872, the officer at Shuwaikh Port). A page without Sila's state (the sign-in) is read as it is
 * once nothing is out.
 */
async function settledImpl(p) {
  const at = { timeout: 30_000 };
  await p.waitForFunction(() => { const d = document.documentElement.dataset; return !d.busy && (d.ready === "1" || !document.querySelector("main")); }, undefined, at).catch(() => {});
  await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))).catch(() => {});
}
/**
 * Registering a brokerage makes no one a broker: its broker gives their own licence as KGAC issued it to them, on the
 * team, and Sila's reviewer confirms it once the brokerage is verified (audit 228 KON-03). True once it is in force.
 */
async function giveLicenceImpl(B, brk, adm, g) {
  await brk.goto(`${B}/broker/team/`); await brk.waitForTimeout(1500);
  await brk.getByRole("button", { name: /^Give your broker licence$/ }).click(); await brk.waitForTimeout(400);
  await brk.fill("#tm-promote-no", g.no); await brk.fill("#tm-promote-name", g.name);
  await brk.fill("#tm-promote-until", g.until); await brk.fill("#tm-promote-civil", g.civilId);
  await brk.getByRole("button", { name: /^Send for checking$/ }).click(); await brk.waitForTimeout(1500);
  await adm.goto("about:blank"); await adm.goto(`${B}/admin/verifications/`); await adm.waitForTimeout(1500);
  const title = `${g.name}'s broker licence`;
  await onPagesImpl(adm, title);
  const card = adm.locator("div").filter({ has: adm.getByText(title) }).filter({ has: adm.getByRole("button", { name: "Confirm", exact: true }) }).last();
  for (let i = 0; i < 6 && await card.getByRole("button", { name: "Checked with the issuer" }).count(); i++) { await card.getByRole("button", { name: "Checked with the issuer" }).first().click(); await adm.waitForTimeout(1200); }
  await card.getByRole("button", { name: "Confirm", exact: true }).click(); await adm.waitForTimeout(600);
  const note = adm.getByRole("dialog").locator("textarea"); if (await note.count()) await note.fill("Licence confirmed on KGAC's e-services.");
  await adm.getByRole("dialog").getByRole("button").last().click(); await adm.waitForTimeout(1200);
  for (let i = 0; i < 30; i++) {
    const st = (await (await brk.request.get(`${B}/api/state`)).json())?.state;
    if (Object.values(st?.people ?? {}).some((p) => p.name?.en === g.name && p.licence && !p.checking)) return true;
    await brk.waitForTimeout(400);
  }
  return false;
}

/** The state from /api/state, each link's code as its addressee reads it, from what Sila e-mailed it: the importer's own
 * view never holds another party's (audit KSEC-06); filled in for the links the page's company sent or received, as the
 * suites read them. */
async function withLinksImpl(B, j) {
  const st = j?.state, me = j?.me?.org;
  if (!st?.requests?.some((r) => !r.token && (r.from === me || r.to === me))) return st;
  const codes = await fetch(`${B}/api/test/links`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  st.requests = st.requests.map((r) => (r.token || (r.from !== me && r.to !== me) ? r : { ...r, token: codes[r.id] ?? r.token }));
  return st;
}

/** Goods from a GCC state: a national product, or a free zone's (audit 228 KCF-03); foreign goods leaving a GCC state
 * from its local market or a free zone there. The files here are national products and local-market goods, as their
 * papers say, so that choice is answered wherever the supplier step asks it. */
async function marketImpl(p) {
  for (const name of [/^National product/, /^Local market/]) {
    const b = p.getByRole("button", { name });
    if (await b.count() && (await b.first().getAttribute("aria-pressed")) !== "true") await b.first().click();
  }
}

/** The goods of a new shipment, picked as a user does: each line found in Kuwait's tariff by its code, then added. */
async function pickGoodsImpl(p, codes, id = "goods-search") {
  for (const c of codes) {
    await p.fill(`#${id}`, c);
    const row = p.locator("ul[aria-label] button").filter({ hasText: dotted(c) }).first();
    await row.waitFor({ timeout: 20000 });
    await row.click(); await p.waitForTimeout(150);
  }
}

/**
 * Once booked, the dates (YYYY-MM-DD), set on the opened file's key facts as the importer does: the new-file form
 * doesn't ask for them. Done when the file shows them ("Change dates").
 */
async function setDatesImpl(p, etd, eta) {
  const open = p.getByRole("button", { name: /^Add dates$/ }).first();
  await open.waitFor({ timeout: 20000 }); await open.click(); await p.waitForTimeout(300);
  const dlg = p.getByRole("dialog");
  await dlg.locator("input[data-date-field]").nth(0).fill(etd); await dlg.locator("input[data-date-field]").nth(1).fill(eta);
  await dlg.getByRole("button", { name: /^Save the new dates$/ }).click();
  await p.getByRole("button", { name: /^Change dates$/ }).first().waitFor({ timeout: 20000 });
}

/** Where the goods leave from, picked as a user does: the place found by its name in UN/LOCODE's list, then chosen. */
async function pickPlaceImpl(p, name) {
  await p.fill("#place", name.split(/[,(]/)[0].trim());
  const row = p.locator("ul[aria-label] button").first();
  await row.waitFor({ timeout: 20000 });
  await row.click(); await p.waitForTimeout(150);
}

/** A port a transport document names, picked from UN/LOCODE's list as a user does (the form names none until then). */
async function pickPortImpl(p, name, id = "e-pol") {
  await p.fill(`#${id}`, name.split(/[,(]/)[0].trim());
  const row = p.locator("ul[aria-label] button").first();
  await row.waitFor({ timeout: 20000 });
  await row.click(); await p.waitForTimeout(150);
}

/** The bill's port of loading, picked from UN/LOCODE's list when the form doesn't already name one (Art. 176(3)). */
async function blPortImpl(p, name) {
  const pol = p.locator("#bl-pol");
  if (!(await pol.count()) || (await pol.inputValue()).trim()) return;
  await pickPortImpl(p, name, "bl-pol");
}

/** the supplier reads the order on its file and accepts it before anything it sends: nothing when the page has no order to answer */
async function acceptOrderImpl(p) {
  const a = p.locator("#order").getByRole("button", { name: /^Accept the order$/ });
  if (!(await a.count().catch(() => 0))) return false;
  await a.first().click(); await p.waitForTimeout(1500);
  return true;
}

/**
 * The invoice gives each line's origin, which its sender's signature certifies (Customs Instruction 43/2024); or, `yes`
 * false, its first line leaves it out, and a certificate of origin is asked
 */
async function certifyOriginImpl(p, yes = true) {
  const first = p.locator("#l0-origin");
  if (!yes && await first.count()) await first.selectOption("");
}

/** sign in: Sila's sign-in goes straight to Keycloak's page, and back to the person's workspace */
async function signInImpl(p, user, pw, home) {
  await p.goto(`${B}/login/`);
  await keycloakImpl(p, user, pw);
  await p.waitForURL(home, { timeout: 20000 }); await p.waitForTimeout(800);
}


/** the day `n` days from the run's start, as Kuwait reads it (yyyy-mm-dd) */
const dayOf = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date(T0 + n * 864e5));
/** every page fillOnSign looks after: another party's page reads what this one's link holds back */
const signPages = [];
/**
 * What the form requires that Sila didn't read off the document, filled as its sender would from the paper in hand
 * (the first audit's DCT-02 to DCT-05, DOC-005): the date printed on it, a bill shipped on board and made out to order,
 * the transport document a delivery order releases the goods under (the file's own), the place the goods were loaded.
 * A field already filled, or not on the form, is left as it is.
 */
async function fillNeededImpl(p) {
  const empty = async (sel) => { const f = p.locator(sel).first(); return (await f.count()) && (await f.isVisible().catch(() => false)) && (await f.isEnabled().catch(() => false)) && !(await f.inputValue().catch(() => "x")) ? f : null; };
  let f;
  if ((f = await empty("#e-date"))) { await f.fill(dayOf(-1)); await f.blur(); }
  if ((f = await empty("select#e-boarding"))) await f.selectOption("shipped");
  if ((f = await empty("select#e-madeOut"))) await f.selectOption("to_order");
  // (a forwarder's transport document: its own house bill, as the scripts' forwarders issue; audit t3-08)
  if ((f = await empty("select#e-issuedAs"))) await f.selectOption("house");
  // (the file as the page reads it: through its link where it works from one, else its session)
  let file;
  const fileOf = async () => {
    if (file !== undefined) return file;
    const u = new URL(p.url()), tok = u.searchParams.get("t") ?? p.link, id = u.searchParams.get("id");
    const st = await p.request.get(`${B}/api/state`, { headers: tok ? { "x-sila-link": tok } : {} }).then((r) => r.json()).then((j) => j.state).catch(() => null);
    const s = st?.shipments?.find((x) => x.id === id) ?? (st?.shipments?.length === 1 ? st.shipments[0] : undefined);
    const docOf = (...kinds) => { const row = s && kinds.map((k) => s.checklist.find((i) => i.type === k && i.doc)).find(Boolean); return row ? st.docs?.[row.doc] : undefined; };
    return (file = s ? { docOf, dump: { id: s.id, url: p.url(), rows: s.checklist.map((i) => [i.type, !!i.doc, !!i.held, st.docs?.[i.doc]?.number]), bl: s.bl, keys: Object.keys(s) } } : { dump: { url: p.url(), files: st?.shipments?.map((x) => x.id), err: !st } });
  };
  if ((f = await empty("#e-releases"))) {
    // (the file's transport document, as the order names it: the house bill under a forwarder's)
    const KINDS = ["HBL", "HAWB", "BL", "EBL", "SWB", "AWB", "CMR", "CIM", "MTD"];
    let number = (await fileOf())?.docOf?.(...KINDS)?.number;
    // (a party that holds the bill only as "in", the agent before the originals reach it, has its number from the line's
    // manifest: read here from another party's page that sees the document)
    for (const o of number ? [] : signPages.filter((x) => x !== p)) {
      const tok = o.link ?? new URL(o.url() || "about:blank").searchParams?.get?.("t");
      const st = await o.request.get(`${B}/api/state`, { headers: tok ? { "x-sila-link": tok } : {} }).then((r) => r.json()).then((j) => j.state).catch(() => null);
      const id = file?.dump?.id;
      const s = st?.shipments?.find((x) => x.id === id);
      const row = s && KINDS.map((k) => s.checklist.find((i) => i.type === k && i.doc)).find(Boolean);
      if (row && st.docs?.[row.doc]?.number) { number = st.docs[row.doc].number; break; }
    }
    if (number) await f.fill(number);
  }
  // (a transport document's packages and gross weight, as the file's packing list states them: the manifest's, DCT-04)
  // (only where the form asks for them, as Sila says it: a script leaving one out on purpose keeps its gap)
  const asks = await p.locator("body").innerText().catch(() => "");
  for (const [sel, key, need] of [["#e-packages", "packages", /Enter the number of packages the document states/], ["#e-grossKg", "grossKg", /Enter the gross weight the document states/]]) {
    if (need.test(asks) && (f = await empty(sel))) { const v = (await fileOf())?.docOf?.("PL", "INV")?.[key]; if (v) await f.fill(String(v)); }
  }
  if ((f = await empty("input#e-pol"))) {
    // (the place picked from the list Sila offers for the country the goods leave: the first, a region opened first)
    await f.click(); await p.waitForTimeout(500);
    const box = f.locator("xpath=ancestor::div[contains(@class,'min-w-0')][1]");
    for (let i = 0; i < 3 && !(await box.locator("svg.lucide-map-pin").count()); i++) {
      const place = box.locator("button:has(span.font-mono)").first();
      if (await place.count()) { await place.click(); await p.waitForTimeout(300); break; }
      const region = box.locator("button").first();
      if (!(await region.count())) break;
      await region.click(); await p.waitForTimeout(300);
    }
  }
  await p.waitForTimeout(200);
}

/** On the new-shipment form, the insurance question left unanswered: answered no (a suite that insures answers it itself). */
async function answerInsured(p) {
  const q = p.getByText(/^Did (you|your client) insure the goods for the voyage\?$/);
  if (!(await q.count().catch(() => 0))) return;
  const box = q.first().locator("xpath=..");
  if (await box.locator("button[aria-pressed=true]").count()) return;
  await box.locator("button").filter({ hasText: /^No/ }).first().click().catch(() => {});
  await p.waitForTimeout(200);
}

/**
 * A person's page that fills what a form requires before any "Sign and …" button a script presses or reads
 * (fillNeededImpl), whichever way the script reaches the button; a suite that makes its own pages hands each here.
 */
function fillOnSign(p) {
  signPages.push(p);
  // (before any "Sign and …" button a script presses or reads, what the form requires that Sila didn't read is filled as
  // its sender would: fillNeededImpl; every suite, whichever way it reaches the button)
  const signing = (l) => new Proxy(l, { get(target, prop) {
    const v = Reflect.get(target, prop, target);
    if (typeof v !== "function") return v;
    // (twice, a moment apart: Sila's reading of an upload still under way fills the form again as it ends)
    if (["click", "isDisabled", "isEnabled"].includes(prop)) return async (...a) => { await fillNeededImpl(p); await p.waitForTimeout(600); await fillNeededImpl(p); return v.apply(target, a); };
    return v.bind(target);
  } });
  // (the new-shipment form asks, under terms leaving the insurance to the buyer, whether it insured the goods: a suite
  // that doesn't answer it answers no, as nothing it checks rests on a premium; the owner's decision 19)
  const continuing = (l) => new Proxy(l, { get(target, prop) {
    const v = Reflect.get(target, prop, target);
    if (typeof v !== "function") return v;
    if (["click", "isDisabled", "isEnabled"].includes(prop)) return async (...a) => { await answerInsured(p); return v.apply(target, a); };
    return v.bind(target);
  } });
  const wrap = (role, o, x) => role !== "button" ? hooked(x) : /Sign and/.test(String(o?.name ?? "")) ? signing(x) : /Continue|Open the file/.test(String(o?.name ?? "")) ? continuing(x) : hooked(x);
  const hooked = (l) => new Proxy(l, { get(target, prop) {
    const v = Reflect.get(target, prop, target);
    if (typeof v !== "function") return v;
    if (prop === "getByRole") return (role, o) => wrap(role, o, v.call(target, role, o));
    if (["locator", "filter", "first", "last", "nth"].includes(prop)) return (...a) => hooked(v.apply(target, a));
    return v.bind(target);
  } });
  const byRole = p.getByRole.bind(p), byLocator = p.locator.bind(p);
  p.getByRole = (role, o) => wrap(role, o, byRole(role, o));
  p.locator = (...a) => hooked(byLocator(...a));
  return p;
}

/**
 * The functions this suite proves (functions.json, audit FUN-016): each done in this run through the screens by the
 * party it belongs to, read from the acts the server logged since the suite's reset. The acts are kept in out/ too.
 */
async function provedFunctions(ok, seen = new Set(), held = []) {
  const suite = path.basename(require.main?.filename ?? "", ".cjs");
  // (a function that is only seen, a list or a page to read: proved by its pages opened in this run without an error)
  for (const f of require("./functions.json").filter((x) => x.suite === suite && !x.acts?.length && x.routes?.length)) {
    const missed = f.routes.filter((r) => !seen.has(r.replace(/\/$/, "") || "/"));
    ok(missed.length === 0, `${f.id}: ${f.function}, seen on ${f.routes.join(", ")}${missed.length ? ` (not opened: ${missed.join(", ")})` : ""}`);
  }
  const mine = require("./functions.json").filter((f) => f.suite === suite && f.acts?.length);
  // (with the acts a suite kept before a step that takes their files away: the files cleared, `holdActs`)
  const now = await (await fetch(`${B}/api/test/acts`)).json().catch(() => null);
  const acts = Array.isArray(now) ? [...held, ...now] : now;
  if (!Array.isArray(acts)) return mine.length ? ok(false, `the acts this run did can't be read (${suite})`) : undefined;
  fs.writeFileSync(path.join(OUT, `acts-${suite}.json`), JSON.stringify(acts, null, 1));
  // every act the function names is done through the screens (an act is "name", by the function's party, or
  // "name@party", by another party, its other side; "a|b": either does it)
  const did = (alt, party) => { const [name, by] = alt.split("@"); return acts.some((x) => x.name === name && x.party === (by || party)); };
  for (const f of mine) {
    const missed = f.acts.filter((a) => !a.split("|").some((alt) => did(alt, f.party)));
    ok(missed.length === 0, `${f.id}: ${f.function}, done by the ${f.party} through the screens${missed.length ? ` (not done: ${missed.join(", ")})` : ""}`);
  }
}

async function start() {
  fs.mkdirSync(OUT, { recursive: true });
  // (`expectRefusal`: a refusal the script itself sets out to show, by its words)
  const out = [], errs = [], refused = [], expected = [];
  const expectRefusal = (re) => { expected.push(re); };
  const ok = (c, m) => { out.push((c ? "PASS " : "FAIL ") + m); if (process.env.TRACE) console.error(out[out.length - 1]); return c; };
  const browser = await chromium.launch();
  /** a browser for one person: English on a laptop, or (opts) another language and screen */
  // every person's browser, for a picture of each when a run stops
  const pages = [];
  // the paths of Sila's pages opened in this run (a function that is only seen is proved by them: provedFunctions)
  const seen = new Set();
  const page = async (who, opts = {}) => {
    // (touch: a phone or a tablet as one is, its pointer coarse, so the controls take their touch size: round 2, M10)
    const c = await browser.newContext({ viewport: opts.viewport ?? (who === "Sila" ? LAPTOP : SCREEN), ...(opts.touch ? { hasTouch: true, isMobile: true } : {}) }); const p = await c.newPage();
    pages.push({ who: who ?? "page", p });
    p.on("framenavigated", (fr) => { if (fr === p.mainFrame() && fr.url().startsWith(B)) seen.add(new URL(fr.url()).pathname.replace(/\/$/, "") || "/"); });
    // AUDIT=<module>: a module handed each person's page as it opens, to keep what the person sees (the by-hand audit)
    if (process.env.AUDIT) require(process.env.AUDIT)(p, who ?? "page");
    p.on("pageerror", (e) => errs.push(`${who ?? "page"}: ${e.message}`));
    await c.addInitScript((lang) => { try { localStorage.setItem("lang", lang); } catch {} }, opts.lang ?? "en");
    // any refusal a person reads ("Not done: …", components/live.tsx) is a screen that offered what Sila won't do: the run
    // fails with its text, wherever the script was (the owner, 31 October: errors surfaced, not met by people)
    await c.exposeFunction("__silaRefused", (m) => { refused.push(`${who ?? "page"}: ${m}`); if (process.env.TRACE) console.error(`REFUSED ${who}: ${m}`); });
    await c.addInitScript(() => window.addEventListener("sila-problem", (e) => { const d = e.detail; window.__silaRefused?.(typeof d === "string" ? d : d?.en ?? JSON.stringify(d)); }));
    fillOnSign(p);
    return p;
  };
  const file = (name, tag = name) => { const f = path.join(OUT, name.replace(/[^\w.-]+/g, "-")); fs.writeFileSync(f, PDF(tag)); return f; };
  const main = async (p) => { await settledImpl(p); return p.locator("main").innerText(); };
  const keycloak = keycloakImpl, signHere = signHereImpl;
  // (each link's code as its addressee reads it, from what Sila e-mailed it: the importer's own view never holds another
  // party's, audit KSEC-06; filled in for the links the page's company sent or received, as the suites read them)
  const withLinks = (j) => withLinksImpl(B, j);
  const state = async (p) => withLinks(await (await p.request.get(`${B}/api/state`, { headers: p.link ? { "x-sila-link": p.link } : {} })).json());
  const until = async (p, f, ms = 15000) => { const end = Date.now() + ms; let last; while (Date.now() < end) { last = await state(p); if (last && f(last)) return last; await p.waitForTimeout(400); } return last; };
  /** the broker takes on a shipment its client asked it to clear, from its requests (nothing when it isn't asked) */
  const takeShipment = async (brk, fileId) => {
    const s = await until(brk, (st) => (st.asked ?? []).some((x) => x.id === fileId) || st.shipments.some((x) => x.id === fileId && x.broker), 20000);
    if (!(s?.asked ?? []).some((x) => x.id === fileId && x.askedAt)) return false;
    await brk.goto(`${B}/broker/requests/`); await brk.waitForTimeout(1500);
    await onPagesImpl(brk, fileId);
    await brk.locator("li").filter({ hasText: fileId }).getByRole("button", { name: /^Accept$/ }).click(); await brk.waitForTimeout(1200);
    return !!(await until(brk, (st) => st.shipments.some((x) => x.id === fileId && x.broker)))?.shipments.some((x) => x.id === fileId && x.broker);
  };
  /** the link in the last e-mail to an address: an account's mail carries it as data, a request's in its text */
  // (the e-mail goes out once the server's own work on the act is done, the registration's screening among it: waited for)
  // the newest e-mail's link to an address; `not`: a link already read there, so an e-mail still on its way isn't
  // mistaken for the one before it (run 377: the supplier's request link read as its account invitation)
  const mailTo = async (to, not) => {
    for (let i = 0; i < 40; i++) {
      const m = (await (await fetch(`${B}/api/test/mail?to=${encodeURIComponent(to)}`)).json())?.payload;
      const url = m?.data?.url ?? m?.rendered?.text?.match(/https?:\/\/\S+/)?.[0];
      if (url && url !== not) return url;
      await new Promise((r) => setTimeout(r, 500));
    }
    return undefined;
  };
  /** the link in the newest e-mail to an address now, without waiting */
  const lastMailUrl = async (to) => { const m = (await (await fetch(`${B}/api/test/mail?to=${encodeURIComponent(to)}`)).json())?.payload; return m?.data?.url ?? m?.rendered?.text?.match(/https?:\/\/\S+/)?.[0]; };
  const local = (url) => (url ?? "").replace(/^https?:\/\/[^/]+/, B);
  const signIn = signInImpl;
  /** accept the invitation e-mailed to `email`, set a password, sign in at Keycloak, land in `home` */
  const accept = async (email, pw, home) => {
    const p = await page(email);
    await p.goto(local(await mailTo(email))); await p.waitForTimeout(1200);
    await p.fill("#password", pw); await p.fill("#again", pw);
    // (the Terms, accepted on the invitation as on a registration: audit run 2 t1-12)
    await p.check("#gtc-accept"); await p.getByRole("button", { name: /^Accept$/ }).click();
    await keycloak(p, email, pw);
    await p.waitForURL(home, { timeout: 20000 }); await p.waitForTimeout(800);
    return p;
  };
  /** register a company through /register, confirm the e-mail, sign in at Keycloak, land in its workspace */
  const register = async (kind, f) => {
    const p = await page(f.personEmail);
    await p.goto(`${B}/register/`); await p.waitForTimeout(800);
    await p.getByRole("button", { name: kind }).click();
    await p.fill("#r-name", f.name); await p.fill("#r-cr", f.cr); await p.fill("#r-city", f.city); await p.fill("#r-email", f.email);
    if (f.licence) await p.fill("#r-licence", f.licence);
    // a trading company's code in Kuwait Customs' system
    if (await p.locator("#r-customsCode").count()) await p.fill("#r-customsCode", f.customsCode ?? `1${f.cr.replace(/\D/g, "").slice(-5)}`);
    await p.fill("#r-person", f.person); await p.fill("#r-role", f.role); await p.fill("#r-personEmail", f.personEmail);
    await p.fill("#r-pw", f.pw); await p.fill("#r-pw2", f.pw);
    await p.check("#gtc-accept"); await p.getByRole("button", { name: /Register and start/ }).click(); await p.waitForTimeout(1500);
    await p.goto(local(await mailTo(f.personEmail)));
    await keycloak(p, f.personEmail, f.pw);
    await p.waitForURL((u) => !/\/realms\/|verify-email/.test(u.toString()), { timeout: 20000 }); await p.waitForTimeout(2000);
    return p;
  };
  /** registering's second step: every paper the workspace asks for, each uploaded and signed */
  const papers = async (p, pw, base, nums = {}) => {
    await p.goto(`${B}${base}/`); await p.waitForTimeout(1500);
    // (a number only where the paper carries one: its statement of legal address has none, Customs Instruction 28/2020)
    let n = 0, numbered = 0;
    for (let i = 0; i < 6; i++) {
      const up = p.locator("main").getByRole("button", { name: /^Add$/ });
      if (!(await up.count())) break;
      await up.first().click(); await p.waitForTimeout(400);
      await p.locator("input[type=file]").first().setInputFiles(file(`paper-${base.slice(1)}-${i}.pdf`)); await p.waitForTimeout(1500);
      // the form starts empty: the paper's own number, the registration's and the licence's as the company registered them
      await p.getByRole("button", { name: /^Sign and add$/ }).waitFor();
      if (await p.locator("#e-number").count()) { await p.fill("#e-number", [nums.cr, nums.licence][numbered] ?? `P-${base.slice(1)}-${numbered}`); numbered++; }
      if (await p.locator("#e-validUntil").count()) await p.fill("#e-validUntil", "2027-06-30");
      await p.getByRole("button", { name: /^Sign and add$/ }).click(); await p.waitForTimeout(400);
      await signHere(p, pw); await p.waitForTimeout(1500); n++;
    }
    return n;
  };
  /**
   * A party the file's eBL passes through registers from its link before it acts (policy: mustRegister): its link
   * shows nothing to upload until then. Sila e-mails the company's contact; the account is set up from that e-mail,
   * and the page is signed in as the company, on the link.
   */
  const registerOnLink = async (p, token, name, pw, email, who = "the party") => {
    p.link = token; await p.goto("about:blank"); await p.goto(`${B}/request/?t=${token}`); await p.waitForTimeout(1800);
    // (a supplier answers the buyer's order first: what the link asks of it comes once it accepts)
    await acceptOrderImpl(p);
    const text = await p.locator("main").innerText();
    ok(/Register for the electronic bill of lading/.test(text) && (await p.getByRole("button", { name: /^Register$/ }).count()) === 1 && !(await p.getByRole("button", { name: "Create my account" }).count()),
      `${who}'s link asks it once to register for the eBL, before it issues, holds or passes it (${text.split("\n").slice(0, 40).join(" / ")})`);
    // (below the step the link leads with: the setup never stands above what is asked of the party)
    const reg = text.indexOf("Register for the electronic bill of lading"), lead = text.search(/Your turn|Waiting for|Asked of you/);
    ok(lead < 0 || lead < reg, `${who}'s eBL registration stands below what its link leads with`);
    await p.getByLabel("Your name").fill(name);
    const was = await lastMailUrl(email);
    await p.check("#gtc-accept"); await p.getByRole("button", { name: /^Register$/ }).click(); await p.waitForTimeout(2000);
    ok(/Check your e-mail/.test(await p.locator("main").innerText()), `${who} registers from its link; Sila e-mails its contact`);
    await p.goto(local(await mailTo(email, was))); await p.waitForTimeout(1200);
    if (await p.locator("#password").count()) { await p.fill("#password", pw); await p.fill("#again", pw); }
    // (the Terms, accepted on the invitation as on a registration: audit run 2 t1-12)
    await p.check("#gtc-accept"); await p.getByRole("button", { name: /^Accept$/ }).click();
    await keycloak(p, email, pw); await p.waitForURL(/\/trade\//, { timeout: 20000 }); await p.waitForTimeout(800);
    // its link now opens the file in its account, at its seat (a bank keeps its link)
    await p.goto(`${B}/request/?t=${token}`); await p.waitForURL(/\/trade\/shipment\//, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(1800);
    return p;
  };
  /** the line or its agent accepts an eBL surrendered to it for delivery, signed: the delivery order is then its to issue */
  const acceptSurrender = async (p, token, pw) => {
    await p.goto("about:blank"); await p.goto(`${B}/request/?t=${token}`); await p.waitForTimeout(1800);
    const b = p.getByRole("button", { name: /^Accept the surrender$/ });
    await b.first().waitFor({ timeout: 10000 }).catch(() => {});
    if (!(await b.count())) return false;
    await b.first().click(); await p.waitForTimeout(400); await signHere(p, pw, "Sign and send"); await p.waitForTimeout(1500);
    return true;
  };
  /** open an item on a request link and choose its file; false when the link doesn't offer it */
  // (`tag`: what sets this PDF apart from another of the same document, as two invoices are: one PDF sent on two files
  // fails the check that each consignment's documents are on no other file, GCC Common Customs Law Art. 27)
  const openOnLink = async (p, token, name, tag = name) => {
    p.link = token; await p.goto("about:blank"); await p.goto(`${B}/request/?t=${token}`); await p.waitForTimeout(1800);
    await acceptOrderImpl(p);
    const row = await docButton(p, name);
    if (!(await row.count())) return false;
    await row.first().click(); await p.waitForTimeout(500);
    await p.locator("input[type=file]").first().setInputFiles(file(`${tag}.pdf`, tag)); await p.waitForTimeout(1500);
    return true;
  };
  /** the form's sign button: signs and sends, or says why it can't */
  /** the seller's bank, where the document asks it and the suite left it empty (the commercial invoice on open account,
   * the proforma paid in advance or under a credit: asksBank in components/sila/entry.tsx): its bank as its invoices state it */
  const bankIfAsked = async (p) => {
    for (const [id, v] of [["#e-payBank", "Bank of China, Zhongshan Branch"], ["#e-payBic", "BKCHCNBJ45A"], ["#e-payAccount", "7182 5560 3301 4497"]])
      if (await p.locator(id).count() && !(await p.locator(id).inputValue())) await p.fill(id, v);
  };
  const send = async (p, secret, what, button = /Sign and (send into the file|add)/) => {
    await bankIfAsked(p);
    await fillNeededImpl(p);
    const b = p.getByRole("button", { name: button });
    if (await b.isDisabled()) return ok(false, `${what}: can't be signed: ${(await p.locator("[role=dialog]").innerText()).split("\n").slice(-4).join(" / ")}`);
    await b.click(); await p.waitForTimeout(400);
    await signHere(p, secret);
    return true;
  };
  /** A body's exemption letter, uploaded from the exemption's own dialog: the exemption takes its number and day (audit
   * 228 KCF-01). The file, its number and day, signed. */
  const exemptionLetter = async (p, secret, number, date) => {
    await p.getByRole("dialog").getByRole("button", { name: /^Upload it$/ }).click(); await p.waitForTimeout(500);
    await p.locator("[role=dialog] input[type=file]").last().setInputFiles(file(`exemption-${number}.pdf`, `Exemption letter ${number}`)); await p.waitForTimeout(1500);
    await p.fill("#e-number", number);
    if (await p.locator("#e-date").count()) await p.fill("#e-date", date);
    return send(p, secret, "the exemption letter", /^Review and sign$/);
  };
  /**
   * The deal first (TRADE-FLOWS S3): the seller's proforma invoice from its link, with the bank it is paid through. Under
   * a collection or on open account it is all the seller is asked for until it is in; its shipping documents follow, and
   * the importer's forwarder is asked then. `secret`: the name typed on a link, a password in a seat.
   */
  const proformaOnLink = async (p, token, secret, { number, currency = "USD", desc, hs, qty, unitPrice, origin, bank, bic, account }) => {
    if (!(await openOnLink(p, token, "Proforma invoice"))) return ok(false, `the link has no proforma invoice to send: ${(await main(p)).split("\n").slice(0, 20).join(" / ")}`);
    await p.fill("#e-number", number); await p.fill("#e-date", day(-3)); await p.selectOption("#e-currency", currency);
    await p.fill("#l0-desc", desc); if (await p.locator("#l0-hs").count()) await p.fill("#l0-hs", hs); await p.fill("#l0-qty", String(qty)); await p.fill("#l0-unitPrice", String(unitPrice));
    if (await p.locator("#l0-origin").count()) await p.locator("#l0-origin").selectOption(origin).catch(() => p.fill("#l0-origin", origin));
    // (the seller's bank only where money moves on the proforma: paid in advance, or under a credit; then all three)
    if (await p.locator("#e-payBank").count()) {
      await p.fill("#e-payBank", bank); await p.fill("#e-payBic", bic);
      await p.fill("#e-payAccount", account ?? "6222 0210 0112 3456 789");
    }
    return ok(await send(p, secret, "the proforma invoice"), "the supplier sends its proforma invoice first, signed");
  };
  /**
   * Under terms that leave the freight to the buyer (EXW, FCA, FAS, FOB) the freight is part of the customs value: the
   * forwarder (the importer, with none) sends its freight invoice. `secret`: the name typed on a link, a password in a seat.
   */
  const freightOnLink = async (p, token, secret, { number, issuer, currency, total }) => {
    if (!(await openOnLink(p, token, "Freight invoice"))) return ok(false, `the link has no freight invoice to send: ${(await main(p)).split("\n").slice(0, 30).join(" / ")}`);
    await p.fill("#e-number", number);
    if (await p.locator("#e-issuingBody").count()) await p.fill("#e-issuingBody", issuer);
    if (await p.locator("#e-date").count()) await p.fill("#e-date", day(0));
    await p.selectOption("#e-currency", currency); await p.fill("#e-total", String(total));
    return ok(await send(p, secret, "Freight invoice"), "the forwarder sends its freight invoice, signed: the freight is part of the customs value");
  };
  /**
   * A foreign supplier verifies its company once, from its link or its workspace's settings (`where`): its registry
   * extract, who signs for it, and the account its invoices are paid to with its bank's letter, signed (`secret`: the
   * name typed on a link, the password in a seat).
   */
  const giveChecklist = async (p, where, secret, d) => {
    await p.goto("about:blank"); await p.goto(`${B}${where}`); await p.waitForTimeout(1800);
    // (only offered, it is beside its own work under "More options": SIM-S2-001)
    await moreOptions(p);
    // (asked of it, a card; only offered, one line under its own work: party-cards.ts verifyCard)
    const give = p.getByRole("button", { name: /^(Give the details|Verify your company)$/ });
    // (the card comes below what the file asks of the company: it is there once the whole page is)
    await give.first().waitFor({ timeout: 15000 }).catch(() => {});
    if (!(await give.count())) return ok(false, `${d.signatory}'s company isn't asked for its details: ${(await main(p)).split("\n").slice(0, 30).join(" / ")}`);
    await give.first().click(); await p.waitForTimeout(400);
    const dlg = p.getByRole("dialog");
    await dlg.locator("input[type=file]").nth(0).setInputFiles(d.extract ?? file(`extract-${d.registryNo}.pdf`)); await p.waitForTimeout(1500);
    await p.fill("#vc-no", d.registryNo); await p.fill("#vc-auth", d.authority); await p.fill("#vc-issued", d.issued);
    await p.fill("#vc-sig", d.signatory); await p.fill("#vc-title", d.title);
    await p.fill("#vc-iban", d.iban); await p.fill("#vc-bank", d.bank);
    await dlg.locator("input[type=file]").nth(1).setInputFiles(d.letter ?? file(`letter-${d.registryNo}.pdf`)); await p.waitForTimeout(1500);
    return send(p, secret, "the company's details", /^Review and sign$/);
  };
  /**
   * Sila's reviewer verifies a company's application from the queue, with a note (a finding that weighs high takes
   * one); a supplier with what its registry extract shows it does (`activity`: maker or trader).
   */
  const verifyApp = async (adm, name, note, activity) => {
    // (an application reaches the queue once Sila's checks on it have run, moments after it is given: looked for again)
    for (let i = 0; i < 10; i++) {
      await adm.goto("about:blank"); await adm.goto(`${B}/admin/verifications/`); await adm.waitForTimeout(1500);
      await onPagesImpl(adm, name);
      if (await adm.getByText(name, { exact: true }).count()) break;
      await adm.waitForTimeout(6000);
    }
    const card = adm.getByText(name, { exact: true }).first().locator("xpath=ancestor::*[.//button[normalize-space()='Verify']][1]");
    const v = card.getByRole("button", { name: "Verify", exact: true });
    if (!(await v.count())) return ok(false, `Sila has no ${name} to verify: ${(await main(adm)).split("\n").slice(0, 30).join(" / ")}`);
    // each paper checked with its issuer first, as the reviewer does by hand
    for (let i = 0; i < 12 && await card.getByRole("button", { name: "Checked with the issuer" }).count(); i++) { await card.getByRole("button", { name: "Checked with the issuer" }).first().click(); await adm.waitForTimeout(1200); }
    await v.click(); await adm.waitForTimeout(300);
    if (activity) await adm.selectOption("#v-activity", activity);
    await adm.getByRole("dialog").locator("textarea").fill(note);
    await adm.getByRole("dialog").getByRole("button", { name: "Verify", exact: true }).click(); await adm.waitForTimeout(1200);
    return true;
  };
  /**
   * The importer sends what came in on (docs/adr/0014): Documents, "Send documents", then Send; each document goes to
   * the parties that use it. Nothing waiting: nothing to send.
   */
  // eslint-disable-next-line no-unused-vars
  const release = async (p, pw, fileId, parties = []) => {
    await p.goto("about:blank"); await p.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await p.waitForTimeout(1800);
    const open = p.getByRole("button", { name: /^Send documents$/ }).first();
    if (!(await open.count())) return true;
    await open.click(); await p.getByRole("dialog").waitFor(); await p.waitForTimeout(1200);
    const dlg = p.getByRole("dialog");
    const next = dlg.getByRole("button", { name: /^Send$/ });
    if (await next.isDisabled()) { await dlg.getByRole("button", { name: /^Cancel$/ }).click(); return true; }
    await next.click(); await p.waitForTimeout(1500);
    return true;
  };
  /**
   * The importer sends the file to its bank (docs/ADR: a bank works through its link): on the file's documents,
   * "Send" on the bank card (or "Send more" for one already sent to), the bank named by e-mail the first time, what
   * to ask it for and what to share, then the importer's signature.
   */
  // a bank not on Sila isn't e-mailed by Sila: whoever named it (the importer, or the seller its own bank) sends it the
  // link to the file the way they already talk. The link, as the file shows it to them
  const bankLink = async (p, fileId, email) => {
    for (let i = 0; i < 20; i++) {
      const st = await state(p);
      const r = [...(st.requests ?? [])].reverse().find((x) => x.shipment === fileId && x.state === "open" && st.orgs[x.to]?.kind === "bank" && (!st.orgs[x.to].email || st.orgs[x.to].email.toLowerCase() === email.toLowerCase()));
      if (r?.token) return `${B}/request/?t=${r.token}`;
      await p.waitForTimeout(500);
    }
    return undefined;
  };
  const shareWithBank = async (p, pw, fileId, { name, email, ask = [], share = [], again = false, nameOnly = false }) => {
    await p.goto("about:blank"); await p.goto(`${B}/trade/shipment/?id=${fileId}#documents`); await p.waitForTimeout(1800);
    const exact = (x) => new RegExp(`^${x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);
    // paid through the banks with no bank named yet: the importer names it first (a credit's dialog to send follows)
    const naming = again ? null : p.locator("#bank").getByRole("button", { name: /^Name your bank$/ }).first();
    let named = false;
    if (naming && (await naming.count())) {
      await naming.click(); await p.waitForTimeout(500);
      const nd = p.getByRole("dialog");
      if (await nd.locator("#nb-which").count()) await nd.locator("#nb-which").selectOption("__new");
      if (await nd.locator("#nb-name option").filter({ hasText: exact(name) }).count()) await nd.locator("#nb-name").selectOption({ label: name }); else await nd.locator("#nb-name").selectOption({ index: 1 });
      await nd.locator("#nb-email").fill(email);
      const nameIt = nd.getByRole("button", { name: /^Name (it and ask for the credit|the bank)$/ });
      // under a credit still to come, naming the bank asks it for the credit in the same act
      const asking = /ask for the credit/.test(await nameIt.innerText());
      await nameIt.click(); await p.waitForTimeout(1500);
      named = true;
      if (asking && !share.length && ask.every((x) => x === "Letter of credit")) return true;
      // a collection's bank: named, it has its link; the documents reach it as they come in
      if (nameOnly) { if (await p.getByRole("dialog").count()) await p.keyboard.press("Escape"); return true; }
      if (!(await p.getByRole("dialog").count())) { const send = p.locator("#bank").getByRole("button", { name: /^Send$/ }).first(); if (await send.count()) { await send.click(); await p.waitForTimeout(500); } }
    } else {
      const open = p.locator("#bank").getByRole("button", { name: again ? /^Send more$/ : /^Send$/ }).first();
      if (!(await open.count())) return ok(false, `share with the bank on ${fileId}: no way to (${(await main(p)).slice(0, 200)})`);
      await open.click(); await p.waitForTimeout(500);
    }
    const dlg = p.getByRole("dialog");
    if (!(await dlg.count())) return ok(false, `share with the bank on ${fileId}: no dialog to send (${(await main(p)).slice(0, 200)})`);
    if (!again && !named && (await dlg.locator("#bs-name").count())) {
      if (await dlg.locator("#bs-which").count()) await dlg.locator("#bs-which").selectOption("__new");
      // the bank is one licensed in Kuwait, picked from the list; a made-up name falls back to the first listed
      const listed = await dlg.locator("#bs-name option").filter({ hasText: exact(name) }).count();
      if (listed) await dlg.locator("#bs-name").selectOption({ label: name }); else await dlg.locator("#bs-name").selectOption({ index: 1 });
      await dlg.locator("#bs-email").fill(email);
    }
    for (const box of await dlg.locator("input[type=checkbox]").all()) {
      const text = (await box.locator("xpath=ancestor::label[1]").innerText()).trim();
      const want = ask.some((x) => text.startsWith(x)) || share.some((x) => text.startsWith(x));
      if (want !== (await box.isChecked())) await box.setChecked(want);
    }
    const next = dlg.getByRole("button", { name: /^Send$/ });
    if (await next.isDisabled()) return ok(false, `share with the bank on ${fileId}: nothing to share (${(await dlg.innerText()).split("\n").slice(0, 12).join(" / ")})`);
    await next.click(); await p.waitForTimeout(1500);
    return true;
  };
  /** the bank uploads the letter of credit from its link, stating what the credit says */
  const creditOnLink = async (p, token, signer, c) => {
    if (!(await openOnLink(p, token, "Letter of credit"))) return ok(false, "the bank's link asks for no letter of credit");
    await p.fill("#e-number", c.number); await p.fill("#e-date", c.date);
    await p.fill("#e-issuingBody", c.bank);
    await p.selectOption("#e-currency", c.currency);
    await p.fill("#e-total", String(c.amount));
    await p.fill("#e-latestShipment", c.latest); await p.fill("#e-validUntil", c.expiry);
    // (a document beyond the usual ones, a packing list or a certificate of origin a credit calls for besides the
    // detailed invoice, is under "Other documents")
    for (const name of c.calls) {
      const box = p.locator("fieldset label", { hasText: name }).first().locator("input");
      if (!(await box.count()) && (await p.getByRole("button", { name: /^Other documents$/ }).count())) await p.getByRole("button", { name: /^Other documents$/ }).click();
      await box.check();
    }
    return send(p, signer, "the letter of credit");
  };
  /** a calendar day in Kuwait, n days from today (dates on Sila are Kuwait's) */
  // (from the run's start: a run across midnight keeps its dates together)
  const day = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date(T0 + n * 864e5));
  let held = [];
  /** the acts done so far, kept for the proof before a step that takes their files away (clearing every file, a reset) */
  const holdActs = async () => { held = [...held, ...await (await fetch(`${B}/api/test/acts`)).json()]; };
  const finish = async () => {
    ok(errs.length === 0, `no page errors ${errs.slice(0, 3).join(" | ")}`);
    await provedFunctions(ok, seen, held);
    const unexpected = refused.filter((m) => !expected.some((re) => re.test(m)));
    ok(unexpected.length === 0, `nobody read "Not done" ${unexpected.slice(0, 5).join(" | ")}`);
    console.log(out.join("\n"));
    await browser.close();
  };
  /**
   * The declaration filed in the customs system, recorded by the broker with its temporary number (once: optional, nothing
   * waits on it), then the goods marked released by the importer, its goods and its file to close (the owner, 6 November).
   */
  const filed = async (brk, fileId, no, imp) => {
    await brk.goto(`${B}/broker/declaration/?id=${fileId}`); await brk.waitForTimeout(1800);
    if (!(await brk.locator("#filed-no").count())) return;
    await brk.fill("#filed-no", no);
    await brk.getByRole("button", { name: "Record as filed" }).click(); await brk.waitForTimeout(1500);
    const st = await until(brk, (s) => s.shipments.find((x) => x.id === fileId)?.declaration.state === "filed");
    ok(st?.shipments.find((x) => x.id === fileId)?.declaration.state === "filed", `the broker files the declaration in the customs system and records its number (${no})`);
    // nothing else after the filing (no body's decision, no gate pass: MVP-PLAN §1) but the release, which closes the file
    const sheet = await main(brk);
    ok(!/To the goods free to sell|After the filing|Record what the customs system shows|Gate pass/.test(sheet), "nothing follows the filing on the sheet but the release");
    // (a client off Sila: its broker marks it, in its client's place, broker-clients.cjs)
    { const btn = (await brk.getByRole("button", { name: /^Mark as released$/ }).count()) > 0;
      ok(btn ? !/the importer marks it/i.test(sheet) : /the importer marks it|you mark it, in your client's place/i.test(sheet), "the broker's sheet leaves the release to whoever holds the importer's seat"); }
    if (!imp) return;
    await imp.goto(`${B}/trade/shipment/?id=${fileId}`); await imp.waitForTimeout(1800);
    const rel = imp.getByRole("button", { name: /^Mark as released$/ });
    ok(await rel.count() > 0, "the importer's step: mark the goods released once customs releases them");
    if (await rel.count()) {
      await rel.first().click(); await imp.waitForTimeout(600);
      // (confirmed: the day customs released them, and its reference where the importer has it; the owner, 6 November)
      const dlg = imp.getByRole("dialog");
      ok(/Only once customs has released the goods/.test(await dlg.innerText().catch(() => "")), "marking it released asks to confirm, with the day customs released them");
      await dlg.locator("#rel-ref").fill(`REL-${no}`);
      await dlg.getByRole("button", { name: /^Mark as released$/ }).click(); await imp.waitForTimeout(1200);
    }
    const done = await until(imp, (s) => !!s.shipments.find((x) => x.id === fileId)?.declaration.release);
    ok(!!done?.shipments.find((x) => x.id === fileId)?.declaration.release, "the importer marks its goods released by customs: the file closes on it");
  };
  return { docButton, moreOptions, holdActs, bankIfAsked, exemptionLetter, B, OUT, out, ok, errs, expectRefusal, browser, pages, page, file, main, onPages: onPagesImpl, keycloak, signHere, state, until, takeShipment, filed, mailTo, bankLink, local, signIn, accept, register, registerOnLink, acceptSurrender, papers, openOnLink, send, proformaOnLink, freightOnLink, giveChecklist, verifyApp, release, setDates: setDatesImpl, shareWithBank, creditOnLink, day, finish, pickGoods: pickGoodsImpl, pickPlace: pickPlaceImpl, pickPort: pickPortImpl, blPort: blPortImpl, acceptOrder: acceptOrderImpl, certifyOrigin: certifyOriginImpl };
}

/**
 * A list in pages (components/sila/pages.tsx) turned to the page that shows the row holding `text`, as a person pages
 * through it from the first; that row (none when no page has it).
 */
async function onPagesImpl(p, text) {
  const row = () => p.locator("[data-row]").filter({ hasText: text });
  if (await row().count()) return row();
  const turn = async (name) => {
    const b = p.locator(`nav button[aria-label="${name}"]:not([disabled])`).first();
    if (!(await b.count())) return false;
    await b.click(); await p.waitForTimeout(300); return true;
  };
  for (let i = 0; i < 50 && await turn("Previous page"); i++);
  for (let i = 0; i < 50 && !(await row().count()) && await turn("Next page"); i++);
  return row();
}

/**
 * The importer adds its brokerage by the brokerage's e-mail alone on its partners page: its appointment opens to be
 * signed (the caller signs it); one on Sila is asked at once, one that isn't is invited and asked once it registers.
 * The address is the one the importer knows, typed: Sila gives no company another's e-mail before they deal with each
 * other (projection.ts listed; audit run 2 t5-05).
 */
async function addBrokerImpl(p, base, email) {
  await p.goto(`${base}/trade/partners/`); await p.waitForTimeout(1500);
  await p.getByRole("button", { name: /^Add (your|another) broker by its e-mail$/ }).click();
  await p.fill("#ib-email", email);
  await p.getByRole("button", { name: "Add the broker" }).click(); await p.waitForTimeout(400);
}

/**
 * What a page's layout gets wrong, read in the browser: an element fixed to the screen inside one that places and clips
 * it instead (a transform, a filter or a frosted backdrop: a panel opened inside a card), text cut by a box too narrow
 * for it, and a control or heading past the screen's edge.
 */
/**
 * How far a page scrolls sideways once every text it cuts short holds a long company name (Kuwait's run long: "… General
 * Trading and Contracting Co. W.L.L."). The suites' names are short, which hid that a long one widened eight pages on a
 * phone (a first-time run in Arabic, 7 November). The page's text is changed: the next step loads a page.
 */
async function longNameWidth(p) {
  await p.evaluate(() => {
    for (const e of document.querySelectorAll("body *")) if (getComputedStyle(e).textOverflow === "ellipsis" && e.getClientRects().length) e.textContent = `${e.textContent ?? ""} Very Long Company Name General Trading and Contracting Co. W.L.L.`;
  });
  await p.waitForTimeout(100);
  // (how far, and the outermost thing past the screen's edge, to say where)
  return p.evaluate(() => {
    const W = document.documentElement.clientWidth, px = document.documentElement.scrollWidth - W;
    if (px <= 1) return { px, where: "" };
    // (the side menu, closed, waits past the edge on a phone: not what widens the page)
    const past = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1) && getComputedStyle(e).position !== "fixed" && !e.closest("aside"); });
    const top = past.find((e) => !past.includes(e.parentElement));
    return { px, where: top ? `${top.tagName.toLowerCase()}.${String(top.className).split(" ").slice(0, 4).join(".")} "${(top.innerText || "").replace(/\s+/g, " ").slice(0, 40)}"` : "" };
  });
}

/**
 * In Arabic, a Latin company name whose full stop the line moved to its far side (".Brightway Housewares Co., Ltd" on a
 * broker's request, 7 November): a name ending in a stop, followed in the same text by a middle dot or an Arabic comma, and not
 * set apart as one unit (i18n.ts isolateNames ends it with an isolate, so the stop stays at its end).
 */
async function strandedStops(p) {
  return p.evaluate(() => {
    const out = [], w = document.createTreeWalker(document.querySelector("main") ?? document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement;
      if (!el || getComputedStyle(el).direction !== "rtl" || !el.getClientRects().length) continue;
      // (before a middle dot or an Arabic comma, where no sentence ends: a sentence's own stop after a name is placed right)
      const m = /([A-Za-z][\w&'(),\- ]{0,40}[A-Za-z]\.)\s*(?=[·،])/.exec(n.textContent || "");
      if (m) out.push(`a Latin name's full stop is moved to its far side: "${m[1].slice(-40)}"`);
    }
    return [...new Set(out)];
  });
}

async function layoutProblemsImpl(p) {
  return p.evaluate(() => {
    const out = [];
    const tag = (el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ").slice(0, 3).join(".")}`;
    const holder = (el) => {
      for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
        const c = getComputedStyle(n);
        if (c.transform !== "none" || c.filter !== "none" || (c.backdropFilter && c.backdropFilter !== "none") || c.perspective !== "none"
          || /paint|layout|strict|content/.test(c.contain) || /transform|filter|perspective/.test(c.willChange)) return n;
      }
      return null;
    };
    // (one placed by a bar across the top of the screen, the sticky header, is placed as on the screen)
    const W = window.innerWidth;
    const screenWide = (n) => { const r = n.getBoundingClientRect(); return Math.abs(r.top) < 1 && Math.abs(r.left) < 1 && Math.abs(r.width - W) < 2; };
    for (const el of document.querySelectorAll("body *")) {
      if (getComputedStyle(el).position !== "fixed" || !el.getClientRects().length) continue;
      const h = holder(el);
      if (h && !screenWide(h)) out.push(`${tag(el)}, fixed, is placed by ${tag(h)}`);
    }
    for (const el of document.querySelectorAll("main *")) {
      const c = getComputedStyle(el);
      // (text kept for screen readers only is cut to a pixel on purpose)
      if (!el.getClientRects().length || c.textOverflow === "ellipsis" || c.overflowX !== "hidden" || el.clientWidth <= 1) continue;
      if (el.scrollWidth > el.clientWidth + 2) out.push(`${tag(el)} cuts its text (${el.scrollWidth}px in ${el.clientWidth}px): ${el.innerText.replace(/\s+/g, " ").slice(0, 60)}`);
    }
    // an English text cut short in a box that runs right to left loses its start, not its end: it gives itself its own
    // direction (dir="auto", or unicode-bidi: plaintext, as every .truncate has)
    for (const el of document.querySelectorAll("main *")) {
      const c = getComputedStyle(el);
      // (unicode-bidi: plaintext gives the text its own direction, as dir="auto" does: globals.css .truncate)
      if (c.textOverflow !== "ellipsis" || c.direction !== "rtl" || c.unicodeBidi === "plaintext" || !el.getClientRects().length || el.scrollWidth <= el.clientWidth + 2) continue;
      const text = el.innerText.replace(/\s+/g, " ").trim();
      if (/[A-Za-z]/.test(text) && !/[\u0600-\u06FF]/.test(text)) out.push(`${tag(el)} cuts the start of its English text on an Arabic page: ${text.slice(0, 60)}`);
    }
    // (a row that scrolls sideways, such as the tabs, holds what is past the edge on purpose)
    const scrolls = (el) => { for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) if (/auto|scroll/.test(getComputedStyle(n).overflowX)) return true; return false; };
    for (const el of document.querySelectorAll("main button, main a, main input, main select, main h1, main h2, main h3")) {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > W + 1 || r.left < -1) && !scrolls(el)) out.push(`${el.tagName.toLowerCase()} past the screen's edge: ${(el.innerText || el.value || "").replace(/\s+/g, " ").slice(0, 50)}`);
    }
    return [...new Set(out)];
  });
}

/**
 * The button that sends an asked document on a page: its own row's, or, where the page's lead asks for that document
 * now, the lead's (its row is listed without a second button for the one act: FL-07).
 */
/** Opens a page's "More options", where the offers beside the party's work are folded (SIM-S2-001), if it is shut. */
const moreOptions = async (p) => {
  const shut = p.locator("details:not([open]) > summary").filter({ hasText: /^More options$/ });
  if (await shut.count()) { await shut.first().click(); await p.waitForTimeout(300); }
};
const docButton = async (p, name, labels = /^(Upload|Send a correction|Fix)$/) => {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // (the row of that document by its own name, not another's that starts with it: "Commercial invoice", never
  // "Commercial invoice 2"; by its title line, the innermost item: another row's text may name it, the freight invoice's "once the
  // road consignment note (CMR) is in", and an outer item holds several rows)
  const at = await p.locator("li").evaluateAll((els, [esc]) => {
    const title = (el) => (el.innerText || "").split("\n").map((l) => l.trim()).find(Boolean) ?? "";
    const all = els.map((el, i) => ({ i, t: title(el), el }));
    const exact = all.filter((x) => new RegExp(`^${esc}(?!\\s*\\d)`).test(x.t)), loose = all.filter((x) => new RegExp(`\\b${esc}(?!\\s*\\d)`, "i").test(x.t));
    // (else, as before, the innermost item whose text has it anywhere)
    const has = (el) => (el.innerText || "").toLowerCase().includes(esc.replace(/\\(.)/g, "$1").toLowerCase());
    const any = all.filter((x) => has(x.el) && ![...x.el.querySelectorAll("li")].some(has));
    return (exact.length ? exact : loose.length ? loose : any).map((x) => x.i);
  }, [esc]);
  const row = at.length ? p.locator("li").nth(at[0]) : p.locator("li").filter({ hasText: /^$^/ }), own = row.getByRole("button", { name: labels });
  if ((await own.count()) || !(await row.count())) return own;
  // (only where the lead names that document, by its own sentence at the start of a line: "Send your commercial invoice",
  // "Correct the commercial invoice", never "Waiting for X to send the air waybill"; a row also goes without a button while
  // it can't be sent yet, or once sent)
  const lead = p.getByLabel("Next step").first();
  if (!(await lead.count())) return own;
  const text = (await lead.innerText()).split("\n").map((l) => l.trim());
  if (!text.some((l) => new RegExp(`^(Send|Issue|Upload|Give|Correct)\\b.*\\b${esc}(?!\\s*\\d)`, "i").test(l))) return own;
  // (the lead's own button, whatever it is labelled: "Submit", "Issue it"; never its "What it needs")
  return lead.getByRole("button").filter({ hasNotText: /^What it needs$/ });
};
/**
 * The controls a finger can't hit on a touch screen (WCAG 2.2, 2.5.8): under 24 px either way, its reach counted (the
 * shared reach class widens a small box's by its ::after) and a checkbox's label with it, unless nothing else a finger
 * could hit lies within the 24 px around it (2.5.8's spacing exception); a link inside a line of text is the line's (its
 * inline exception). Round 2, M10: the 44 px size each shared control carries is held per file by
 * server/test/touch-size.test.ts; this is the floor every screen keeps, as drawn.
 */
async function touchProblems(p) {
  return p.evaluate(() => {
    const sel = 'button, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="menuitem"], a[href], input:not([type="hidden"]), select, textarea, summary';
    const name = (el) => (el.getAttribute("aria-label") || el.innerText || el.getAttribute("title") || el.getAttribute("name") || el.getAttribute("placeholder") || "").replace(/\s+/g, " ").trim().slice(0, 40);
    const targets = [];
    for (const el of document.querySelectorAll(sel)) {
      if (!el.getClientRects().length || el.closest('[aria-hidden="true"], [inert]')) continue;
      const c = getComputedStyle(el);
      if (c.visibility === "hidden" || +c.opacity === 0 || c.pointerEvents === "none") continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      // (a link in a sentence: the text around it is its line's)
      if (el.tagName === "A" && c.display === "inline" && (el.parentElement?.innerText ?? "").replace(el.innerText, "").trim().length > 0) continue;
      const a = getComputedStyle(el, "::after"), reach = a.position === "absolute" && a.content !== "none";
      const l = (el.labels?.[0] ?? el.closest("label"))?.getBoundingClientRect();
      const w = Math.max(r.width, reach ? parseFloat(a.width) || 0 : 0, l?.width ?? 0), h = Math.max(r.height, reach ? parseFloat(a.height) || 0 : 0, l?.height ?? 0);
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const box = { l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2 };
      // (its 24 px zone: the box grown to 24 px each way it falls short, round its centre)
      targets.push({ el, w, h, box, zone: { l: cx - Math.max(12, w / 2), r: cx + Math.max(12, w / 2), t: cy - Math.max(12, h / 2), b: cy + Math.max(12, h / 2) } });
    }
    const meet = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
    const out = [];
    for (const x of targets) {
      if (x.w >= 24 && x.h >= 24) continue;
      // (its zone crossing another target, or another small target's zone)
      const crowded = targets.some((y) => y !== x && !y.el.contains(x.el) && !x.el.contains(y.el) && (meet(x.zone, y.box) || ((y.w < 24 || y.h < 24) && meet(x.zone, y.zone))));
      if (crowded) out.push(`${x.el.tagName.toLowerCase()} "${name(x.el)}" is ${Math.round(x.w)}x${Math.round(x.h)}px to a finger, beside another`);
    }
    return out;
  });
}

/** A page printed: no control drawn on the paper (globals.css's print rules, the shared classes' print:hidden; round 2,
 * FF-116). A word that acts inside the content (a company's name, a term's "What happens") prints as the word it is: a
 * control is what is drawn as one, with its own border or background, or a field (a tick box prints: its state is
 * content). */
async function printProblems(p) {
  await p.emulateMedia({ media: "print" });
  const out = await p.evaluate(() => {
    const drawn = (el) => { const c = getComputedStyle(el); const bg = c.backgroundColor; return parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== "none" || parseFloat(c.borderBottomWidth) > 0 && c.borderBottomStyle !== "none" || (bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent"); };
    return [...document.querySelectorAll('button, [role="button"], [role="tablist"], select, input:not([type="hidden"]), textarea')]
      .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden" && !el.closest('[aria-hidden="true"]') && !el.matches('[type="checkbox"], [type="radio"]') && (el.matches('select, input, textarea, [role="tablist"]') || drawn(el)))
      .map((el) => `prints a control: ${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.innerText || el.getAttribute("placeholder") || "").replace(/\s+/g, " ").trim().slice(0, 40)}"`);
  });
  await p.emulateMedia({ media: "screen" });
  return out;
}

/** A list shown with nothing in it: a list says it has nothing, in words, instead of drawing an empty box (round 2, M10). */
async function emptyLists(p) {
  return p.evaluate(() => [...document.querySelectorAll('main ul, main ol, main [role="list"], main tbody')]
    .filter((el) => el.getClientRects().length && el.getBoundingClientRect().height > 0 && !el.children.length)
    .map((el) => `an empty ${el.tagName.toLowerCase()} is drawn with no words (${String(el.className).split(" ").slice(0, 3).join(".")})`));
}

module.exports = { start, market: marketImpl, settled: settledImpl, withLinks: withLinksImpl, giveLicence: giveLicenceImpl, docButton, moreOptions, provedFunctions, fillOnSign, layoutProblems: layoutProblemsImpl, touchProblems, printProblems, emptyLists, longNameWidth, strandedStops, B, OUT, onPages: onPagesImpl, addBroker: addBrokerImpl, keycloak: keycloakImpl, signHere: signHereImpl, signIn: signInImpl, enrol: enrolImpl, totpOf, pickGoods: pickGoodsImpl, pickPlace: pickPlaceImpl, pickPort: pickPortImpl, blPort: blPortImpl, setDates: setDatesImpl, acceptOrder: acceptOrderImpl, certifyOrigin: certifyOriginImpl, dotted, useMailedCode };
