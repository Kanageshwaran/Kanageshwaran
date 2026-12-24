-- SAFE-HIDE ROLLBACK, intentionally NOT a delete/return-to-absence. Leaves tools/data intact.
-- PRIVILEGED OWNER/MIGRATION CONNECTION ONLY. Public reads cannot establish absence.
BEGIN;
SET LOCAL row_security=off;
SET LOCAL search_path=pg_catalog,public;
LOCK TABLE public.courses,public.assignments,public.course_tools IN SHARE ROW EXCLUSIVE MODE;
DO $artph360$
DECLARE
 target_state jsonb := '{"course": {"id": "artph360", "subject_id": "art_photography", "name": "ARTPH 360 - Studio Lighting", "term": "Fall 2026", "description": "Selected Studio Lighting coursework: arranged objects, reflective and translucent surfaces, product studies, still life and night artwork. American River College, Fall 2026.", "sort_order": 3, "is_visible": true}, "assignments": [{"id": "5454e8a1-cb3b-4637-9082-c13623495380", "course_id": "artph360", "title": "Light takes shape.", "description": "Nine selected studio artworks: a red-background guitar, intact monochrome study, reflective phone, existing product versions, translucent tube, still life, sports arrangement and night artwork. Coursework, not endorsements.", "assignment_type": "Photography / Selected Works", "github_url": null, "demo_url": "/course/artph360/assignment/explore", "report_url": null, "sort_order": 1, "is_visible": true}], "tools": [{"id": "0387623f-6163-4b52-92a1-fcf32b5239aa", "course_id": "artph360", "tool": "Digital camera", "sort_order": 1}, {"id": "00ce6508-e593-4106-8b80-982cab7c2700", "course_id": "artph360", "tool": "Studio strobes", "sort_order": 2}, {"id": "1f88ffc6-7336-4e47-ab94-cfea955b83e5", "course_id": "artph360", "tool": "Lighting modifiers", "sort_order": 3}]}'::jsonb;
 hidden_state jsonb := '{"course": {"id": "artph360", "subject_id": "art_photography", "name": "ARTPH 360 - Studio Lighting", "term": "Fall 2026", "description": "Selected Studio Lighting coursework: arranged objects, reflective and translucent surfaces, product studies, still life and night artwork. American River College, Fall 2026.", "sort_order": 3, "is_visible": false}, "assignments": [{"id": "5454e8a1-cb3b-4637-9082-c13623495380", "course_id": "artph360", "title": "Light takes shape.", "description": "Nine selected studio artworks: a red-background guitar, intact monochrome study, reflective phone, existing product versions, translucent tube, still life, sports arrangement and night artwork. Coursework, not endorsements.", "assignment_type": "Photography / Selected Works", "github_url": null, "demo_url": "/course/artph360/assignment/explore", "report_url": null, "sort_order": 1, "is_visible": false}], "tools": [{"id": "0387623f-6163-4b52-92a1-fcf32b5239aa", "course_id": "artph360", "tool": "Digital camera", "sort_order": 1}, {"id": "00ce6508-e593-4106-8b80-982cab7c2700", "course_id": "artph360", "tool": "Studio strobes", "sort_order": 2}, {"id": "1f88ffc6-7336-4e47-ab94-cfea955b83e5", "course_id": "artph360", "tool": "Lighting modifiers", "sort_order": 3}]}'::jsonb;
 current_state jsonb; receipt jsonb;
 f record; join_sql text; child_keys text[]; parent_keys text[]; referenced_ids text[]; blocked boolean;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=current_user AND (rolsuper OR rolbypassrls)) THEN RAISE EXCEPTION 'Privileged RLS-bypassing migration role required'; END IF;
 PERFORM 1 FROM public.subjects WHERE id='art_photography' FOR KEY SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Photography subject missing'; END IF;
