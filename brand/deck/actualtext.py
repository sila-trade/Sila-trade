"""Every wrapped paragraph copies as one paragraph, and still selects line by line (render.js runs this after printing).

A PDF keeps text line by line, so a paragraph copied from it breaks where it wrapped. Here each wrapped paragraph's
lines, as Chromium printed them, go inside one marked-content span whose /ActualText is the paragraph's text (PDF 32000
14.9.4): a reader copies that text, unbroken, while the glyphs on the page stay Chromium's own, selectable line by
line. PDFium (Chrome, Edge, Android) and Acrobat honour it; a reader that doesn't copies the lines as they are.

    python3 actualtext.py in.pdf paragraphs.json out.pdf
        paragraphs.json: render.js's list of wrapped paragraphs, each with its slide, box (CSS px on the slide) and
        text. A paragraph whose lines aren't printed one after another is left as it is, and counted.

Needs pikepdf.
"""
import json, sys
import pikepdf

src, paras_json, out = sys.argv[1], sys.argv[2], sys.argv[3]
paras = json.load(open(paras_json))
pdf = pikepdf.open(src, allow_overwriting_input=True)
done = skipped = 0
for pi, page in enumerate(pdf.pages):
    ops = list(pikepdf.parse_content_stream(page))
    # each text object: its operator range and the first Tm's origin (CSS px)
    blocks, cur = [], None
    for i, (operands, op) in enumerate(ops):
        o = str(op)
        if o == "BT": cur = {"start": i, "x": None, "y": None}
        elif o == "Tm" and cur is not None and cur["x"] is None: cur["x"], cur["y"] = float(operands[4]), float(operands[5]) - pi * 1080
        elif o == "ET" and cur is not None: cur["end"] = i; blocks.append(cur); cur = None
    wraps = []
    for p in (x for x in paras if x["slide"] == pi):
        mine = [k for k, b in enumerate(blocks) if b["x"] is not None and p["left"] - 3 <= b["x"] <= p["right"] and p["top"] - 2 <= b["y"] <= p["bottom"] + 2]
        if len(mine) < 2: continue  # (a paragraph on one line copies whole already)
        if mine != list(range(mine[0], mine[-1] + 1)): skipped += 1; continue
        a, z = blocks[mine[0]]["start"], blocks[mine[-1]]["end"]
        depth, ok = 0, True
        for operands, op in ops[a:z + 1]:
            depth += {"q": 1, "Q": -1}.get(str(op), 0)
            if depth < 0: ok = False
        if not ok or depth != 0: skipped += 1; continue
        wraps.append((a, z, p["text"]))
    for a, z, text in sorted(wraps, reverse=True):
        ops.insert(z + 1, ([], pikepdf.Operator("EMC")))
        ops.insert(a, ([pikepdf.Name("/Span"), pikepdf.Dictionary(ActualText=pikepdf.String(text))], pikepdf.Operator("BDC")))
        done += 1
    page.Contents = pdf.make_stream(pikepdf.unparse_content_stream(ops))
pdf.save(out)
print("paragraphs wrapped", done, "skipped", skipped)
