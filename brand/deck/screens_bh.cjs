// The two product screens of the Bahrain business plan: the same screens as assets/img/screen-*.jpg (taken on the platform
// in English), their shipments Bahraini: Khalifa Bin Salman Port and the King Fahd Causeway, Bahraini importers, the
// Standards and Metrology Directorate at the port and the Ministry of Health, a GCC origin claim (no Kuwaiti window in a
// country's plan, the owner, 18 November). Made from screens_sa.cjs; the companies are invented.
//   NODE_PATH=$(npm root -g) node screens_bh.cjs   → assets/img/screen-customs-desk-bh.jpg, screen-agency-plan-bh.jpg
const { chromium } = require("playwright"); const path = require("path");
const NAVY = "#0f1f3d", MUTED = "#5b6b82", LINE = "#dfe5ee", BLUE = "#1f5fbf", BG = "linear-gradient(180deg,#f4f7fb,#eef3f9)";
const base = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,sans-serif;color:${NAVY};background:${BG};-webkit-font-smoothing:antialiased}
.mono{font-family:"IBM Plex Mono","DejaVu Sans Mono",monospace;color:#6b7a90;font-size:13px;letter-spacing:.2px}`;
const sel = (w, t) => `<div style="width:${w}px;height:31px;border:1px solid #cfd8e4;border-radius:7px;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:14px">${t}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="${NAVY}" stroke-width="3"><path d="m6 9 6 6 6-6"/></svg></div>`;
const pill = (n, c = "#e8edf4", f = "#4a5a70") => `<span style="display:inline-block;min-width:20px;padding:1px 6px;margin-left:6px;border-radius:10px;background:${c};color:${f};font-size:12px;text-align:center">${n}</span>`;
const row = (no, goods, flag, route, date, when, signal, foot) => `<div style="padding:13px 18px;border-top:1px solid ${LINE};display:flex;justify-content:space-between">
  <div><div style="font-size:14.5px"><span class="mono">${no}</span>&nbsp; <b style="font-weight:600">${goods}</b></div>
  <div style="font-size:13px;color:${MUTED};margin-top:5px">${flag} ${route}</div>
  <div style="font-size:12.5px;color:${MUTED};margin-top:9px">${signal}</div>
  <div style="font-size:12.5px;color:${MUTED};margin-top:7px">${foot}</div></div>
  <div style="text-align:right;font-size:13.5px;white-space:nowrap"><div style="font-weight:500">${date}</div><div style="color:${MUTED};margin-top:5px;font-size:13px">${when}</div></div></div>`;
const group = (title, n, rows) => `<div style="margin:0 12px 12px;border:1px solid ${LINE};border-radius:10px;background:#fff;overflow:hidden">
  <div style="padding:9px 18px;background:#f6f8fb;font-size:14px;font-weight:600">${title} <span style="color:${MUTED};font-weight:400;margin-left:4px">${n}</span></div>${rows}</div>`;
const desk = `<div style="width:1155px;height:637px;overflow:hidden">
<div style="display:flex;justify-content:space-between;align-items:center;padding:15px 12px 0">
  <div style="font-size:27px;font-weight:600;letter-spacing:-.3px">Pre-arrival</div>
  <div style="display:flex;align-items:center;gap:9px;font-size:13px;color:${MUTED}">Location ${sel(232, "All posts (3)")} &nbsp;Arriving ${sel(160, "Any date")}</div></div>
<div style="margin:22px 12px 0;height:37px;border:1px solid #cfd8e4;border-radius:8px;background:#fff;display:flex;align-items:center;padding:0 14px;gap:10px;font-size:14px;color:#8a97a8">
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8a97a8" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>Look up a file, container, bill or certificate number</div>
<div style="display:flex;gap:30px;margin-top:20px;padding:0 24px;border-bottom:1px solid ${LINE};font-size:14px;color:#55657c">
  <div style="color:${NAVY};font-weight:500;padding-bottom:12px;border-bottom:2.5px solid ${NAVY}">All${pill(5)}</div>
  <div>Look closely${pill(2, "#fde4e4", "#b42318")}</div><div>Worth a check${pill(1, "#fdf0d5", "#9a6700")}</div><div>No signals${pill(2)}</div><div>Reviewed${pill(0)}</div></div>
<div style="height:24px"></div>
${group("Look closely", 2,
  row("SF-26-0416", "Air conditioning machines", "🇨🇳", "Ningbo Coolair Electric → Al Manama Electrical Supplies · Khalifa Bin Salman Port", "17 Oct 2026", "in 2 days",
    "Invoice NC-2026-0871 and packing list NC-2026-0871 are also on file SF-26-0353", "Standards and Metrology: not planned yet &nbsp;&nbsp; 3 of 6 documents in") +
  row("SF-26-0418", "Desks", "🇦🇪", "Jebel Ali Distribution → Gulf Horizon Trading · Khalifa Bin Salman Port", "18 Oct 2026", "in 3 days",
    "Duty-free origin claim not met: no GCC certificate of origin", "4 of 5 documents in"))}
${group("Worth a check", 1,
  row("SF-26-0389", "Dates and date molasses", "🇸🇦", "Najd Food Industries → Muharraq Foodstuff · King Fahd Causeway", "15 Oct 2026", "today",
    "The road consignment note (CMR) says 23,140 kg and 3,300 packages; the commercial invoice and packing list say 21,900 kg and 3,300 packages. That is 1,240 kg more.", "Ministry of Health: not planned yet &nbsp;&nbsp; 4 of 5 documents in"))}
</div>`;
const tick = `<div style="width:21px;height:21px;border-radius:50%;background:#e4f3ec;display:flex;align-items:center;justify-content:center;flex:none"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1a7f55" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg></div>`;
const ring = `<div style="width:21px;height:21px;border-radius:50%;border:1.5px solid #9aa8ba;flex:none"></div>`;
const step = (mark, body) => `<div style="display:flex;gap:13px;padding:13px 20px;border-top:1px solid ${LINE}">${mark}<div style="flex:1">${body}</div></div>`;
const bar = (on, t, d, bold) => `<div style="flex:1"><div style="height:3px;border-radius:2px;background:${on}"></div><div style="font-size:13px;margin-top:8px;color:${bold ? NAVY : MUTED};font-weight:${bold ? 500 : 400}">${t}</div><div style="font-size:12.5px;color:#8a97a8;margin-top:2px">${d}</div></div>`;
const plan = `<div style="width:770px;height:623px;overflow:hidden;padding:14px 0 0 14px">
<div style="font-size:13px;color:${MUTED}">Shipment file <span class="mono" style="color:${MUTED}">SF-26-0415</span></div>
<div style="font-size:26px;font-weight:600;letter-spacing:-.3px;margin-top:6px">New pneumatic tires</div>
<div style="font-size:13.5px;color:${MUTED};margin-top:8px;display:flex;align-items:center;gap:7px">
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${MUTED}" stroke-width="2"><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.4 17.5 21 11l-9-4-9 4 1.6 6.5"/><path d="M12 7V3"/></svg>Laem Chabang, Thailand &nbsp;→&nbsp; Khalifa Bin Salman Port</div>
<div style="display:flex;gap:8px;margin-top:18px;width:900px">${bar("#3d6fb6", "Opened", "28 Sept")}${bar("#3d6fb6", "Shipped", "3 Oct")}${bar("#9db8e0", "Arrives", "19 Oct", true)}</div>
<div style="display:flex;gap:28px;margin-top:18px;font-size:14px;color:#55657c;border-bottom:1px solid ${LINE};margin-left:-14px;padding-left:26px">
<div style="color:${NAVY};font-weight:500;padding-bottom:12px;border-bottom:2.5px solid ${NAVY}">Review</div><div>Documents</div><div>Goods</div><div>Questions</div><div>History</div></div>
<div style="margin-top:16px;margin-right:-30px;width:744px;border:1px solid ${LINE};border-radius:12px;background:#fff;overflow:hidden">
<div style="padding:13px 20px"><div style="font-size:16px;font-weight:600">Steps</div><div style="font-size:13.5px;color:${MUTED};margin-top:6px">Ready for arrival on 19 Oct 2026</div></div>
${step(tick, `<div style="font-size:14.5px;font-weight:600">Documents checked</div><div style="font-size:13.5px;color:${MUTED};margin-top:5px">Ali Al-Dosari · 12 Oct 2026, 10:46</div><div style="font-size:13.5px;color:${BLUE};margin-top:5px;font-weight:500">What Sila checked (4) ⌄</div>`)}
${step(tick, `<div style="font-size:14.5px;font-weight:600">Planned</div><div style="font-size:14px;margin-top:5px;font-weight:500">Technical inspection at the port</div><div style="font-size:13.5px;color:${MUTED};margin-top:5px">expected 20 Oct 2026 · Inspection yard, Khalifa Bin Salman Port · Ali Al-Dosari · the importer and clearing agent see it</div><div style="font-size:13.5px;color:${BLUE};margin-top:8px;font-weight:500">Change the plan</div>`)}
${step(ring, `<div style="font-size:14.5px;font-weight:600;color:#55657c">Outcome</div><div style="font-size:13.5px;color:#8a97a8;margin-top:5px">The goods aren\'t here yet: they arrive on 19 Oct 2026</div><div style="display:inline-block;margin-top:11px;padding:8px 14px;border:1px solid #cfd8e4;border-radius:8px;font-size:14px;font-weight:500">Record it now</div>`)}
</div></div>`;
(async () => {
  const b = await chromium.launch();
  for (const [name, html, w, h, css] of [["screen-customs-desk-bh.jpg", desk, 1155, 637, base], ["screen-agency-plan-bh.jpg", plan, 770, 623, base]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>${html}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(__dirname, "assets/img", name), type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: w, height: h } });
    console.log(name);
  }
  await b.close();
})();
