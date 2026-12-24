-- Historical supplied CSV snapshot; review later edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='phys410' AND subject_id='physics') THEN RAISE EXCEPTION 'PHYS 410 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='1c30b166-9948-450c-a0c6-5dc6320a4a5b' AND course_id='phys410') THEN RAISE EXCEPTION 'PHYS 410 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Calculus-based mechanics of particles/rigid bodies and fluid mechanics.' WHERE id='phys410';
UPDATE public.assignments SET title='Project Example', description='Analyzing satellite motion using differential equations and gravitational forces.', assignment_type='', demo_url='' WHERE id='1c30b166-9948-450c-a0c6-5dc6320a4a5b' AND course_id='phys410';
COMMIT;
