-- Sila's calendar of holidays, a day a row, kept by Sila's admin between releases (audit 228 KTF-03).
CREATE TABLE "holidays" (
	"id" text PRIMARY KEY NOT NULL,
	"data" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
