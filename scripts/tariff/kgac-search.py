"""Kuwait customs' own HS search (customs.gov.kw/HSCode) over Sila's tariff (web/public/data/kw-tariff.json).

    python3 scripts/tariff/kgac-search.py          # after build.py: adds KGAC's lines Sila lacks, marks the ones it splits

The search, captured in Kuwait in October 2026 for Sila's research of 5 December 2026 (kgac-hs-search-2026-10.tsv:
chapter, page, code, duty, Arabic description; 2,129 codes, the first pages of each chapter), is KGAC's own copy of the
tariff, which answers only from Kuwait. Every 12-digit line Sila holds that it shows has the same duty. Where it shows a
12-digit line Sila lacks, the line is added with its duty and Arabic as the search gives them (cut where the capture
cuts them), its English from kgac-search-en.tsv, and the unit, agencies and marks of the line Sila holds beside it
(chapter 98's special regimes have none). Where KGAC splits a line Sila holds whole (SKD tractors, instant coffee by
sweetener), Sila's line stays, for files that cite it, and is listed under "unlisted": a screen says customs lists its
subdivisions instead.
"""
import csv, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "web" / "public" / "data" / "kw-tariff.json"
HERE = Path(__file__).resolve().parent
CHAPTER_98 = {
    "9801": ["Personal effects and used household effects", "أمتعة شخصية وأدوات منزلية مستعملة"],
    "9802": ["Goods for embassies, consulates and international organisations", "ما يرد للسفارات والقنصليات والمنظمات الدولية"],
    "9803": ["Express consignments and travellers' goods", "الإرساليات بالنقل السريع وما يرد بصحبة المسافرين"],
    "9804": ["Goods moved between customs offices inside the country", "بضائع منقولة من دائرة جمركية إلى أخرى داخل الدولة"],
}

def main():
    t = json.loads(FILE.read_text())
    lines = {l[0]: l for l in t["lines"]}
    search = {}
    with open(HERE / "kgac-hs-search-2026-10.tsv") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            search[row["code"].replace(".", "")] = (float(row["duty"].split()[0]), row["description"].strip())
    en = {r["code"]: r["en"] for r in csv.DictReader(open(HERE / "kgac-search-en.tsv"), delimiter="\t")}
    new = sorted(c for c in search if len(c) == 12 and c not in lines)
    added, groups = 0, set()
    for code in new:
        duty, ar = search[code]
        ar = ar.split(";")[0].lstrip("- ").strip()
        beside = next((l for k, l in sorted(lines.items()) if k[:8] == code[:8]), None) or next((l for k, l in sorted(lines.items()) if k[:6] == code[:6]), None)
        unit, agencies, prohibited, decree, didx = (beside[4], beside[5], beside[6], beside[7], beside[8]) if beside else (1, [], [], "", -1)
        lines[code] = [code, en[code], ar, int(duty) if duty == int(duty) else duty, unit, agencies, prohibited, decree, didx]
        added += 1
        groups.add(code[:6])
    for h, names in CHAPTER_98.items():
        t["headings"].setdefault(h, names)
    # within the stretch of a subheading the capture shows (it stops where a page stops): before its last code there
    last = {g: max(c for c in search if len(c) == 12 and c[:6] == g) for g in groups}
    unlisted = sorted(k for k in lines if k[:6] in groups and k not in search and k < last[k[:6]])
    t["lines"] = [lines[k] for k in sorted(lines)]
    t["unlisted"] = {k: "2026-10" for k in unlisted}
    t["source"]["kgac"] = "Kuwait customs' own HS search (customs.gov.kw/HSCode), captured in Kuwait in October 2026 for Sila's research of 5 December 2026: the lines it shows Sila lacked, with its duty and Arabic; the lines it splits listed as unlisted"
    FILE.write_text(json.dumps(t, ensure_ascii=False, separators=(",", ":")))
    print(f"added {added} lines; {len(unlisted)} unlisted: {' '.join(unlisted)}")

if __name__ == "__main__":
    main()
