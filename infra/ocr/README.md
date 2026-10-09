# Sila OCR

Reads the text of a scan or a photo for Sila's reader, on Sila's own machines. Without it, Sila reads only PDFs that
carry their own text, and the sender types a scan's details.

- **What runs:** RapidOCR's PP-OCR detection and recognition models on ONNX Runtime (about 30 MB), on the CPU.
- **What it does:** turns each page's pixels into text and where it stands. Sila's fixed rules then decide which text is
  which field (`server/src/reader/rules.ts`), and the sender checks every field it fills (research/21).
- **What it doesn't do:** keep files, call out to the internet, or decide anything.

Run it beside the server and point the server at it:

```
docker build -t sila-ocr infra/ocr && docker run -p 8090:8090 -e OCR_TOKEN=… sila-ocr
READER_OCR_URL=http://ocr:8090 READER_OCR_TOKEN=…   # on the server
```

Sizing: about 5 seconds a page on 4 CPU cores and 400 MB of memory per page being read; one file at a time.

Measured on real documents (October 2026): a real scanned commercial invoice, all 21 fields right; a real scanned bill of
lading, 8 of 11 (the rest left for the sender); 20 scanned invoices, 96% of fields right, and every wrong one but one
marked for the sender. Docling with its default OCR (EasyOCR) read the same scans at about 35% in a minute a page.
