BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='comm301' AND subject_id='communication') THEN RAISE EXCEPTION 'COMM 301 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='0b0e1c38-60b6-4a6c-8b55-944f28633ccc' AND course_id='comm301') THEN RAISE EXCEPTION 'COMM 301 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Summer 2022. Introduction to Public Speaking: student speech writing, audience adaptation, persuasive organization and reflection, presented through a communications-themed writing studio.' WHERE id='comm301';
UPDATE public.assignments SET title='The Speaker''s Studio',description='Four speech forms and an unfinished proposal, with student-only extracts, cue-card views, a reported classroom poll and transparent reading-pace estimates. All 33 sources inventoried; private and unapproved materials remain inventory-only.',assignment_type='Communication / Speech Portfolio',demo_url='/course/comm301/assignment/explore' WHERE id='0b0e1c38-60b6-4a6c-8b55-944f28633ccc' AND course_id='comm301';
COMMIT;
