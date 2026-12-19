-- Historical supplied CSV snapshot; review newer live edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='math402' AND subject_id='mathematics') THEN RAISE EXCEPTION 'MATH 402 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='1b0c8eb6-89dc-4d18-8e88-c09baa8f4edf' AND course_id='math402') THEN RAISE EXCEPTION 'MATH 402 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Multivariate functions, partial derivatives, and vector calculus theorems.' WHERE id='math402';
UPDATE public.assignments SET title='Project Example: Fluid Flow via Line Integrals', description='Computing partial derivatives and applying vector calculus concepts. Project: Analyzing fluid flow using line integrals.', assignment_type='', demo_url='' WHERE id='1b0c8eb6-89dc-4d18-8e88-c09baa8f4edf' AND course_id='math402';
COMMIT;
