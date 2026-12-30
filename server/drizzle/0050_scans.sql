-- A file's OCR, kept once per file and reader, and the pages it counts against its sender's day (audit 228 KRD-17).
CREATE TABLE "scans" (
	"sha256" text NOT NULL,
	"reader" text NOT NULL,
	"text" jsonb NOT NULL,
	"pages" integer NOT NULL,
	"by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "scans_sha256_reader_pk" PRIMARY KEY("sha256","reader")
);
--> statement-breakpoint
CREATE INDEX "scans_by" ON "scans" USING btree ("by","created_at");