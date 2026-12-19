BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='math420' AND subject_id='mathematics') THEN RAISE EXCEPTION 'MATH 420 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='effd7c30-47b9-4b8e-8be0-23b95507896c' AND course_id='math420') THEN RAISE EXCEPTION 'MATH 420 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Fall 2023. Differential Equations. Explore selected handwritten quiz work through interactive solution curves, growth, draining tanks and power series, with a separate Laplace reference companion.' WHERE id='math420';
UPDATE public.assignments SET title='Patterns of Change', description='Patterns of Change: eight explorations from three handwritten quiz sets plus one transform-reference companion. Includes original scans, selected corrections, 39-file inventory and interactive models with step-by-step reasoning.', assignment_type='Differential Equations / Interactive Models', demo_url='/course/math420/assignment/explore' WHERE id='effd7c30-47b9-4b8e-8be0-23b95507896c' AND course_id='math420';
COMMIT;
