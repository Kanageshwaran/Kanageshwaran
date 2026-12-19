-- Historical supplied CSV snapshot; review newer live edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='math420' AND subject_id='mathematics') THEN RAISE EXCEPTION 'MATH 420 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='effd7c30-47b9-4b8e-8be0-23b95507896c' AND course_id='math420') THEN RAISE EXCEPTION 'MATH 420 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Ordinary differential equations, systems of equations, and applications.' WHERE id='math420';
UPDATE public.assignments SET title='Project Example: Population Dynamics', description='Solving ODEs and applying techniques to physical systems. Project: Modeling population dynamics with ODEs.', assignment_type='', demo_url='' WHERE id='effd7c30-47b9-4b8e-8be0-23b95507896c' AND course_id='math420';
COMMIT;
