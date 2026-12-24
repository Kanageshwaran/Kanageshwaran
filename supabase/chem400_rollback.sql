-- Baseline verified Dec 23, 2026 (Pacific): assignment_type and demo_url were NULL. Review newer edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='chem400' AND subject_id='chemistry') THEN RAISE EXCEPTION 'CHEM 400 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='3feff21d-5806-4741-8c5b-1f4e7118f8d3' AND course_id='chem400') THEN RAISE EXCEPTION 'CHEM 400 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Stoichiometry, REDOX, gas laws, thermochemistry, and atomic structure.' WHERE id='chem400';
UPDATE public.assignments SET title='Project Example', description='Investigating the relationship between pressure and volume using Boyle’s Law.', assignment_type=NULL, demo_url=NULL WHERE id='3feff21d-5806-4741-8c5b-1f4e7118f8d3' AND course_id='chem400';
COMMIT;
