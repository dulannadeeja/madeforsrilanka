ALTER TABLE "experiences" ADD COLUMN "status" text DEFAULT 'live' NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_status_check" CHECK ("experiences"."status" in ('live', 'hidden'));--> statement-breakpoint
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_id_check" CHECK ("experiences"."id" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');--> statement-breakpoint
-- Things to do are safe to change (Dulan, 2026-12-05, full safety set). Existing rows stay "live" (the default above).
-- 1. A thing's id is its page address, and trips, bookings and held prices use it: it never changes.
CREATE OR REPLACE FUNCTION experiences_keep_id() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.id <> OLD.id THEN
    RAISE EXCEPTION 'A thing to do keeps its id: "%" cannot become "%"', OLD.id, NEW.id;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER experiences_keep_id BEFORE UPDATE OF id ON experiences FOR EACH ROW EXECUTE FUNCTION experiences_keep_id();
--> statement-breakpoint
-- 2. A thing that a trip day or a place still uses cannot be deleted (hide it instead), even with plain SQL.
CREATE OR REPLACE FUNCTION experiences_not_in_use() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM trip_days d WHERE OLD.id = ANY(d.included) OR OLD.id = ANY(d.add_ons))
     OR EXISTS (SELECT 1 FROM places p WHERE OLD.id = ANY(p.things_to_do)) THEN
    RAISE EXCEPTION 'Thing to do "%" is used by a trip or a place: hide it instead of deleting it', OLD.id;
  END IF;
  RETURN OLD;
END $$;
--> statement-breakpoint
CREATE TRIGGER experiences_not_in_use BEFORE DELETE ON experiences FOR EACH ROW EXECUTE FUNCTION experiences_not_in_use();
--> statement-breakpoint
-- 3. A trip day can only point to things that exist (tickets included and extras).
CREATE OR REPLACE FUNCTION trip_days_things_exist() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE missing text;
BEGIN
  SELECT u.x INTO missing FROM unnest(NEW.included || NEW.add_ons) AS u(x)
    WHERE NOT EXISTS (SELECT 1 FROM experiences e WHERE e.id = u.x) LIMIT 1;
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'Trip day points to a thing to do that does not exist: "%"', missing;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER trip_days_things_exist BEFORE INSERT OR UPDATE OF included, add_ons ON trip_days FOR EACH ROW EXECUTE FUNCTION trip_days_things_exist();
--> statement-breakpoint
-- 4. A place can only list things that exist.
CREATE OR REPLACE FUNCTION places_things_exist() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE missing text;
BEGIN
  SELECT u.x INTO missing FROM unnest(NEW.things_to_do) AS u(x)
    WHERE NOT EXISTS (SELECT 1 FROM experiences e WHERE e.id = u.x) LIMIT 1;
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'Place "%" points to a thing to do that does not exist: "%"', NEW.id, missing;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER places_things_exist BEFORE INSERT OR UPDATE OF things_to_do ON places FOR EACH ROW EXECUTE FUNCTION places_things_exist();
