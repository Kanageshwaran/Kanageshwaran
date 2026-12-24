-- Historical supplied CSV snapshot; review newer edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='chem310' AND subject_id='chemistry') THEN RAISE EXCEPTION 'CHEM 310 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='b1ee2865-1300-42f4-914f-debb70bea8f3' AND course_id='chem310') THEN RAISE EXCEPTION 'CHEM 310 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Chemical calculations, problem-solving, and laboratory techniques.' WHERE id='chem310';
UPDATE public.assignments SET title='Project Example', description='Determining the concentration of an unknown acid through titration.', assignment_type='', demo_url='' WHERE id='b1ee2865-1300-42f4-914f-debb70bea8f3' AND course_id='chem310';
COMMIT;
