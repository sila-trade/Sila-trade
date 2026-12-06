import re, glob, csv, os, sys, collections
import pathlib
D = str(pathlib.Path(__file__).parent / "findings")
rows = []
OVERRIDE = {
  "ACT-001": ("high", "Lead: the add-for path is designed for credits received outside Sila and the history says so; Sila never claims the bank issued it. High: the copy counts, the supplier is asked, the bank isn't told, even with the bank on Sila. Whether the broker may at all: owner decision."),
  "ACT-002": ("high", "Lead: an unreferenced record of the bank's decline, attributed to its letter; harm limited (financing declined, the importer's own loss). High under principle 7."),
  "CR1-003": ("medium", "Lead: same finding as W1-001 and CR3-001 (kept as the one entry W1-001). Medium: a wrong lead and a button that opens nothing; no act is done wrongly."),
  "CR3-001": ("medium", "Lead: duplicate of W1-001."),
  "PST-010": ("high", "Lead: duplicate of LKW-006; confirmed on Test's database (2 demo measures only)."),
  "PST-014": ("high", "Lead: folds into SEC-A005, A006, A007, A008, A009, A011 (the same configuration, proved there)."),
  "CR7-003": ("high", "Lead: verified by trace, package/page.tsx:60 whole invoice lines against sheetDuty's part lines; :191 '0% GCC' without the claim's state."),
  "DOC-001": ("high", "Lead: verified, actions.ts:1623 tells the broker only while draft; sheetRows is live (only the rates are kept)."),
  "CR9-001": ("high", "Lead: verified, actions.ts:7578 lifts every measure with the reference, codes and countries ignored."),
  "CR10-001": ("high", "Lead: verified, bill.tsx:193-194 a controlled number field drops the trailing dot as typed."),
  "SCR-013": ("high", "Lead: verified, app/trade/partners/page.tsx:79 sends endMandate on one press; the broker's side (broker/clients) confirms first."),
  "SCR-015": ("medium", "Lead: same file as W1-001; kept separate: the button opens nothing (CR3-001 saw the same)."),
  "LKW-006": ("high", "Lead: verified, none of the named bans in code or curated files; Test's measures table holds 2 demo measures."),
}
for f in sorted(glob.glob(D + "/*.md")):
    g = os.path.basename(f)[:-3]
    lines = open(f, encoding="utf-8").read().splitlines()
    heads = [(i, m) for i, l in enumerate(lines) for m in [re.match(r"^#{2,4}\s+([A-Z0-9]+-[A-Z]?\d{2,4})\b[\s·:.\-]*(.*)", l)] if m]
    for k, (i, m) in enumerate(heads):
        end = heads[k + 1][0] if k + 1 < len(heads) else len(lines)
        sev = ""
        for l in lines[i + 1:end]:
            s = re.search(r"[Ss]everity\W*\s*(?:is\s+)?(critical|high|medium|low)", l, re.I)
            if s: sev = s.group(1).lower(); break
        if not sev:
            t = re.search(r"\((Critical|High|Medium|Low)\b", m.group(2), re.I)
            if t: sev = t.group(1).lower()
        if not sev:
            # severity given by section ("## High")
            for j in range(i, -1, -1):
                h = re.match(r"^##\s+(Critical|High|Medium|Low)\b", lines[j])
                if h: sev = h.group(1).lower(); break
        lead = OVERRIDE.get(m.group(1))
        dup = {"CR1-003":"W1-001","CR3-001":"W1-001","PST-010":"LKW-006","PST-014":"SEC-A005"}.get(m.group(1), "")
        rows.append({"duplicate_of": dup, "id": m.group(1), "group": g, "severity": (lead[0] if lead else sev) or "?", "agent_severity": sev or "?", "lead_note": lead[1] if lead else "", "title": m.group(2).strip()[:200]})
out = str(pathlib.Path(__file__).parent / "REGISTER.csv")
with open(out, "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=["duplicate_of", "id", "group", "severity", "agent_severity", "lead_note", "title"]); w.writeheader(); w.writerows(rows)
c = collections.Counter(r["severity"] for r in rows)
print(len(rows), dict(c))
for r in rows:
    if r["severity"] in ("critical", "high", "?"): print(r["severity"], r["id"], r["title"][:110])
