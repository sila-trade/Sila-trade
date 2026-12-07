-- A used signature keeps what it proves; only the address and browser it was made from may be emptied, once their
-- five years are over (OD-73: auth/yearly.ts destroyOldKeys). Without this, the retention sweep stopped at the first
-- signature made before the year keys, and nothing after it ran: no file ever ended (audit SC-02).
CREATE OR REPLACE FUNCTION sila_signature_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.state = 'pending' THEN RETURN OLD; END IF;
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
