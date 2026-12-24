BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='phys350' AND subject_id='physics') THEN RAISE EXCEPTION 'PHYS 350 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='282cd67c-268e-4c9b-a073-affb17b79cf4' AND course_id='phys350') THEN RAISE EXCEPTION 'PHYS 350 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Spring 2022. General Physics I: a visual lab notebook of measurement, mechanics, model fitting, oscillations and buoyancy, grounded in the supplied course archive.' WHERE id='phys350';
UPDATE public.assignments SET title='The Lab Notebook',description='Nine lab chapters, ten source workbooks, interactive data plots and model checks, plus a graded-exam reflection and a thirty-two-file archive. Original files, sample data and new corrections are distinguished.',assignment_type='Physics / Experimental Lab Notebook',demo_url='/course/phys350/assignment/explore' WHERE id='282cd67c-268e-4c9b-a073-affb17b79cf4' AND course_id='phys350';
COMMIT;
