BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='esl55' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESL 55 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='b03227cd-2da1-427e-82aa-7b7b6778c505' AND course_id='esl55') THEN RAISE EXCEPTION 'ESL 55 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Spring 2020. Intermediate-Mid Integrated Reading and Writing. A manuscript journal of essays, journals, freewrites and reading responses, with original pages and prewrite/draft/final comparisons.' WHERE id='esl55';
UPDATE public.assignments SET title='First Pages', description='First Pages: eighteen entries with twenty-two writing versions. Includes all thirty-seven scanned pages, a typed home-country essay, page selection and zoom, stage comparison, topic search and a twenty-four-file catalogue. The practice-letter public copy omits contact blocks.', assignment_type='Writing / Literary Journal', demo_url='/course/esl55/assignment/explore' WHERE id='b03227cd-2da1-427e-82aa-7b7b6778c505' AND course_id='esl55';
COMMIT;
