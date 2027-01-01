"""Kuwait customs' own tariff, as its HS search gives it, over Sila's tariff (web/public/data/kw-tariff.json).

    python3 scripts/tariff/kgac-read.py --check   # say what it would change, change nothing
    python3 scripts/tariff/kgac-read.py           # apply it (after build.py and en-from-ar.py)

Customs' search (customs.gov.kw/HSCode/HsCode), read in full one subheading at a time for the A to Z audit (21 December
2026; kgac-hs-read-2026-12.tsv: every 12-digit line it answers, its duty and its description as the search shows it,
the query that gave it and whether that query's page was full, so more may exist). It is the tariff customs' system
takes, so Sila's code set, duty and Arabic follow it (audit t6-11):

- a line customs has and Sila lacks is added: its duty and Arabic as customs gives them (the full Arabic from the
  line's own page where the search cuts it at 100 characters, kgac-hs-detail-2026-12.tsv), its English from
  kgac-read-en.tsv (read from that Arabic), and the unit, agencies and decree of the Sila line it divides;
- a line Sila holds that customs answers without, under a subheading it answered on a page not full, is listed under
  "unlisted" (a file that cites it is told customs lists its subdivisions instead); it stays for those files;
- the Arabic is customs' exactly wherever customs gives it whole; where the search cuts it and the line's page wasn't
  read, Sila's stands if it carries the same words on, and the rest are listed to read in Kuwait.

A line is barred only by an instrument (audit t6-07, t6-08: 114 lines barred with no law named, tobacco barred and
sent to the Ministry of Health at once): customs' own list of goods prohibited from import (customs.gov.kw
"السلع الممنوع استيرادها", read 21 December 2026: 77 lines, kgac-prohibited-2026-12.tsv) and the lines HS 2022 moved
its goods to, and the goods a law bars by name (alcoholic drinks: the Penal Code, Art. 206 as Law 46/1964 amended it;
narcotics, khat among them: Decree-Law 159/2025; asbestos: Ministerial Decree 26/1995; chewing tobacco: Ministerial
Resolution 41/1986). Any other mark the copy
carried comes off; the file keeps each barred line's instruments under "barred".
"""
import argparse, csv, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "web" / "public" / "data" / "kw-tariff.json"
HERE = Path(__file__).resolve().parent
READ = HERE / "kgac-hs-read-2026-12.tsv"
DETAIL = HERE / "kgac-hs-detail-2026-12.tsv"
EN = HERE / "kgac-read-en.tsv"
PROHIBITED = HERE / "kgac-prohibited-2026-12.tsv"
# the searches to read again from Kuwait, written by this script
REREAD = HERE / "kgac-reread-2026-12.tsv"
READ_ON = "2026-12"
# the day every line was checked against customs' search: the tariff's reconciliation, which the status page dates
# (audit 228 KDL-02)
CHECKED_ON = "2026-12-21"

# customs' list names a few lines by codes HS 2022 moved: the lines the goods are under now (WCO correlation tables)
MOVED = {
    "16010010": ["16010011", "16010012"],   # sausages of swine or of animal blood, divided by HS 2022's Kuwaiti lines
    "16029030": ["1602903"],                # preparations of animal blood
    "25249000": ["252490"],                 # other asbestos (actinolite, anthophyllite, amosite, tremolite)
    "29399110": ["293972"],                 # cocaine and ecgonine (HS 2022: 2939.72)
    "68129300": ["681291", "681299"],       # compressed asbestos fibre jointing (HS 2022: articles of other asbestos)
}
# goods a law bars by name, by the codes they are under, with the instrument (web/src/lib/sila/law.ts)
BY_LAW = {
    "kw-penal-206": ["2008201", "2008301", "2008401", "2008501", "2008601", "2008701", "2008801", "2008931", "2008971", "2008991", "220422"],
    "kw-dl-159-2025": ["12119091", "293972"],
    "kw-decree-26-1995": ["2524", "681140", "681280", "681291", "681299", "681293", "681320"],
    # chewing tobacco: shammah and paan (audit 228 KDL-05)
    "kw-mr-41-1986": ["24039921", "24039922"],
}
KGAC_LIST = "kgac-prohibited-list"
# the search shows a line's words up to 100 characters: one this long may be cut
CUT = 98


