BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='esl315' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESL 315 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='8b96ff6d-0262-4ec0-b1cb-c0de02e3c761' AND course_id='esl315') THEN RAISE EXCEPTION 'ESL 315 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Fall 2020. Intermediate-High Integrated Reading and Writing. A literary journal of essays, personal narratives and reading responses, with original wording, drafts and annotated work.' WHERE id='esl315';
UPDATE public.assignments SET title='Between the Lines', description='Between the Lines: fifteen journal entries with twenty-two text versions, including outlines, drafts, final essays and a partial comparison. Includes topic and text search, reading controls, draft comparison, two annotated PDF companions and a fifty-file source catalogue.', assignment_type='Writing / Literary Journal', demo_url='/course/esl315/assignment/explore' WHERE id='8b96ff6d-0262-4ec0-b1cb-c0de02e3c761' AND course_id='esl315';
COMMIT;
