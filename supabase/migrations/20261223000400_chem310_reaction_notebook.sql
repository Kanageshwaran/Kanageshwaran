BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='chem310' AND subject_id='chemistry') THEN RAISE EXCEPTION 'CHEM 310 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='b1ee2865-1300-42f4-914f-debb70bea8f3' AND course_id='chem310') THEN RAISE EXCEPTION 'CHEM 310 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Fall 2021. Chemical Calculations: a visual reaction notebook connecting handwritten coursework, laboratory reports and checked chemical reasoning.' WHERE id='chem310';
UPDATE public.assignments SET title='The Reaction Notebook',description='Four lab stories and twelve concept chapters, with fifty public originals and all fifty-three uploaded files inventoried. Includes interactive atom balancing, molecular geometry, mass ledgers and carefully qualified calculation reviews.',assignment_type='Chemistry / Reaction Notebook',demo_url='/course/chem310/assignment/explore' WHERE id='b1ee2865-1300-42f4-914f-debb70bea8f3' AND course_id='chem310';
COMMIT;
