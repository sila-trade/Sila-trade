-- Every payment started through the gateway, written before the payer is sent to its page (audit 228 KBS-02;
-- pay/record.ts): Sila's own company, person, amount and page to come back to; the state the gateway last gave.
CREATE TABLE "payments" (
	"id" text PRIMARY KEY NOT NULL,
	"gateway" text NOT NULL,
	"org" text NOT NULL,
	"person" text NOT NULL,
	"amount" integer NOT NULL,
	"method" text NOT NULL,
	"back" text NOT NULL,
	"state" text DEFAULT 'pending' NOT NULL,
	"receipt" text,
	"started" timestamp with time zone DEFAULT now() NOT NULL,
	"checked" timestamp with time zone,
	"ended" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "payments_pending" ON "payments" USING btree ("state","started");--> statement-breakpoint
CREATE INDEX "payments_org" ON "payments" USING btree ("org","started");