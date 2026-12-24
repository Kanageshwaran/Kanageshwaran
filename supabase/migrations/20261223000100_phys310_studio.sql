BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='phys310' AND subject_id='physics') THEN RAISE EXCEPTION 'PHYS 310 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='bc06cde8-554c-4162-b026-d1919894b210' AND course_id='phys310') THEN RAISE EXCEPTION 'PHYS 310 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Spring 2021. Conceptual Physics: a visual studio for motion, forces, energy and rotation, built from the supplied course archive and handwritten exam-correction notebook.' WHERE id='phys310';
UPDATE public.assignments SET title='The Physics Studio',description='Sixteen handwritten correction questions, eight new worksheet solutions, five interactive models and a twenty-three-file source archive. Original scans, checked steps and identified errors stay separate.',assignment_type='Physics / Visual Problem Studio',demo_url='/course/phys310/assignment/explore' WHERE id='bc06cde8-554c-4162-b026-d1919894b210' AND course_id='phys310';
COMMIT;
