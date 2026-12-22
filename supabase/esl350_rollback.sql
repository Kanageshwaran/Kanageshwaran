-- Historical supplied CSV snapshot. Review newer edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='esl350' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESL 350 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='07503e83-2970-4c0b-9076-7f7725f62729' AND course_id='esl350') THEN RAISE EXCEPTION 'ESL 350 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Culturally diverse literature, reading analysis, and research skills.' WHERE id='esl350';
UPDATE public.assignments SET title='Project Example', description='Research project on multicultural literature.', assignment_type='', demo_url='' WHERE id='07503e83-2970-4c0b-9076-7f7725f62729' AND course_id='esl350';
COMMIT;
