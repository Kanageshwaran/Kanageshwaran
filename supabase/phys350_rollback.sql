-- Historical supplied CSV snapshot; review later edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='phys350' AND subject_id='physics') THEN RAISE EXCEPTION 'PHYS 350 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='282cd67c-268e-4c9b-a073-affb17b79cf4' AND course_id='phys350') THEN RAISE EXCEPTION 'PHYS 350 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Mechanics, fluids, waves, sound, heat, and thermodynamics.' WHERE id='phys350';
UPDATE public.assignments SET title='Project Example', description='Experiment measuring sound velocity using resonance tube.', assignment_type='', demo_url='' WHERE id='282cd67c-268e-4c9b-a073-affb17b79cf4' AND course_id='phys350';
COMMIT;
