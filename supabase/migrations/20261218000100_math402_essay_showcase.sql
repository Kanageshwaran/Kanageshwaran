BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='math402' AND subject_id='mathematics') THEN RAISE EXCEPTION 'MATH 402 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='1b0c8eb6-89dc-4d18-8e88-c09baa8f4edf' AND course_id='math402') THEN RAISE EXCEPTION 'MATH 402 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Fall 2021. Calculus III. This selected archive is presented through the reading and reflection essay Calculus: Doorway to Explore New, with its proposal, outline and draft. New illustrations connect its themes to approximation, probability, motion and centroids.' WHERE id='math402';
UPDATE public.assignments SET title='Calculus: Doorway to Explore New', description='Essay showcase: read the original five-paragraph reflection in sections or continuously, explore three visual companions, and follow the idea-to-final writing process. Includes unchanged essay downloads, separately labeled mathematical clarifications, all nine source-file summaries and optional supporting handwritten work. Reading references are distinguished from submitted work.', assignment_type='Reading / Reflection / Essay', demo_url='/course/math402/assignment/essay' WHERE id='1b0c8eb6-89dc-4d18-8e88-c09baa8f4edf' AND course_id='math402';
COMMIT;
