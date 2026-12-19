-- Historical supplied CSV snapshot. Review newer edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='esl315' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESL 315 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='8b96ff6d-0262-4ec0-b1cb-c0de02e3c761' AND course_id='esl315') THEN RAISE EXCEPTION 'ESL 315 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Academic reading skills, writing techniques, proofreading, and editing.' WHERE id='esl315';
UPDATE public.assignments SET title='Project Example', description='Research paper on a specific topic.', assignment_type='', demo_url='' WHERE id='8b96ff6d-0262-4ec0-b1cb-c0de02e3c761' AND course_id='esl315';
COMMIT;
