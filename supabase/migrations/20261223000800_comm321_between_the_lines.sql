-- COMM 321 only. Install; already-applied exact values are a safe no-op.
-- Verified production baseline 2026-12-24 UTC; original NULLs retained.
BEGIN;
DO $comm321$ BEGIN
 PERFORM id FROM public.courses WHERE id='comm321' AND subject_id='communication' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 321 course missing'; END IF;
 PERFORM id FROM public.assignments WHERE id='50e1f13c-4578-4a2e-8b67-4f5c1fc6fa98' AND course_id='comm321' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 321 assignment missing'; END IF;
 IF EXISTS(SELECT 1 FROM public.courses WHERE id='comm321' AND description IS NOT DISTINCT FROM 'American River College, Spring 2025. Interpersonal Communication: listening, self-concept, perception and conflict explored through clearly labeled fictional practice, with private coursework retained inventory-only.')
 AND EXISTS(SELECT 1 FROM public.assignments WHERE id='50e1f13c-4578-4a2e-8b67-4f5c1fc6fa98' AND course_id='comm321' AND title IS NOT DISTINCT FROM 'Between the Lines' AND description IS NOT DISTINCT FROM 'Four accessible fictional practice stations with response choices and explanations. All 52 course source files inventoried; zero public originals, personal excerpts or third-party teaching materials.' AND assignment_type IS NOT DISTINCT FROM 'Interpersonal Communication / Fictional Practice Studio' AND demo_url IS NOT DISTINCT FROM '/course/comm321/assignment/explore')
 THEN RAISE NOTICE 'COMM 321 already in target state; no changes'; RETURN; END IF;
 UPDATE public.courses SET description='American River College, Spring 2025. Interpersonal Communication: listening, self-concept, perception and conflict explored through clearly labeled fictional practice, with private coursework retained inventory-only.'
 WHERE id='comm321' AND subject_id='communication' AND description IS NOT DISTINCT FROM 'Interpersonal communication theory and practice, including perception, listening, verbal and nonverbal communication, relationships, conflict, power, and professional communication.';
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 321 course baseline changed; inspect before continuing'; END IF;
 UPDATE public.assignments SET title='Between the Lines', description='Four accessible fictional practice stations with response choices and explanations. All 52 course source files inventoried; zero public originals, personal excerpts or third-party teaching materials.', assignment_type='Interpersonal Communication / Fictional Practice Studio', demo_url='/course/comm321/assignment/explore'
 WHERE id='50e1f13c-4578-4a2e-8b67-4f5c1fc6fa98' AND course_id='comm321' AND title IS NOT DISTINCT FROM 'Project Example' AND description IS NOT DISTINCT FROM 'Completed interpersonal communication analysis focused on listening, conflict, perception, and professional relationship communication.' AND assignment_type IS NOT DISTINCT FROM NULL AND demo_url IS NOT DISTINCT FROM NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 321 assignment baseline changed; inspect before continuing'; END IF;
END $comm321$;
COMMIT;
