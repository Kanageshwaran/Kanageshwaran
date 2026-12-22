BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='esl350' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESL 350 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='07503e83-2970-4c0b-9076-7f7725f62729' AND course_id='esl350') THEN RAISE EXCEPTION 'ESL 350 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Fall 2022. Critical Reading, Research and Writing through Literature. A reading-room journal of fiction, poetry, drama and novel analysis, with original writing and a camera ode.' WHERE id='esl350';
UPDATE public.assignments SET title='The Reading Room', description='The Reading Room: twelve writing pieces, including reading responses, a characterization paper, an unfinished theme draft, an author-and-novel research draft and an original ode. Includes stanza/word-note views, research-section focus, original downloads and a nineteen-file catalogue.', assignment_type='Writing / Literary Journal', demo_url='/course/esl350/assignment/explore' WHERE id='07503e83-2970-4c0b-9076-7f7725f62729' AND course_id='esl350';
COMMIT;
