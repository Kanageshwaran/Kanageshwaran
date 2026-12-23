BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='eslw340' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESLW 340 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='ef1e11a2-aed1-4029-8fa0-f70c2a0622c8' AND course_id='eslw340') THEN RAISE EXCEPTION 'ESLW 340 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='American River College, Fall 2021. Advanced Composition: a journal of identity, research and revision, with original essays, outlines and reading responses.' WHERE id='eslw340';
UPDATE public.assignments SET title='Identity, in Draft',description='Eleven journal entries group eighteen writing and planning documents. Includes original downloads, version comparison, a five-lens research reader and a twenty-four-file catalogue.',assignment_type='Writing / Composition Journal',demo_url='/course/eslw340/assignment/explore' WHERE id='ef1e11a2-aed1-4029-8fa0-f70c2a0622c8' AND course_id='eslw340';
COMMIT;
