-- Exact baseline supplied and verified by owner; proposal only, not executed here.
BEGIN;
SELECT id FROM public.courses WHERE id='artph300' FOR UPDATE;
SELECT id FROM public.assignments WHERE id='663093c1-93d0-47d2-a795-f2bf91bbabf4' AND course_id='artph300' FOR UPDATE;
DO $artph300$
DECLARE baseline jsonb := '{"course_id": "artph300", "assignment_id": "663093c1-93d0-47d2-a795-f2bf91bbabf4", "course": {"description": "Film photography techniques, history, gelatin silver process, C-41/E-6 film, and digital file management."}, "assignment": {"title": "Project Example", "description": "Created a portfolio of black-and-white and color prints using gelatin silver process and scanned digital files.", "assignment_type": null, "demo_url": null}}'::jsonb; target_state jsonb := '{"course_id": "artph300", "assignment_id": "663093c1-93d0-47d2-a795-f2bf91bbabf4", "course": {"description": "American River College, Spring 2023. Basic Film and Darkroom Photography: selected exhibition photographs, final-print studies and small film scans presented as an editorial portfolio."}, "assignment": {"title": "Light, held still.", "description": "A curated image-first selection: three titled exhibition photographs, three final-print studies, one selective-focus place study and six small film-scan frames. Historical course context; optimized derivatives only.", "assignment_type": "Photography / Selected Works", "demo_url": "/course/artph300/assignment/explore"}}'::jsonb; current_state jsonb;
BEGIN
IF NOT EXISTS(SELECT 1 FROM public.courses WHERE id='artph300' AND subject_id='art_photography') OR NOT EXISTS(SELECT 1 FROM public.assignments WHERE id='663093c1-93d0-47d2-a795-f2bf91bbabf4' AND course_id='artph300') THEN RAISE EXCEPTION 'ARTPH 300 identity guard failed'; END IF;
current_state := jsonb_build_object('course_id','artph300','assignment_id','663093c1-93d0-47d2-a795-f2bf91bbabf4','course',(SELECT jsonb_build_object('description',description) FROM public.courses WHERE id='artph300'),'assignment',(SELECT jsonb_build_object('title',title,'description',description,'assignment_type',assignment_type,'demo_url',demo_url) FROM public.assignments WHERE id='663093c1-93d0-47d2-a795-f2bf91bbabf4' AND course_id='artph300'));
IF current_state=target_state THEN RAISE NOTICE 'ARTPH 300 already at target; no updates'; RETURN; END IF;
IF current_state IS DISTINCT FROM baseline THEN RAISE EXCEPTION 'ARTPH 300 baseline changed; abort'; END IF;
UPDATE public.courses SET description=target_state->'course'->>'description' WHERE id='artph300';
UPDATE public.assignments SET title=target_state->'assignment'->>'title',description=target_state->'assignment'->>'description',assignment_type=target_state->'assignment'->>'assignment_type',demo_url=target_state->'assignment'->>'demo_url' WHERE id='663093c1-93d0-47d2-a795-f2bf91bbabf4' AND course_id='artph300';
END $artph300$;
COMMIT;
