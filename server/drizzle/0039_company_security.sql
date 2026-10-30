CREATE TABLE "org_security" (
	"org" text PRIMARY KEY NOT NULL,
	"idle_minutes" integer,
	"domains" text[] DEFAULT '{}'::text[] NOT NULL,
	"ip_allow" text[] DEFAULT '{}'::text[] NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text
);
