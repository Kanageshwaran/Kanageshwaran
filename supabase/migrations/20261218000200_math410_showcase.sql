BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='math410' AND subject_id='mathematics') THEN RAISE EXCEPTION 'MATH 410 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='1589b2e7-60e3-4244-8594-056491b7d7a9' AND course_id='math410') THEN RAISE EXCEPTION 'MATH 410 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Spring 2022. Introduction to Linear Algebra. Nine annotated early-course quizzes become a visual journey through parametric solutions, RREF, row operations, matrix actions, proof, determinants, Cramer’s rule and projection.' WHERE id='math410';
UPDATE public.assignments SET title='From Equations to Structure', description='From Equations to Structure: nine interactive exhibits tied to the supplied quiz work. Includes row-operation and elementary-matrix replays, a geometric matrix product, symmetry, determinant comparisons, Cramer column replacements and a corrected projection. All 24 files inventoried, 19 unchanged public PDFs and all 44 annotated scan pages available. Partial answers and instructor references remain distinct.', assignment_type='Linear Algebra / Interactive Visual Journey', demo_url='/course/math410/assignment/explore' WHERE id='1589b2e7-60e3-4244-8594-056491b7d7a9' AND course_id='math410';
COMMIT;
