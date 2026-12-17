ALTER TABLE public.room_types ADD COLUMN IF NOT EXISTS "imageUrl" text;
CREATE TABLE IF NOT EXISTS public.room_photo_files (
  url text PRIMARY KEY,
  data bytea NOT NULL CHECK (octet_length(data) BETWEEN 1 AND 3500000),
  "createdAt" timestamptz(3) NOT NULL DEFAULT now()
);
ALTER TABLE public.room_photo_files ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS "room_photo_files_createdAt_idx" ON public.room_photo_files ("createdAt");
DO $$ DECLARE r text; BEGIN
  FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
    IF EXISTS (SELECT FROM pg_roles WHERE rolname=r) THEN
      EXECUTE format('REVOKE ALL ON public.room_photo_files FROM %I',r);
    END IF;
  END LOOP;
END $$;
-- Lock uploads before attaching them. Expired/deleted URLs must not become broken links.
CREATE OR REPLACE FUNCTION public.check_room_photo_file() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW."imageUrl" LIKE '/api/room-photos/%' THEN
    PERFORM 1 FROM public.room_photo_files WHERE url=NEW."imageUrl" FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Photo expired. Upload it again.'; END IF;
  END IF;
  RETURN NEW;
END $$;
-- Defer until commit so gallery reorders (delete + recreate) keep retained images.
CREATE OR REPLACE FUNCTION public.release_room_photo_file() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF OLD."imageUrl" LIKE '/api/room-photos/%' THEN
    PERFORM 1 FROM public.room_photo_files WHERE url=OLD."imageUrl" FOR UPDATE;
    DELETE FROM public.room_photo_files f WHERE f.url=OLD."imageUrl"
      AND NOT EXISTS (SELECT FROM public.room_images WHERE "imageUrl"=f.url)
      AND NOT EXISTS (SELECT FROM public.room_types WHERE "imageUrl"=f.url);
  END IF;
  RETURN NULL;
END $$;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['room_types','room_images'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS check_room_photo ON public.%I',t);
    EXECUTE format('CREATE TRIGGER check_room_photo BEFORE INSERT OR UPDATE OF "imageUrl" ON public.%I FOR EACH ROW EXECUTE FUNCTION public.check_room_photo_file()',t);
    EXECUTE format('DROP TRIGGER IF EXISTS release_room_photo ON public.%I',t);
    EXECUTE format('CREATE CONSTRAINT TRIGGER release_room_photo AFTER UPDATE OF "imageUrl" OR DELETE ON public.%I DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.release_room_photo_file()',t);
  END LOOP;
END $$;
