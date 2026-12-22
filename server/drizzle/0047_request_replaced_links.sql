-- A request link replaced when the company's address was corrected answers that it was replaced, never that it isn't
-- valid (audit t3-26): the replaced links' hashes, looked up on a link not found.
ALTER TABLE "requests" ADD COLUMN "replaced_hashes" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
CREATE INDEX "requests_replaced" ON "requests" USING gin ("replaced_hashes");