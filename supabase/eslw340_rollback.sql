-- Historical supplied CSV snapshot; review later edits before restoring.
BEGIN;
DO $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.courses WHERE id='eslw340' AND subject_id='english_esl') THEN RAISE EXCEPTION 'ESLW 340 course missing'; END IF;
IF NOT EXISTS (SELECT 1 FROM public.assignments WHERE id='ef1e11a2-aed1-4029-8fa0-f70c2a0622c8' AND course_id='eslw340') THEN RAISE EXCEPTION 'ESLW 340 assignment missing'; END IF;
END $$;
UPDATE public.courses SET description='Advanced composition, academic writing, research-based essays, critical thinking, revision, and college-level written communication.' WHERE id='eslw340';
UPDATE public.assignments SET title='Project Example', description='Completed advanced composition writing with research, revision, critical thinking, and college-level academic writing.', assignment_type='', demo_url='' WHERE id='ef1e11a2-aed1-4029-8fa0-f70c2a0622c8' AND course_id='eslw340';
COMMIT;
