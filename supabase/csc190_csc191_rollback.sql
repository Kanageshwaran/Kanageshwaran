-- Reverse the exact CSC190 and CSC191 SOL metadata state. Privileged owner/migration role only.
-- Review before application. Preserves both existing course and assignment IDs.
BEGIN;
SET LOCAL row_security=off;
SET LOCAL search_path=pg_catalog,public;
LOCK TABLE public.courses,public.assignments IN SHARE ROW EXCLUSIVE MODE;
DO $capstone$
DECLARE
  baseline_state jsonb := '{"courses":[{"id":"csc190","subject_id":"computer_science","name":"CSC 190 - Senior Project Part I","description":"Client requirements, charter, Agile planning, Figma prototypes, and initial design for the two-semester Spring of Life Church App capstone.","term":"Spring 2025","sort_order":19,"is_visible":true},{"id":"csc191","subject_id":"computer_science","name":"CSC 191 - Senior Project Part II","description":"Team implementation, database-backed mobile workflows, Docker development setup, testing, and handover and deployment planning for the Spring of Life Church App.","term":"Fall 2025","sort_order":20,"is_visible":true}],"assignments":[{"id":"0b6d2766-3556-4096-baa8-e05cefd4f425","course_id":"csc190","title":"Spring of Life Church App - Planning and Design","description":"CSC 190 Spring 2025: client charter, requirements, planning, prototypes, and design scope. View the shared two-semester capstone case study.","assignment_type":"Senior Capstone / Part I","github_url":null,"github_link":null,"demo_url":"/project/sol","report_url":null,"sort_order":1,"is_visible":true},{"id":"edf407e0-ddec-42d4-bdac-c53758832646","course_id":"csc191","title":"Spring of Life Church App - Implementation and Testing","description":"CSC 191 Fall 2025: team implementation, personal contribution evidence, development tooling, historical testing, and handover planning. View the shared capstone; no production deployment claim.","assignment_type":"Senior Capstone / Part II","github_url":null,"github_link":null,"demo_url":"/project/sol","report_url":null,"sort_order":1,"is_visible":true}]}'::jsonb;
  target_state jsonb := '{"courses":[{"id":"csc190","subject_id":"computer_science","name":"CSC 190 - Senior Project Part I","description":"Proposal, planning, backlog, prototyping, and documentation.","term":"Spring 2025","sort_order":19,"is_visible":true},{"id":"csc191","subject_id":"computer_science","name":"CSC 191 - Senior Project Part II","description":"Design, implementation, testing, deployment, and CI/documentation.","term":"Fall 2025","sort_order":20,"is_visible":true}],"assignments":[{"id":"0b6d2766-3556-4096-baa8-e05cefd4f425","course_id":"csc190","title":"Project Example","description":"Planned and prototyped a complete software solution using Agile workflows.","assignment_type":null,"github_url":null,"github_link":null,"demo_url":null,"report_url":null,"sort_order":1,"is_visible":true},{"id":"edf407e0-ddec-42d4-bdac-c53758832646","course_id":"csc191","title":"Project Example","description":"Delivered a production-ready application with testing and deployment.","assignment_type":null,"github_url":null,"github_link":null,"demo_url":null,"report_url":null,"sort_order":1,"is_visible":true}]}'::jsonb;
  current_state jsonb;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'Privileged RLS-bypassing migration role required';
  END IF;
  current_state := jsonb_build_object('courses',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',c.id,'subject_id',c.subject_id,'name',c.name,'description',c.description,'term',c.term,'sort_order',c.sort_order,'is_visible',c.is_visible) ORDER BY c.id) FROM public.courses c WHERE c.id IN ('csc190','csc191')),'[]'::jsonb),'assignments',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',a.id,'course_id',a.course_id,'title',a.title,'description',a.description,'assignment_type',a.assignment_type,'github_url',a.github_url,'github_link',to_jsonb(a)->'github_link','demo_url',a.demo_url,'report_url',a.report_url,'sort_order',a.sort_order,'is_visible',a.is_visible) ORDER BY a.course_id,a.id) FROM public.assignments a WHERE a.course_id IN ('csc190','csc191') OR a.id IN ('0b6d2766-3556-4096-baa8-e05cefd4f425','edf407e0-ddec-42d4-bdac-c53758832646')),'[]'::jsonb));
  IF current_state IS NOT DISTINCT FROM target_state THEN
    RAISE NOTICE 'CSC190/CSC191 exact target already exists; no writes';
    RETURN;
  END IF;
  IF current_state IS DISTINCT FROM baseline_state THEN
    RAISE EXCEPTION 'CSC190/CSC191 baseline changed, partial state or extra assignment; no writes';
  END IF;
  UPDATE public.courses c SET description=t.description
    FROM jsonb_to_recordset(target_state->'courses') AS t(id text,description text)
    WHERE c.id=t.id;
  UPDATE public.assignments a SET title=t.title,description=t.description,assignment_type=t.assignment_type,github_url=t.github_url,demo_url=t.demo_url
    FROM jsonb_to_recordset(target_state->'assignments') AS t(id uuid,title text,description text,assignment_type text,github_url text,demo_url text)
    WHERE a.id=t.id;
  current_state := jsonb_build_object('courses',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',c.id,'subject_id',c.subject_id,'name',c.name,'description',c.description,'term',c.term,'sort_order',c.sort_order,'is_visible',c.is_visible) ORDER BY c.id) FROM public.courses c WHERE c.id IN ('csc190','csc191')),'[]'::jsonb),'assignments',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',a.id,'course_id',a.course_id,'title',a.title,'description',a.description,'assignment_type',a.assignment_type,'github_url',a.github_url,'github_link',to_jsonb(a)->'github_link','demo_url',a.demo_url,'report_url',a.report_url,'sort_order',a.sort_order,'is_visible',a.is_visible) ORDER BY a.course_id,a.id) FROM public.assignments a WHERE a.course_id IN ('csc190','csc191') OR a.id IN ('0b6d2766-3556-4096-baa8-e05cefd4f425','edf407e0-ddec-42d4-bdac-c53758832646')),'[]'::jsonb));
  IF current_state IS DISTINCT FROM target_state THEN
    RAISE EXCEPTION 'CSC190/CSC191 updated rows differ from exact target; transaction aborted';
  END IF;
END;
$capstone$;
COMMIT;
