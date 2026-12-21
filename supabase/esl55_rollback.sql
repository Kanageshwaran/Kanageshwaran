-- Historical supplied CSV snapshot. Review newer edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='esl55' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESL 55 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='b03227cd-2da1-427e-82aa-7b7b6778c505' AND course_id='esl55') THEN RAISE EXCEPTION 'ESL 55 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Academic reading skills, essay writing, proofreading, and editing.' WHERE id='esl55';
UPDATE public.assignments SET title='Project Example', description='Essay on a selected reading.', assignment_type='', demo_url='' WHERE id='b03227cd-2da1-427e-82aa-7b7b6778c505' AND course_id='esl55';
COMMIT;
