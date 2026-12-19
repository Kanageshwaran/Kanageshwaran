-- Historical supplied CSV snapshot; review newer live edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='math410' AND subject_id='mathematics') THEN RAISE EXCEPTION 'MATH 410 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='1589b2e7-60e3-4244-8594-056491b7d7a9' AND course_id='math410') THEN RAISE EXCEPTION 'MATH 410 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Matrices, determinants, vector spaces, linear transformations, and eigenvectors.' WHERE id='math410';
UPDATE public.assignments SET title='Project Example: Economic Trend Modeling', description='Matrix operations, vector space theory, and eigenvalue analysis. Project: Using matrices to model economic trends.', assignment_type='', demo_url='' WHERE id='1589b2e7-60e3-4244-8594-056491b7d7a9' AND course_id='math410';
COMMIT;