current_state := jsonb_build_object('course',(SELECT jsonb_build_object('id',c.id,'subject_id',c.subject_id,'name',c.name,'term',c.term,'description',c.description,'sort_order',c.sort_order,'is_visible',c.is_visible) FROM public.courses c WHERE c.id='artph360'),'assignments',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',a.id,'course_id',a.course_id,'title',a.title,'description',a.description,'assignment_type',a.assignment_type,'github_url',a.github_url,'demo_url',a.demo_url,'report_url',a.report_url,'sort_order',a.sort_order,'is_visible',a.is_visible) ORDER BY a.sort_order,a.id) FROM public.assignments a WHERE a.course_id='artph360' OR a.id='5454e8a1-cb3b-4637-9082-c13623495380'),'[]'::jsonb),'tools',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',t.id,'course_id',t.course_id,'tool',t.tool,'sort_order',t.sort_order) ORDER BY t.sort_order,t.id) FROM public.course_tools t WHERE t.course_id='artph360' OR t.id IN ('0387623f-6163-4b52-92a1-fcf32b5239aa','00ce6508-e593-4106-8b80-982cab7c2700','1f88ffc6-7336-4e47-ab94-cfea955b83e5')),'[]'::jsonb));
 IF current_state->'course'='null'::jsonb AND current_state->'assignments'='[]'::jsonb AND current_state->'tools'='[]'::jsonb THEN RAISE NOTICE 'No target records; no rollback writes'; RETURN; END IF;
 IF current_state IS DISTINCT FROM target_state AND current_state IS DISTINCT FROM hidden_state THEN RAISE EXCEPTION 'Changed rows, extra children or ID collisions; safe hide aborted'; END IF;
 IF NULLIF(current_setting('portfolio.artph360.insert_receipt',true),'') IS NULL THEN RAISE EXCEPTION 'Saved insertion receipt required; a previous no-op grants no rollback ownership'; END IF;
 receipt:=current_setting('portfolio.artph360.insert_receipt')::jsonb;
 IF receipt->>'status' IS DISTINCT FROM 'inserted' OR receipt->>'course_id' IS DISTINCT FROM 'artph360' OR receipt->>'assignment_id' IS DISTINCT FROM '5454e8a1-cb3b-4637-9082-c13623495380' THEN RAISE EXCEPTION 'Insertion receipt identity mismatch'; END IF;
 IF (receipt->>'course_created_at')::timestamptz IS DISTINCT FROM (SELECT created_at FROM public.courses WHERE id='artph360') OR (receipt->>'assignment_created_at')::timestamptz IS DISTINCT FROM (SELECT created_at FROM public.assignments WHERE id='5454e8a1-cb3b-4637-9082-c13623495380') THEN RAISE EXCEPTION 'Inserted record generation differs'; END IF;
 IF receipt->'tools' IS DISTINCT FROM (SELECT jsonb_agg(jsonb_build_object('id',id,'xmin',xmin::text) ORDER BY id) FROM public.course_tools WHERE course_id='artph360') THEN RAISE EXCEPTION 'Inserted tool row versions differ'; END IF;
 IF current_state=target_state AND (receipt->>'course_xmin' IS DISTINCT FROM (SELECT xmin::text FROM public.courses WHERE id='artph360') OR receipt->>'assignment_xmin' IS DISTINCT FROM (SELECT xmin::text FROM public.assignments WHERE id='5454e8a1-cb3b-4637-9082-c13623495380')) THEN RAISE EXCEPTION 'Inserted row versions changed; hide requires review'; END IF;
 -- Reject unknown FK rows referring to any target record before hiding.
 FOR f IN
  SELECT k.oid,k.conname,k.conrelid,k.confrelid,k.conkey,k.confkey,n.nspname child_schema,c.relname child_table,pn.nspname parent_schema,pc.relname parent_table
  FROM pg_constraint k JOIN pg_class c ON c.oid=k.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace
  JOIN pg_class pc ON pc.oid=k.confrelid JOIN pg_namespace pn ON pn.oid=pc.relnamespace
  WHERE k.contype='f' AND k.confrelid IN ('public.courses'::regclass,'public.assignments'::regclass,'public.course_tools'::regclass)
  ORDER BY k.conrelid,k.oid
 LOOP
  SELECT string_agg(format('child.%I=parent.%I',ca.attname,pa.attname),' AND ' ORDER BY pair.ord),array_agg(ca.attname::text ORDER BY pair.ord),array_agg(pa.attname::text ORDER BY pair.ord)
   INTO join_sql,child_keys,parent_keys
  FROM unnest(f.conkey,f.confkey) WITH ORDINALITY pair(child_att,parent_att,ord)
  JOIN pg_attribute ca ON ca.attrelid=f.conrelid AND ca.attnum=pair.child_att
  JOIN pg_attribute pa ON pa.attrelid=f.confrelid AND pa.attnum=pair.parent_att;
  IF f.confrelid='public.courses'::regclass AND f.conrelid IN ('public.assignments'::regclass,'public.course_tools'::regclass) AND child_keys=ARRAY['course_id']::text[] AND parent_keys=ARRAY['id']::text[] THEN CONTINUE; END IF;
  referenced_ids := CASE WHEN f.confrelid='public.courses'::regclass THEN ARRAY['artph360'] WHEN f.confrelid='public.assignments'::regclass THEN ARRAY['5454e8a1-cb3b-4637-9082-c13623495380'] ELSE ARRAY['0387623f-6163-4b52-92a1-fcf32b5239aa','00ce6508-e593-4106-8b80-982cab7c2700','1f88ffc6-7336-4e47-ab94-cfea955b83e5'] END;
  EXECUTE format('LOCK TABLE %I.%I IN SHARE MODE',f.child_schema,f.child_table);
  EXECUTE format('SELECT EXISTS(SELECT 1 FROM %I.%I child JOIN %I.%I parent ON %s WHERE parent.id::text=ANY($1))',f.child_schema,f.child_table,f.parent_schema,f.parent_table,join_sql) INTO blocked USING referenced_ids;
  IF blocked THEN RAISE EXCEPTION 'Unknown dependent rows through FK % on %.%; safe hide aborted',f.conname,f.child_schema,f.child_table; END IF;
 END LOOP;
 IF current_state=hidden_state THEN RAISE NOTICE 'Exact records already safely hidden; no writes'; RETURN; END IF;
 UPDATE public.assignments SET is_visible=false WHERE id='5454e8a1-cb3b-4637-9082-c13623495380' AND course_id='artph360';
 UPDATE public.courses SET is_visible=false WHERE id='artph360' AND subject_id='art_photography';