def norm(x: str) -> str:
    x = re.sub(r"[\s\-ـ.،,;:()\"'«»]", "", x.split(";")[0])
    for a, b in (("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ة", "ه"), ("ى", "ي")):
        x = x.replace(a, b)
    return x


def clean(ar: str) -> str:
    # the search's "other" lines carry their heading after a semicolon; the line itself is the first part, without the
    # dashes that show its depth
    return ar.split(";")[0].strip().lstrip("-ـ ").strip()


def whole(code, r, detail):
    """Customs' Arabic for a line where customs gives it whole: the line's own page, or the search's words where it
    doesn't cut them (it cuts at 100 characters). None where it is cut."""
    ar = detail.get(code) or (r["description"] if len(r["description"]) < CUT else None)
    return re.sub(r"\s+", " ", clean(ar)) if ar else None


def rows(path, cols):
    with open(path, encoding="utf-8") as f:
        return [dict(zip(cols, l.rstrip("\n").split("\t"))) for l in f if l.strip() and not l.startswith("code\t")]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    t = json.loads(FILE.read_text("utf-8"))
    lines = {l[0]: l for l in t["lines"]}
    read = {r["code"]: r for r in rows(READ, ["code", "duty", "description", "query", "full"])}
    detail = {r["code"]: r["ar"] for r in rows(DETAIL, ["code", "ar", "duty"]) if r.get("ar") and r["ar"] != "MISSING"}
    en = {r["code"]: r["en"] for r in rows(EN, ["code", "en"])}
    listed = [r["code"] for r in rows(PROHIBITED, ["n", "code", "ar"])]
    problems = []

    # 1. customs' lines Sila lacks
    def parent(code):
        for n in (10, 8, 6, 4):
            ks = sorted(k for k in lines if k[:n] == code[:n])
            if ks: return lines[ks[0]]
        return None
    added = []
    for code in sorted(c for c in read if c not in lines):
        r = read[code]
        ar = clean(detail.get(code) or r["description"])
        if len(r["description"]) >= CUT and code not in detail: problems.append(f"{code}: its Arabic is cut at 100 characters and its page wasn't read")
        if code not in en: problems.append(f"{code}: no English in kgac-read-en.tsv"); continue
        p = parent(code)
        duty = float(r["duty"].split()[0])
        lines[code] = [code, en[code], ar, int(duty) if duty == int(duty) else duty, p[4] if p else 1, list(p[5]) if p else [], [], "", p[8] if p else -1]
        added.append(code)

    # 2. Sila's lines customs answers without: listed as unlisted, kept for the files that cite them
    answered = {c[:6] for c in read}
    full = {r["query"] for r in read.values() if r["full"] == "1"}
    sure_queries = {r["query"] for r in read.values() if r["full"] != "1"}
    unlisted = sorted(k for k in lines if k not in read and k[:6] in answered and any(k.startswith(q) for q in sure_queries) and not any(k.startswith(q) for q in full if len(q) > 6))
    t["unlisted"] = {k: READ_ON for k in unlisted}

    # 3. customs' duty, and customs' Arabic where Sila's says other goods
    renamed, cut = [], []
    for code, r in read.items():
        l = lines.get(code)
        if not l or code in added: continue
        duty = float(r["duty"].split()[0])
        l[3] = int(duty) if duty == int(duty) else duty
        # customs' words exactly wherever customs gives them whole: its hyphens, commas and brackets kept ("هيليوم-3",
        # audit run 2 t6-07), and the goods it names on an "other" line ("غيرها من مشروبات أساسها الحليب", not a bare
        # "غيرها", t6-08). Only where the search cuts them at 100 characters and the line's own page wasn't read does
        # Sila's stand, if it is the same words carried on; otherwise it is listed for the reader in Kuwait
        ours = whole(code, r, detail)
        if ours is not None:
            if l[2] != ours: l[2] = ours; renamed.append(code)
            continue
        k, s = norm(r["description"]), norm(l[2])
        if not s.startswith(k): cut.append(code)

    # 4. barred only by an instrument
    prefixes = {KGAC_LIST: [p for c in listed for p in MOVED.get(c, [c])]}
    prefixes.update(BY_LAW)
    barred = {}
    for code in lines:
        by = sorted(i for i, ps in prefixes.items() if any(code.startswith(p) for p in ps))
        if by: barred[code] = by
    was = {k for k, l in lines.items() if l[6]}
    for k, l in lines.items():
        l[6] = [99] if k in barred else []
    unbarred = sorted(was - set(barred))
    newly = sorted(set(barred) - was)
    t["barred"] = barred

    t["lines"] = [lines[k] for k in sorted(lines)]
    # what the reading answered, and what it left open (audit run 2, t6-05: the text said "read in full" while a search
    # page that came back full, 10 rows, may hold more lines than it showed): the open queries and the lines under them
    # customs didn't show go to REREAD, for the reader in Kuwait
    queries = {r["query"] for r in read.values()}
    open_lines = {q: sorted(k for k in lines if k.startswith(q) and k not in read) for q in sorted(full)}
    unread = sorted(k for k in lines if k not in read and k[:6] not in answered)
    reread = [f"{q}\tfull page\t{' '.join(ks)}" for q, ks in open_lines.items()]
    reread += [f"{q}\tnot answered\t{' '.join(k for k in unread if k[:6] == q)}" for q in sorted({k[:6] for k in unread})]
    reread += [f"{k}\tcut, page not read\t{k}" for k in sorted(cut)]
    shown = sum(len(ks) for ks in open_lines.values())
    t["source"]["kgac"] = (f"Kuwait customs' own HS search (customs.gov.kw/HSCode), read one subheading at a time on 21 December 2026: "
                           f"{len(read)} lines answered by {len(queries)} searches, with each line's own page where the search cuts its words "
                           f"(the code set, duty and Arabic; the lines it lists in place of Sila's under unlisted). Open: {len(full)} searches came "
                           f"back as a full page, so may hold more than they showed, and {shown} of Sila's lines under them weren't shown; "
                           f"{len(unread)} of Sila's lines fall under no subheading the search answered (to read again from Kuwait: "
                           f"scripts/tariff/{REREAD.name}). Its list of goods prohibited from import (read the same day): the lines barred, "
                           f"with the goods a law bars by name")
    # (the agencies on each line aren't in what customs' search answers: said, not left to look reconciled; audit run 2, t6-04)
    t["source"]["agencies"] = ("The agencies whose release each line needs are hscode-kw.com's marks (retrieved 2 October 2026), the one source Sila has for them: customs' own search, read on 21 December 2026, gives the code set, duty and Arabic but not the agencies, so they are reconciled with nothing yet; each body's requirements apply only to the goods its law covers (regulation/requirements.ts LAW_GOODS), whatever the marks. To reconcile: customs' line pages, read from Kuwait")
    t["source"]["checked"] = CHECKED_ON
    print(f"{len(added)} lines added from customs, {len(unlisted)} unlisted, {len(renamed)} Arabic taken from customs, "
          f"{len(cut)} cut by the search with Sila's words not carrying them on (read their pages in Kuwait), "
          f"{len(barred)} barred ({len(newly)} newly: {' '.join(newly)}), {len(unbarred)} no longer barred: {' '.join(unbarred)}")
    if problems:
        print("\n".join(problems[:40]) + (f"\n... and {len(problems) - 40} more" if len(problems) > 40 else ""), file=sys.stderr)
        sys.exit(1)
    if not a.check:
        FILE.write_text(json.dumps(t, ensure_ascii=False, separators=(",", ":")), "utf-8")
        REREAD.write_text("query\twhy\tSila's lines under it customs didn't show\n" + "\n".join(reread) + "\n", "utf-8")


if __name__ == "__main__":
    main()
