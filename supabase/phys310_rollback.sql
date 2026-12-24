-- Historical supplied CSV snapshot; review later edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='phys310' AND subject_id='physics') THEN RAISE EXCEPTION 'PHYS 310 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='bc06cde8-554c-4162-b026-d1919894b210' AND course_id='phys310') THEN RAISE EXCEPTION 'PHYS 310 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Motion, gravity, heat, sound, electricity, magnetism, light, and atomic/nuclear physics.' WHERE id='phys310';
UPDATE public.assignments SET title='Project Example', description='Presentation on Newton’s laws applied to daily life (e.g., car crashes).', assignment_type='', demo_url='' WHERE id='bc06cde8-554c-4162-b026-d1919894b210' AND course_id='phys310';
COMMIT;
