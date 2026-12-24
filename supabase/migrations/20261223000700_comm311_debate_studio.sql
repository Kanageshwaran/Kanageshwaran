-- COMM 311 only. Install with guarded pre-change values.
-- Verified anonymous production read on 2026-12-24 UTC; explicit NULL retained.
BEGIN;
DO $$ BEGIN
 UPDATE public.courses SET description='American River College, Fall 2022. Argumentation and Debate: claims, evidence, counterargument and rebuttal review through verified student writing.'
 WHERE id='comm311' AND subject_id='communication' AND description IS NOT DISTINCT FROM 'Critical thinking, argumentation, debate techniques, and rhetorical strategies.';
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 311 course baseline changed; inspect before continuing'; END IF;
 UPDATE public.assignments SET title='The Debate Studio', description='Four team debate topics, an individual policy paper and a reading response. Explore source-based argument maps, clearly labeled new review prompts and original student writing. All 87 source files inventoried.', assignment_type='Argumentation / Writing Portfolio', demo_url='/course/comm311/assignment/explore'
 WHERE id='f8265f8c-0e80-4771-9766-5ccb7b3ae60b' AND course_id='comm311'
 AND title IS NOT DISTINCT FROM 'Project Example' AND description IS NOT DISTINCT FROM 'Participating in a formal debate on a controversial issue.' AND assignment_type IS NOT DISTINCT FROM NULL AND demo_url IS NOT DISTINCT FROM NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'COMM 311 assignment baseline changed; inspect before continuing'; END IF;
END $$;
COMMIT;
