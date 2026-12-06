ALTER TABLE "blobs" ADD COLUMN "named_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "blobs_unnamed" ON "blobs" USING btree ("created_at") WHERE named_at is null;--> statement-breakpoint
-- the files commands named before: every file a kept command's arguments name, read from the log once (audit ARC-12)
UPDATE "blobs" SET "named_at" = now() WHERE "named_at" IS NULL AND "sha256" IN (
  SELECT (regexp_matches("args"::text, '[0-9a-f]{64}', 'g'))[1] FROM "commands" WHERE "status" <> 'refused');
