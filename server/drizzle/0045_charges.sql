CREATE TABLE "charges" (
	"id" text PRIMARY KEY NOT NULL,
	"data" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"org" text NOT NULL,
	"at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "charges_org" ON "charges" USING btree ("org","at");--> statement-breakpoint
-- A company's statement with Sila (core billing.ts): what it paid in and what each file took. Append-only, as the audit
-- log is: a line is never changed or removed, outside the retention sweep (0044).
CREATE TRIGGER charges_append_only BEFORE UPDATE OR DELETE ON "charges" FOR EACH ROW EXECUTE FUNCTION sila_append_only();
--> statement-breakpoint
CREATE TRIGGER charges_no_truncate BEFORE TRUNCATE ON "charges" FOR EACH STATEMENT EXECUTE FUNCTION sila_append_only();
