-- Add only course metadata. No coursework, assignment, tool, or policy changes.
BEGIN;
SET LOCAL search_path = pg_catalog, public;
SET LOCAL lock_timeout = '5s';
LOCK TABLE public.courses, public.assignments, public.course_tools IN SHARE ROW EXCLUSIVE MODE;
DO $catalog$
DECLARE
  expected jsonb;
  present jsonb;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname=current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'Privileged migration role required';
  END IF;
  IF (SELECT count(*) FROM public.subjects WHERE id IN ('computer_science','fitness') AND is_visible) <> 2 THEN
    RAISE EXCEPTION 'Expected visible course subjects missing';
  END IF;
  SELECT jsonb_agg(to_jsonb(x) ORDER BY id) INTO expected
  FROM (VALUES
  ('ciss310','computer_science','CISS 310 - Network Security Fundamentals','Fall 2026','American River College, Fall 2026. Coursework in network security, cryptography, access control, threats and vulnerabilities, and security risk management.',23,true),
  ('fitns381','fitness','FITNS 381 - Weight Training','Fall 2026','American River College, Fall 2026. Weight training principles, safe resistance exercises, and designing a structured strength and conditioning program.',5,true),
  ('pact311','fitness','PACT 311 - Badminton II','Fall 2026','American River College, Fall 2026. Intermediate badminton techniques, rules, shot selection, and singles and doubles strategies.',6,true)
  ) AS x(id,subject_id,name,term,description,sort_order,is_visible);
  SELECT COALESCE(jsonb_agg(jsonb_build_object('id',id,'subject_id',subject_id,'name',name,'term',term,'description',description,'sort_order',sort_order,'is_visible',is_visible) ORDER BY id),'[]'::jsonb)
  INTO present FROM public.courses WHERE id IN ('ciss310','fitns381','pact311');
  IF EXISTS (SELECT 1 FROM public.assignments WHERE course_id IN ('ciss310','fitns381','pact311'))
     OR EXISTS (SELECT 1 FROM public.course_tools WHERE course_id IN ('ciss310','fitns381','pact311')) THEN
    RAISE EXCEPTION 'Existing child records; aborting';
  END IF;
  IF EXISTS (SELECT 1 FROM public.courses WHERE (subject_id='computer_science' AND sort_order=23 AND id<>'ciss310') OR (subject_id='fitness' AND sort_order=5 AND id<>'fitns381') OR (subject_id='fitness' AND sort_order=6 AND id<>'pact311')) THEN
    RAISE EXCEPTION 'Course sorting slot already occupied';
  END IF;
  IF present=expected THEN RAISE NOTICE 'Exact catalog target already exists; no changes'; RETURN; END IF;
  IF present <> '[]'::jsonb THEN RAISE EXCEPTION 'Partial, hidden or conflicting course found; aborting'; END IF;
  INSERT INTO public.courses (id,subject_id,name,term,description,sort_order,is_visible)
  VALUES
  ('ciss310','computer_science','CISS 310 - Network Security Fundamentals','Fall 2026','American River College, Fall 2026. Coursework in network security, cryptography, access control, threats and vulnerabilities, and security risk management.',23,true),
  ('fitns381','fitness','FITNS 381 - Weight Training','Fall 2026','American River College, Fall 2026. Weight training principles, safe resistance exercises, and designing a structured strength and conditioning program.',5,true),
  ('pact311','fitness','PACT 311 - Badminton II','Fall 2026','American River College, Fall 2026. Intermediate badminton techniques, rules, shot selection, and singles and doubles strategies.',6,true);
  SELECT jsonb_agg(jsonb_build_object('id',id,'subject_id',subject_id,'name',name,'term',term,'description',description,'sort_order',sort_order,'is_visible',is_visible) ORDER BY id)
  INTO present FROM public.courses WHERE id IN ('ciss310','fitns381','pact311');
  IF present IS DISTINCT FROM expected THEN RAISE EXCEPTION 'Inserted records differ from target'; END IF;
END $catalog$;
SELECT id,name,term,subject_id,sort_order,is_visible FROM public.courses WHERE id IN ('ciss310','fitns381','pact311') ORDER BY id;
COMMIT;
