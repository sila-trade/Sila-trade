"""The Arabic names of the tariff's groups (5 digits) and subheadings (6 digits), from the GCC tariff book, into Sila's
tariff (web/public/data/kw-tariff.json, "levelsAr").

    python3 scripts/tariff/gcc-book.py --cache DIR      # fetches the book into DIR once, then writes the file

The GCC Unified Customs Tariff 2022 as Abu Dhabi Customs publishes it (GCCTarrifBook2022.pdf, Arabic and English at
every level). Kuwait applies the same tariff, the same at six digits. A line whose own Arabic only qualifies its goods
("غير مجروش ولا مسحوق") is named in Arabic under its subheading or group ("كركم"), as its English is (tariff.ts
officialAr); before, it read under its heading, which names every spice (audit FC-20).

Each entry of the book: an optional 12-digit code glued to its Arabic, the Arabic (its level as trailing dashes), then
the English (its level as leading dashes). A label without a code names the codes under it: where they share six
digits it is their subheading, five their group. A code ending in six zeros is a subheading named on its own line.

The book is a printed spreadsheet whose text keeps some lines out of reading order (a name wrapped over two lines, a
note number beside Arabic). Only names read whole are taken: on one line, of Arabic letters and commas alone (a line with
a diacritic or a hyphen comes out of order: "خرُأ لدائن من" for "من لدائن أُخر"), and whose English is the WCO's name for the
same code. The rest keep their heading.

Needs PyMuPDF.
"""

import argparse, json, re, unicodedata, urllib.request
from difflib import SequenceMatcher
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "web" / "public" / "data" / "kw-tariff.json"
BOOK = "https://www.adcustoms.gov.ae/-/media/Project/ADCustom/ADCustom/Publications/GCCTarrifBook2022.pdf"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/120 Sila-tariff"}
RETRIEVED = "22 Dec 2026"

CODE = re.compile(r"^(\d\d \d\d \d\d \d\d \d\d \d\d)\s*(.*)$")
HEAD = re.compile(r"^(\d\d\.\d\d)")
AR = re.compile(r"[\u0600-\u06ff\ufb50-\ufdff\ufe70-\ufeff]")
SKIP = re.compile(r"HEADING|رقم البند|^NO$|CODE|UINT|^RATE$|Confidential|^\d+$|^VALUE|القيمة\d|Notes?\.|تاظحﻼم|ملاحظات|التعرفة الجمركية الموحدة")


def norm(x: str) -> str:
    x = unicodedata.normalize("NFKC", x)
    return re.sub(r"\s+", " ", x).strip()


def ar_name(parts):
    x = norm(" ".join(parts))
    x = re.sub(r"[\s\-–:]+$", "", x)          # the level's dashes and the colon, at the end in reading order
    x = re.sub(r"^[\s\-–:]+", "", x)
    return x


def levels_of(pdf):
    doc = pymupdf.open(pdf)
    entries, buf, code, heading = [], [], None, None
    for page in doc:
        for raw in page.get_text().split("\n"):
            line = raw.strip()
            if not line or SKIP.search(line):
                continue
            m = CODE.match(line)
            if m:
                code = m.group(1).replace(" ", "")
                buf = [m.group(2)] if m.group(2) else []
                continue
            h = HEAD.match(line)
            if h and not AR.search(line[:6]):
                heading, buf, code = h.group(1).replace(".", ""), [], None
                continue
            if line.startswith("-"):
                lvl = len(re.match(r"^[\s\-]*", line).group(0).replace(" ", ""))
                entries.append({"code": code, "level": lvl, "ar": ar_name(buf), "arLines": len(buf), "en": norm(line.lstrip("- ").rstrip(" :")), "heading": heading})
                buf, code = [], None
                continue
            if AR.search(line):
                buf.append(line)
            elif entries and not buf and not code:
                entries[-1]["en"] += " " + norm(line.rstrip(" :"))
    levels, flags = {}, []
    for i, e in enumerate(entries):
        if e["code"]:
            if e["code"][6:] == "000000":
                levels.setdefault(e["code"][:6], (e["ar"], e["en"], e["arLines"]))
            continue
        kids = []
        for f in entries[i + 1:]:
            if not f["code"] and f["level"] <= e["level"]:
                break
            if f["heading"] != e["heading"]:
                break
            if f["code"]:
                kids.append(f["code"])
        if not kids:
            flags.append(("no codes", e))
            continue
        n = 0
        while n < 12 and all(k[n] == kids[0][n] for k in kids):
            n += 1
        if n in (5, 6):
            levels.setdefault(kids[0][:n], (e["ar"], e["en"], e["arLines"]))
    return levels


def similar(a, b):
    return SequenceMatcher(None, a.lower(), b.lower()).ratio() >= 0.85


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True, type=Path)
    a = ap.parse_args()
    pdf = a.cache / "gcc-book" / "GCCTarrifBook2022.pdf"
    if not pdf.exists():
        pdf.parent.mkdir(parents=True, exist_ok=True)
        pdf.write_bytes(urllib.request.urlopen(urllib.request.Request(BOOK, headers=UA), timeout=300).read())
    t = json.loads(FILE.read_text("utf-8"))
    wco = lambda k: t["subheadings"].get(k) if len(k) == 6 else t["groups"].get(k)
    out = {}
    for k, (ar, en, lines) in sorted(levels_of(pdf).items()):
        ar = ar.strip(" .")
        if lines == 1 and re.fullmatch(r"[\u0621-\u064a\u0640 ،؛]+", ar) and wco(k) and similar(wco(k), en):
            out[k] = ar
    t["levelsAr"] = out
    t["source"]["gccBook"] = (f"GCC Unified Customs Tariff 2022, as published by Abu Dhabi Customs (GCCTarrifBook2022.pdf, retrieved {RETRIEVED}): "
                              "the Arabic names of the groups and subheadings read whole")
    FILE.write_text(json.dumps(t, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print(f"{len(out)} Arabic level names")


main()
