BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='esl325' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESL 325 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='6ef3c9fc-07eb-4ece-8082-e486eaddd8bb' AND course_id='esl325') THEN RAISE EXCEPTION 'ESL 325 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Spring 2021. Advanced-Low Integrated Reading and Writing. A journal of personal narrative, reading responses, research, argument and reflections, with original source wording and revision stages.' WHERE id='esl325';
UPDATE public.assignments SET title='Finding My Voice', description='Finding My Voice: sixteen entries with twenty writing versions, including narrative and argument outlines, drafts and finals. Includes summary/response reading focus, research-to-essay links, reading controls, original downloads and a fifty-three-file inventory distinguishing other writers’ samples.', assignment_type='Writing / Literary Journal', demo_url='/course/esl325/assignment/explore' WHERE id='6ef3c9fc-07eb-4ece-8082-e486eaddd8bb' AND course_id='esl325';
COMMIT;
