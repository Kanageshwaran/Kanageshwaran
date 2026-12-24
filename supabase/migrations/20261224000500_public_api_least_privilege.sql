-- Public portfolio read-only API: no data or Storage changes.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = pg_catalog, public;
DO $hardening$
DECLARE r record; role_name text; expected jsonb; actual jsonb;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname=current_user AND (rolsuper OR rolbypassrls)) THEN RAISE EXCEPTION 'Privileged migration role required'; END IF;
  FOR r IN SELECT * FROM (VALUES
    ('subjects','is_visible','Public can read visible subjects','public_read_subjects'),
    ('courses','is_visible AND EXISTS (SELECT 1 FROM public.subjects s WHERE s.id=courses.subject_id AND s.is_visible)','Public can read visible courses','public_read_courses'),
    ('assignments','is_visible AND EXISTS (SELECT 1 FROM public.courses c WHERE c.id=assignments.course_id AND c.is_visible)','Public can read visible assignments','public_read_assignments'),
    ('course_tools','EXISTS (SELECT 1 FROM public.courses c WHERE c.id=course_tools.course_id AND c.is_visible)','Public can read course tools','public_read_course_tools'),
    ('activities','is_visible','Public can read visible activities','public_read_activities'),
    ('social_links','is_visible','Public can read visible social links','public_read_social_links'),
    ('about_page','is_visible','Public can read visible about page','public_read_about_page'),
    ('profile','true','Public can read profile','public_read_profile'),
    ('media_assets','true','Public can read media assets','public_read_media_assets')
  ) AS v(tab,condition,old_policy,legacy_policy) LOOP
    IF to_regclass('public.'||r.tab) IS NULL THEN RAISE EXCEPTION 'Missing expected live table %',r.tab; END IF;
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',r.tab);
    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM PUBLIC, anon, authenticated',r.tab);
    EXECUTE format('GRANT SELECT ON TABLE public.%I TO anon, authenticated',r.tab);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',r.old_policy,r.tab);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',r.legacy_policy,r.tab);
    EXECUTE format('DROP POLICY IF EXISTS portfolio_read_visible ON public.%I',r.tab);
    EXECUTE format('DROP POLICY IF EXISTS portfolio_visibility_guard ON public.%I',r.tab);
    EXECUTE format('CREATE POLICY portfolio_read_visible ON public.%I FOR SELECT TO anon,authenticated USING (%s)',r.tab,r.condition);
    EXECUTE format('CREATE POLICY portfolio_visibility_guard ON public.%I AS RESTRICTIVE FOR SELECT TO anon,authenticated USING (%s)',r.tab,r.condition);
  END LOOP;
  FOR r IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND (c.relname='contact_messages' OR c.relname IN ('backup_before_security_fix_about_page','backup_before_security_fix_activities','backup_before_security_fix_assignments','backup_before_security_fix_course_tools','backup_before_security_fix_courses','backup_before_security_fix_subjects')) LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',r.relname);
    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM PUBLIC, anon, authenticated',r.relname);
  END LOOP;
  DROP POLICY IF EXISTS public_insert_contact_messages ON public.contact_messages;
  DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
  FOR r IN SELECT unnest(ARRAY['activities_count','courses_with_counts','subjects_with_counts']) AS view_name LOOP
    IF to_regclass('public.'||r.view_name) IS NULL THEN RAISE EXCEPTION 'Missing expected count view %',r.view_name; END IF;
    EXECUTE format('ALTER VIEW public.%I SET (security_invoker=true)',r.view_name);
    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM PUBLIC, anon, authenticated',r.view_name);
    EXECUTE format('GRANT SELECT ON TABLE public.%I TO anon, authenticated',r.view_name);
  END LOOP;
  FOR role_name IN SELECT unnest(ARRAY['anon','authenticated']) LOOP
    FOR r IN SELECT c.oid,c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND (c.relname IN ('profile','media_assets','social_links','subjects','courses','assignments','course_tools','activities','about_page','contact_messages','subjects_with_counts','courses_with_counts','activities_count') OR c.relname LIKE 'backup_before_security_fix_%') LOOP
      IF has_table_privilege(role_name,r.oid,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') THEN RAISE EXCEPTION 'Unexpected write privilege % %',role_name,r.relname; END IF;
      IF (r.relname='contact_messages' OR r.relname LIKE 'backup_before_security_fix_%') AND has_table_privilege(role_name,r.oid,'SELECT') THEN RAISE EXCEPTION 'Private table still readable % %',role_name,r.relname; END IF;
    END LOOP;
  END LOOP;
  SELECT jsonb_build_array((SELECT count(*) FROM public.subjects WHERE is_visible),(SELECT count(*) FROM public.courses c JOIN public.subjects s ON s.id=c.subject_id WHERE c.is_visible AND s.is_visible),(SELECT count(*) FROM public.assignments a JOIN public.courses c ON c.id=a.course_id JOIN public.subjects s ON s.id=c.subject_id WHERE a.is_visible AND c.is_visible AND s.is_visible),(SELECT count(*) FROM public.course_tools t JOIN public.courses c ON c.id=t.course_id JOIN public.subjects s ON s.id=c.subject_id WHERE c.is_visible AND s.is_visible),(SELECT count(*) FROM public.profile),(SELECT count(*) FROM public.media_assets),(SELECT count(*) FROM public.activities WHERE is_visible),(SELECT count(*) FROM public.social_links WHERE is_visible),(SELECT count(*) FROM public.about_page WHERE is_visible)) INTO expected;
  PERFORM set_config('portfolio.expected_public_counts',expected::text,true);
END $hardening$;
SET LOCAL ROLE anon;
DO $verify$
DECLARE actual jsonb;
BEGIN
  SELECT jsonb_build_array((SELECT count(*) FROM public.subjects),(SELECT count(*) FROM public.courses),(SELECT count(*) FROM public.assignments),(SELECT count(*) FROM public.course_tools),(SELECT count(*) FROM public.profile),(SELECT count(*) FROM public.media_assets),(SELECT count(*) FROM public.activities),(SELECT count(*) FROM public.social_links),(SELECT count(*) FROM public.about_page)) INTO actual;
  IF actual IS DISTINCT FROM current_setting('portfolio.expected_public_counts')::jsonb THEN RAISE EXCEPTION 'Public row totals do not match intended visible records'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profile) OR NOT EXISTS (SELECT 1 FROM public.courses WHERE id='artph360') OR NOT EXISTS (SELECT 1 FROM public.assignments WHERE course_id='artph360') OR NOT EXISTS (SELECT 1 FROM public.courses WHERE id='ciss310') OR NOT EXISTS (SELECT 1 FROM public.subjects_with_counts) OR NOT EXISTS (SELECT 1 FROM public.courses_with_counts) OR NOT EXISTS (SELECT 1 FROM public.activities_count) THEN RAISE EXCEPTION 'Public smoke check failed'; END IF;
END $verify$;
RESET ROLE;
SELECT 'Verified read-only API and visible record counts' AS result;
COMMIT;
