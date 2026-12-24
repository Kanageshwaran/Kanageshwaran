BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='phys410' AND subject_id='physics') THEN RAISE EXCEPTION 'PHYS 410 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='1c30b166-9948-450c-a0c6-5dc6320a4a5b' AND course_id='phys410') THEN RAISE EXCEPTION 'PHYS 410 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Fall 2022. Mechanics of Solids and Fluids: a source-grounded visual notebook of vectors, group mechanics labs, energy, rotation and equilibrium.' WHERE id='phys410';
UPDATE public.assignments SET title='The Mechanics Notebook',description='Twelve topic chapters, seven source workbooks and twenty-six preserved source files. Includes group credits, interactive vector/collision/rotation models, source formulas and carefully qualified corrections.',assignment_type='Physics / Mechanics Notebook',demo_url='/course/phys410/assignment/explore' WHERE id='1c30b166-9948-450c-a0c6-5dc6320a4a5b' AND course_id='phys410';
COMMIT;
