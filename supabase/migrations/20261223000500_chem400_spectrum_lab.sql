BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='chem400' AND subject_id='chemistry') THEN RAISE EXCEPTION 'CHEM 400 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='3feff21d-5806-4741-8c5b-1f4e7118f8d3' AND course_id='chem400') THEN RAISE EXCEPTION 'CHEM 400 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Spring 2022. General Chemistry I: spectra, heat, molecular structure and acid-base reasoning presented through original coursework and a source-grounded visual data workbench.' WHERE id='chem400';
UPDATE public.assignments SET title='The Spectrum Lab',description='Sixteen lab/topic chapters plus homework and worksheet shelves. All 170 supplied files inventoried, with measured dye spectra, nine cooling traces, a titration derivative, calibration fits and carefully qualified calculation reviews.',assignment_type='Chemistry / Spectrum Lab',demo_url='/course/chem400/assignment/explore' WHERE id='3feff21d-5806-4741-8c5b-1f4e7118f8d3' AND course_id='chem400';
COMMIT;
