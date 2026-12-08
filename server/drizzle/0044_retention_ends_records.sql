-- A file's audit lines and signatures end with it, ten years after it closes (the privacy notice; OD-73; audit SC-05):
-- the guards that keep them against any change let a row be deleted only inside the retention sweep's transaction,
-- which says so with the transaction-local setting sila.retention (ops/retention.ts endFiles).
CREATE OR REPLACE FUNCTION sila_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' AND current_setting('sila.retention', true) = 'on' THEN RETURN OLD; END IF;
  RAISE EXCEPTION 'the % table is append-only', TG_TABLE_NAME USING ERRCODE = 'insufficient_privilege';
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION sila_signature_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.state = 'pending' OR current_setting('sila.retention', true) = 'on' THEN RETURN OLD; END IF;
    RAISE EXCEPTION 'signatures are kept';
  END IF;
  IF OLD.state = 'used' AND ((to_jsonb(NEW) - 'ip' - 'user_agent') <> (to_jsonb(OLD) - 'ip' - 'user_agent')
     OR (NEW.ip IS NOT NULL AND NEW.ip IS DISTINCT FROM OLD.ip) OR (NEW.user_agent IS NOT NULL AND NEW.user_agent IS DISTINCT FROM OLD.user_agent)) THEN
    RAISE EXCEPTION 'a used signature does not change';
  END IF;
  IF NEW.digest <> OLD.digest OR NEW.nonce <> OLD.nonce OR NEW.title <> OLD.title OR NEW.fields <> OLD.fields OR NEW.org <> OLD.org OR NEW.person IS DISTINCT FROM OLD.person
     OR NEW.act IS DISTINCT FROM OLD.act OR NEW.act_digest IS DISTINCT FROM OLD.act_digest THEN
    RAISE EXCEPTION 'what was signed does not change';
  END IF;
  IF OLD.state = 'signed' AND (NEW.evidence IS DISTINCT FROM OLD.evidence OR NEW.method IS DISTINCT FROM OLD.method OR NEW.signed_at IS DISTINCT FROM OLD.signed_at) THEN
    RAISE EXCEPTION 'a signature does not change';
  END IF;
  RETURN NEW;
END $$;
