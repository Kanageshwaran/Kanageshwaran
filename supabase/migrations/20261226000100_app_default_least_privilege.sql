-- Future app objects must opt in to public access; no existing rows or grants changed.
BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL PRIVILEGES ON TABLES FROM anon, authenticated, PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL PRIVILEGES ON SEQUENCES FROM anon, authenticated, PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated, PUBLIC;
-- A per-schema revoke cannot override the global PUBLIC EXECUTE default.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
-- Keep the live deny-access intent versioned; private backup tables may not exist on fresh projects.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['backup_before_security_fix_about_page','backup_before_security_fix_activities','backup_before_security_fix_assignments','backup_before_security_fix_course_tools','backup_before_security_fix_courses','backup_before_security_fix_subjects','contact_messages'] LOOP
    IF to_regclass('public.'||t) IS NOT NULL THEN
      IF NOT EXISTS (SELECT 1 FROM pg_class c WHERE c.oid=to_regclass('public.'||t) AND c.relrowsecurity) THEN RAISE EXCEPTION 'Unexpected private-table RLS state: %',t; END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_policy p WHERE p.polrelid=to_regclass('public.'||t) AND p.polname='deny_client_access') THEN
        EXECUTE format('CREATE POLICY deny_client_access ON public.%I AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false)',t);
      END IF;
    END IF;
  END LOOP;
END $$;
-- Preserve all existing published grants, RLS, views and data. Supabase-managed role defaults are not edited.
COMMIT;