current_state := jsonb_build_object('course',(SELECT jsonb_build_object('id',c.id,'subject_id',c.subject_id,'name',c.name,'term',c.term,'description',c.description,'sort_order',c.sort_order,'is_visible',c.is_visible) FROM public.courses c WHERE c.id='artph360'),'assignments',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',a.id,'course_id',a.course_id,'title',a.title,'description',a.description,'assignment_type',a.assignment_type,'github_url',a.github_url,'demo_url',a.demo_url,'report_url',a.report_url,'sort_order',a.sort_order,'is_visible',a.is_visible) ORDER BY a.sort_order,a.id) FROM public.assignments a WHERE a.course_id='artph360' OR a.id='5454e8a1-cb3b-4637-9082-c13623495380'),'[]'::jsonb),'tools',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',t.id,'course_id',t.course_id,'tool',t.tool,'sort_order',t.sort_order) ORDER BY t.sort_order,t.id) FROM public.course_tools t WHERE t.course_id='artph360' OR t.id IN ('0387623f-6163-4b52-92a1-fcf32b5239aa','00ce6508-e593-4106-8b80-982cab7c2700','1f88ffc6-7336-4e47-ab94-cfea955b83e5')),'[]'::jsonb));
 IF current_state IS DISTINCT FROM hidden_state THEN RAISE EXCEPTION 'Safe-hide postcondition changed; transaction aborted'; END IF;
END $artph360$;
COMMIT;
