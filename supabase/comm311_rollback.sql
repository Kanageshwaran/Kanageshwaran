-- COMM 311 only. Rollback only if the installed metadata is unchanged.
-- Verified anonymous production read on 2026-12-24 UTC; explicit NULL retained.
BEGIN;
DO $$ BEGIN
 UPDATE public.courses SET description='Critical thinking, argumentation, debate techniques, and rhetorical strategies.'
 WHERE id='comm311' AND subject_id='communication' AND description IS NOT DISTINCT FROM 'American River College, Fall 2022. Argumentation and Debate: claims, evidence, counterargument and rebuttal review through verified student writing.';
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 311 course baseline changed; inspect before continuing'; END IF;
 UPDATE public.assignments SET title='Project Example', description='Participating in a formal debate on a controversial issue.', assignment_type=NULL, demo_url=NULL
 WHERE id='f8265f8c-0e80-4771-9766-5ccb7b3ae60b' AND course_id='comm311'
 AND title IS NOT DISTINCT FROM 'The Debate Studio' AND description IS NOT DISTINCT FROM 'Four team debate topics, an individual policy paper and a reading response. Explore source-based argument maps, clearly labeled new review prompts and original student writing. All 87 source files inventoried.' AND assignment_type IS NOT DISTINCT FROM 'Argumentation / Writing Portfolio' AND demo_url IS NOT DISTINCT FROM '/course/comm311/assignment/explore';
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 311 assignment baseline changed; inspect before continuing'; END IF;
END $$;
COMMIT;
