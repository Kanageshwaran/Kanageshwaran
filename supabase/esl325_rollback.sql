-- Historical supplied CSV snapshot. Review newer edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='esl325' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESL 325 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='6ef3c9fc-07eb-4ece-8082-e486eaddd8bb' AND course_id='esl325') THEN RAISE EXCEPTION 'ESL 325 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Critical reading, writing, research steps, and college-level texts.' WHERE id='esl325';
UPDATE public.assignments SET title='Project Example', description='Critical analysis of a chosen text.', assignment_type='', demo_url='' WHERE id='6ef3c9fc-07eb-4ece-8082-e486eaddd8bb' AND course_id='esl325';
COMMIT;
