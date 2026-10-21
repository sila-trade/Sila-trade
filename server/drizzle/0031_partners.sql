-- The companies each company worked with on files, kept on its account (its suppliers, forwarders, brokers, banks and
-- lines): a file deleted or cleared no longer takes them from its lists. Filled from the files there are (every two
-- companies on one), and from the files since deleted or cleared: whoever changed one file, with every company that
-- change reached on it.
WITH "met" AS (
  SELECT a.p AS "org", b.p AS "partner" FROM "shipments" s, unnest(s."parties") a(p), unnest(s."parties") b(p) WHERE a.p <> b.p
  UNION
  SELECT c."org", o FROM "commands" c, jsonb_array_elements_text(coalesce(c."changed"->'orgs', '[]'::jsonb)) o
   WHERE c."status" = 'changed' AND c."org" IS NOT NULL AND o <> c."org"
     AND jsonb_typeof(c."changed"->'shipments') = 'array' AND jsonb_array_length(c."changed"->'shipments') = 1
), "both" AS (
  SELECT "org", "partner" FROM "met" UNION SELECT "partner", "org" FROM "met"
), "pairs" AS (
  SELECT DISTINCT m."org", m."partner" FROM "both" m
    JOIN "orgs" a ON a."id" = m."org" AND a."kind" IN ('trading', 'broker', 'bank', 'carrier')
    JOIN "orgs" b ON b."id" = m."partner" AND b."kind" IN ('trading', 'broker', 'bank', 'carrier')
)
UPDATE "orgs" o SET "data" = jsonb_set(o."data", '{partners}', p."list")
  FROM (SELECT "org", jsonb_agg("partner" ORDER BY "partner") AS "list" FROM "pairs" GROUP BY "org") p
  WHERE o."id" = p."org";
