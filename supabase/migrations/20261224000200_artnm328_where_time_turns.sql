-- Exact owner-confirmed baseline; proposal only, not executed here.
BEGIN;
SELECT id FROM public.courses WHERE id='artnm328' FOR UPDATE;
SELECT id FROM public.assignments WHERE id='0e631ff0-0e30-4bda-b68c-93b1bca7a7c3' AND course_id='artnm328' FOR UPDATE;
DO $artnm328$
DECLARE baseline jsonb := '{"course_id": "artnm328", "assignment_id": "0e631ff0-0e30-4bda-b68c-93b1bca7a7c3", "course": {"description": "Digital photography, editing, compositing, design fundamentals, and color theory."}, "assignment": {"title": "Project Example", "description": "Created edited and composited photographic works using design principles.", "assignment_type": null, "demo_url": null}}'::jsonb; target_state jsonb := '{"course_id": "artnm328", "assignment_id": "0e631ff0-0e30-4bda-b68c-93b1bca7a7c3", "course": {"description": "American River College, Fall 2025. Beginning Digital Photo Imagery: a five-image seasonal visual essay and a separate documented self-portrait comparison, presented as selected course work."}, "assignment": {"title": "Where time turns.", "description": "Five images in the owner-selected order: golden canopy, autumn walk, clock at midpoint, misty river, beneath the bridge. A separate section preserves the existing self-portrait before/after comparison.", "assignment_type": "Digital Imagery / Selected Works", "demo_url": "/course/artnm328/assignment/explore"}}'::jsonb; current_state jsonb;
BEGIN
IF NOT EXISTS(SELECT 1 FROM public.courses WHERE id='artnm328' AND subject_id='art_photography') OR NOT EXISTS(SELECT 1 FROM public.assignments WHERE id='0e631ff0-0e30-4bda-b68c-93b1bca7a7c3' AND course_id='artnm328') THEN RAISE EXCEPTION 'ARTNM 328 identity guard failed'; END IF;
current_state := jsonb_build_object('course_id','artnm328','assignment_id','0e631ff0-0e30-4bda-b68c-93b1bca7a7c3','course',(SELECT jsonb_build_object('description',description) FROM public.courses WHERE id='artnm328'),'assignment',(SELECT jsonb_build_object('title',title,'description',description,'assignment_type',assignment_type,'demo_url',demo_url) FROM public.assignments WHERE id='0e631ff0-0e30-4bda-b68c-93b1bca7a7c3' AND course_id='artnm328'));
IF current_state=target_state THEN RAISE NOTICE 'ARTNM 328 already at target; no updates'; RETURN; END IF;
IF current_state IS DISTINCT FROM baseline THEN RAISE EXCEPTION 'ARTNM 328 baseline changed; abort'; END IF;
UPDATE public.courses SET description=target_state->'course'->>'description' WHERE id='artnm328';
UPDATE public.assignments SET title=target_state->'assignment'->>'title',description=target_state->'assignment'->>'description',assignment_type=target_state->'assignment'->>'assignment_type',demo_url=target_state->'assignment'->>'demo_url' WHERE id='0e631ff0-0e30-4bda-b68c-93b1bca7a7c3' AND course_id='artnm328';
END $artnm328$;
COMMIT;
