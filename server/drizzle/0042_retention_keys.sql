CREATE TABLE "retention_keys" (
	"period" text PRIMARY KEY NOT NULL,
	"sealed" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"destroyed_at" timestamp with time zone
);
