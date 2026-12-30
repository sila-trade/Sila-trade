-- How each reading was made, so the reader's accuracy is counted by language and by method (audit 228 KRD-16):
-- "arabic", "latin" or "mixed" by the share of Arabic letters in what was read; "text" (the PDF's own) or "ocr".
ALTER TABLE "readings" ADD COLUMN "language" text;--> statement-breakpoint
ALTER TABLE "readings" ADD COLUMN "method" text;