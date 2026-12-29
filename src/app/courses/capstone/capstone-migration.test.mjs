import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const base={"courses":[{"id":"csc190","subject_id":"computer_science","name":"CSC 190 - Senior Project Part I","description":"Proposal, planning, backlog, prototyping, and documentation.","term":"Spring 2025","sort_order":19,"is_visible":true},{"id":"csc191","subject_id":"computer_science","name":"CSC 191 - Senior Project Part II","description":"Design, implementation, testing, deployment, and CI/documentation.","term":"Fall 2025","sort_order":20,"is_visible":true}],"assignments":[{"id":"0b6d2766-3556-4096-baa8-e05cefd4f425","course_id":"csc190","title":"Project Example","description":"Planned and prototyped a complete software solution using Agile workflows.","assignment_type":null,"github_url":null,"github_link":null,"demo_url":null,"report_url":null,"sort_order":1,"is_visible":true},{"id":"edf407e0-ddec-42d4-bdac-c53758832646","course_id":"csc191","title":"Project Example","description":"Delivered a production-ready application with testing and deployment.","assignment_type":null,"github_url":null,"github_link":null,"demo_url":null,"report_url":null,"sort_order":1,"is_visible":true}]};
const target={"courses":[{"id":"csc190","subject_id":"computer_science","name":"CSC 190 - Senior Project Part I","description":"Client requirements, charter, Agile planning, Figma prototypes, and initial design for the two-semester Spring of Life Church App capstone.","term":"Spring 2025","sort_order":19,"is_visible":true},{"id":"csc191","subject_id":"computer_science","name":"CSC 191 - Senior Project Part II","description":"Team implementation, database-backed mobile workflows, Docker development setup, testing, and handover and deployment planning for the Spring of Life Church App.","term":"Fall 2025","sort_order":20,"is_visible":true}],"assignments":[{"id":"0b6d2766-3556-4096-baa8-e05cefd4f425","course_id":"csc190","title":"Spring of Life Church App - Planning and Design","description":"CSC 190 Spring 2025: client charter, requirements, planning, prototypes, and design scope. View the shared two-semester capstone case study.","assignment_type":"Senior Capstone / Part I","github_url":null,"github_link":null,"demo_url":"/project/sol","report_url":null,"sort_order":1,"is_visible":true},{"id":"edf407e0-ddec-42d4-bdac-c53758832646","course_id":"csc191","title":"Spring of Life Church App - Implementation and Testing","description":"CSC 191 Fall 2025: team implementation, personal contribution evidence, development tooling, historical testing, and handover planning. View the shared capstone; no production deployment claim.","assignment_type":"Senior Capstone / Part II","github_url":null,"github_link":null,"demo_url":"/project/sol","report_url":null,"sort_order":1,"is_visible":true}]};
const forward=await readFile(new URL('../../../../supabase/migrations/20261229000100_sol_capstone_metadata.sql',import.meta.url),'utf8');
const rollback=await readFile(new URL('../../../../supabase/csc190_csc191_rollback.sql',import.meta.url),'utf8');
async function fixture(includeAlias){
 const db=new PGlite();
 await db.exec(`CREATE TABLE public.courses(id text primary key, subject_id text not null, name text not null, description text, term text, sort_order int not null, is_visible bool not null);
 CREATE TABLE public.assignments(id uuid primary key,course_id text not null references public.courses(id),title text not null,description text,assignment_type text,github_url text,${includeAlias?'github_link text,':''}demo_url text,report_url text,sort_order int not null,is_visible bool not null);`);
 for(const c of base.courses)await db.query('INSERT INTO courses VALUES ($1,$2,$3,$4,$5,$6,$7)',[c.id,c.subject_id,c.name,c.description,c.term,c.sort_order,c.is_visible]);
 for(const a of base.assignments)await db.query('INSERT INTO assignments(id,course_id,title,description,assignment_type,github_url,demo_url,report_url,sort_order,is_visible) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[a.id,a.course_id,a.title,a.description,a.assignment_type,a.github_url,a.demo_url,a.report_url,a.sort_order,a.is_visible]);
 await db.exec(`INSERT INTO courses VALUES ('csc193a','computer_science','Separate archived course','unchanged','Fall 2025',21,true);
 INSERT INTO assignments(id,course_id,title,description,sort_order,is_visible) VALUES('00000000-0000-4000-8000-000000000001','csc193a','Original assignment','unchanged',1,true);`);
 return db;
}
async function state(db){
 const courses=(await db.query("SELECT id,subject_id,name,description,term,sort_order,is_visible FROM courses WHERE id IN ('csc190','csc191') ORDER BY id")).rows;
 const assignments=(await db.query("SELECT id,course_id,title,description,assignment_type,github_url,to_jsonb(a)->'github_link' github_link,demo_url,report_url,sort_order,is_visible FROM assignments a WHERE course_id IN ('csc190','csc191') ORDER BY course_id,id")).rows;
 return {courses,assignments};
}
test('metadata migration and rollback exact, idempotent and preserve separate course',async()=>{
 const db=await fixture(true);
 try{
  assert.deepEqual(await state(db),base);
  await db.exec(forward);assert.deepEqual(await state(db),target);
  await db.exec(forward);assert.deepEqual(await state(db),target);
  const unrelated=(await db.query("SELECT title,description FROM assignments WHERE course_id='csc193a'")).rows;
  assert.deepEqual(unrelated,[{title:'Original assignment',description:'unchanged'}]);
  await db.exec(rollback);assert.deepEqual(await state(db),base);
  await db.exec(rollback);assert.deepEqual(await state(db),base);
 }finally{await db.close();}
});
test('migration also works against repository schema without optional github_link alias',async()=>{
 const db=await fixture(false);
 try{await db.exec(forward);assert.deepEqual(await state(db),target);await db.exec(rollback);assert.deepEqual(await state(db),base);}finally{await db.close();}
});
test('changed or partial baselines fail closed without overwriting',async()=>{
 const db=await fixture(true);
 try{
  await db.exec("UPDATE assignments SET title='Different baseline' WHERE course_id='csc190'");
  const changed=await state(db);
  await assert.rejects(()=>db.exec(forward),/baseline changed/);await db.exec('ROLLBACK');
  assert.deepEqual(await state(db),changed);
  await db.exec("UPDATE assignments SET title='Project Example' WHERE course_id='csc190'");
  await db.exec(forward);
  await db.exec("UPDATE assignments SET description='Later edit' WHERE course_id='csc191'");
  const edited=await state(db);
  await assert.rejects(()=>db.exec(rollback),/baseline changed/);await db.exec('ROLLBACK');
  assert.deepEqual(await state(db),edited);
 }finally{await db.close();}
});
test('unexpected hidden assignment in either course makes migration abort',async()=>{
 const db=await fixture(true);
 try{
  await db.exec("INSERT INTO assignments(id,course_id,title,sort_order,is_visible) VALUES('00000000-0000-4000-8000-000000000002','csc190','Hidden record',2,false)");
  const changed=await state(db);
  await assert.rejects(()=>db.exec(forward),/extra assignment/);await db.exec('ROLLBACK');
  assert.deepEqual(await state(db),changed);
 }finally{await db.close();}
});
