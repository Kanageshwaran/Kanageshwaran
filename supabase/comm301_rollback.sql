-- Baseline verified Dec 23, 2026 (Pacific): assignment_type and demo_url were NULL. Review newer edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='comm301' AND subject_id='communication') THEN RAISE EXCEPTION 'COMM 301 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='0b0e1c38-60b6-4a6c-8b55-944f28633ccc' AND course_id='comm301') THEN RAISE EXCEPTION 'COMM 301 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Public speaking, persuasive/informative communication, and critical evaluation of messages.' WHERE id='comm301';
UPDATE public.assignments SET title='Project Example', description='Delivering a persuasive speech on a current social issue.', assignment_type=NULL, demo_url=NULL WHERE id='0b0e1c38-60b6-4a6c-8b55-944f28633ccc' AND course_id='comm301';
COMMIT;
