-- COMM 325 only. Install; already-applied exact values are a safe no-op.
-- Verified production baseline 2026-12-24 UTC; original NULLs retained.
BEGIN;
DO $comm325$ BEGIN
 PERFORM id FROM public.courses WHERE id='comm325' AND subject_id='communication' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 325 course missing'; END IF;
 PERFORM id FROM public.assignments WHERE id='45275973-0a05-4863-9c84-0e82f398859e' AND course_id='comm325' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 325 assignment missing'; END IF;
 IF EXISTS(SELECT 1 FROM public.courses WHERE id='comm325' AND description IS NOT DISTINCT FROM 'American River College, Spring 2023. Intercultural Communication explored through clearly fictional, respectful practice in cultural context, communication barriers and proxemics. Private coursework remains inventory-only.')
 AND EXISTS(SELECT 1 FROM public.assignments WHERE id='45275973-0a05-4863-9c84-0e82f398859e' AND course_id='comm325' AND title IS NOT DISTINCT FROM 'Shared Context' AND description IS NOT DISTINCT FROM 'Three compact fictional practice stations with response choices and explanations. All 37 sources privately inventoried; neutral public metadata only, zero originals or personal excerpts.' AND assignment_type IS NOT DISTINCT FROM 'Intercultural Communication / Fictional Practice Studio' AND demo_url IS NOT DISTINCT FROM '/course/comm325/assignment/explore')
 THEN RAISE NOTICE 'COMM 325 already in target state; no changes'; RETURN; END IF;
 UPDATE public.courses SET description='American River College, Spring 2023. Intercultural Communication explored through clearly fictional, respectful practice in cultural context, communication barriers and proxemics. Private coursework remains inventory-only.'
 WHERE id='comm325' AND subject_id='communication' AND description IS NOT DISTINCT FROM 'Intercultural communication and effective communication in diverse settings.';
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 325 course baseline changed; inspect before continuing'; END IF;
 UPDATE public.assignments SET title='Shared Context', description='Three compact fictional practice stations with response choices and explanations. All 37 sources privately inventoried; neutral public metadata only, zero originals or personal excerpts.', assignment_type='Intercultural Communication / Fictional Practice Studio', demo_url='/course/comm325/assignment/explore'
 WHERE id='45275973-0a05-4863-9c84-0e82f398859e' AND course_id='comm325' AND title IS NOT DISTINCT FROM 'Project Example' AND description IS NOT DISTINCT FROM 'Analyzing and presenting on communication challenges in a multicultural workplace.' AND assignment_type IS NOT DISTINCT FROM NULL AND demo_url IS NOT DISTINCT FROM NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 325 assignment baseline changed; inspect before continuing'; END IF;
END $comm325$;
COMMIT;
