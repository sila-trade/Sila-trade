# Sila's OCR: the text of a scan or a photo, where it stands on the page, for Sila's reader (server/src/reader/ocr.ts).
# RapidOCR (PP-OCR models on ONNX Runtime) on each page, run on Sila's own machines: nothing leaves them, and the
# models only turn pixels into text. Which text is which field stays Sila's fixed rules (server/src/reader/rules.ts).
#
#   POST /ocr?pages=1,3     the file's bytes (a PDF or an image); answers {"pages": n, "words": [{page, s, x, y, w, h, c}]}
#                           in PDF points from the page's bottom left, c being the OCR's own score (0 to 1)
#   GET  /health
#
# Uploaded files are untrusted: at most MAX_BYTES and MAX_PAGES, one file at a time, and only the bearer of OCR_TOKEN
# (when set) is served.
import hmac, io, json, math, os, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

import pymupdf
from rapidocr import RapidOCR

MAX_BYTES = int(os.environ.get("OCR_MAX_BYTES", 25 * 1024 * 1024))
MAX_PAGES = int(os.environ.get("OCR_MAX_PAGES", 12))
DPI = int(os.environ.get("OCR_DPI", 200))
TOKEN = os.environ.get("OCR_TOKEN", "")
# what one page is rendered at, at most: a page of any size reads at about 200 dpi on A3, never a vast canvas
MAX_PIXELS = int(os.environ.get("OCR_MAX_PIXELS", 16_000_000))
engine = RapidOCR()
one_at_a_time = threading.Semaphore(1)


def tilt(boxes) -> float:
    """How far the page's lines slope, in radians: the median slope of its longer boxes' top edges (each box's corners
    run from its top left, clockwise). Nothing under a fifth of a degree, and nothing past ten (a page turned on its side
    is not a tilt)."""
    slopes = sorted(math.atan2(float(b[1][1]) - float(b[0][1]), float(b[1][0]) - float(b[0][0])) for b in boxes if float(b[1][0]) - float(b[0][0]) > 60)
    if len(slopes) < 5:
        return 0.0
    a = slopes[len(slopes) // 2]
    return a if math.radians(0.2) < abs(a) < math.radians(10) else 0.0


def read(data: bytes, pages: list[int] | None):
    doc = pymupdf.open(stream=data)
    image = not doc.is_pdf
    if image:
        # an image's declared size, read from its header before anything is decoded
        from PIL import Image
        w, h = Image.open(io.BytesIO(data)).size
        if w * h > 4 * MAX_PIXELS:
            raise ValueError("image too large")
        doc = pymupdf.open("pdf", doc.convert_to_pdf())
    words, n = [], doc.page_count
    for no in range(1, min(n, MAX_PAGES) + 1):
        if pages and no not in pages:
            continue
        page = doc[no - 1]
        r = page.rect
        zoom = min(DPI / 72, math.sqrt(MAX_PIXELS / max(1.0, r.width * r.height)))
        pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom))
        out = engine(pix.tobytes("png"))
        if out.boxes is None:
            continue
        # a photo's page is as wide as an A4 page (595 points), so its words measure as a PDF's do
        k = 595 / page.rect.width if image else 1
        height = page.rect.height * k
        sx, sy = page.rect.width * k / pix.width, height / pix.height
        # a page scanned or photographed a little askew: its boxes turned back level about the page's centre, so a
        # line's words stand on one line and a column's under its heading (the text itself the OCR reads as it is)
        a, cx, cy = tilt(out.boxes), pix.width / 2, pix.height / 2
        cos, sin = math.cos(a), math.sin(a)
        for box, text, score in zip(out.boxes, out.txts, out.scores):
            box = [(cx + (p[0] - cx) * cos + (p[1] - cy) * sin, cy - (p[0] - cx) * sin + (p[1] - cy) * cos) for p in box] if a else box
            xs, ys = [float(p[0]) for p in box], [float(p[1]) for p in box]
            x0, x1, top, bottom = min(xs) * sx, max(xs) * sx, min(ys) * sy, max(ys) * sy
            s = " ".join(str(text).split())
            if s:
                words.append({"page": no, "s": s, "x": round(x0, 2), "y": round(height - bottom, 2), "w": round(x1 - x0, 2),
                              "h": round(max(1.0, bottom - top), 2), "c": round(float(score), 3)})
    return {"pages": n, "words": words}


class Handler(BaseHTTPRequestHandler):
    def reply(self, code: int, body: dict):
        raw = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        self.reply(200, {"ok": True}) if urlparse(self.path).path == "/health" else self.reply(404, {"error": "not_found"})

    def do_POST(self):
        url = urlparse(self.path)
        if url.path != "/ocr":
            return self.reply(404, {"error": "not_found"})
        if TOKEN and not hmac.compare_digest(self.headers.get("Authorization", "").encode(), f"Bearer {TOKEN}".encode()):
            return self.reply(401, {"error": "unauthorized"})
        size = int(self.headers.get("Content-Length") or 0)
        if size <= 0 or size > MAX_BYTES:
            return self.reply(413, {"error": "too_large"})
        data = self.rfile.read(size)
        try:
            pages = [int(p) for p in parse_qs(url.query).get("pages", [""])[0].split(",") if p.strip()] or None
        except ValueError:
            return self.reply(400, {"error": "bad_pages"})
        started = time.time()
        with one_at_a_time:
            try:
                body = read(data, pages)
            except Exception as e:  # a file MuPDF can't open, or one that breaks while read
                return self.reply(422, {"error": "unreadable", "detail": str(e)[:200]})
        body["ms"] = int((time.time() - started) * 1000)
        self.reply(200, body)

    def log_message(self, fmt, *args):
        sys.stderr.write("ocr %s\n" % (fmt % args))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8090))
    # never open to anyone: a token always, unless the service listens only on this machine
    bind = os.environ.get("OCR_BIND", "0.0.0.0")
    if not TOKEN and bind != "127.0.0.1":
        sys.exit("OCR_TOKEN is required (or OCR_BIND=127.0.0.1)")
    ThreadingHTTPServer((bind, port), Handler).serve_forever()
