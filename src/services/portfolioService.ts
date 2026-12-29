import { supabase } from "../lib/supabaseClient";

/* ------------------------
   Profile
------------------------ */
export async function fetchProfile() {
  return supabase.from("profile").select("full_name,resume_url").single();
}

// Email is read only on the contact page; no visitor account or form is created.
export async function fetchContactProfile() {
  return supabase.from("profile").select("full_name,email,resume_url").single();
}

export async function fetchSocialLinks() {
  return supabase
    .from("social_links")
    .select("id,label,url,icon")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
}

export async function fetchAboutSections() {
  return supabase
    .from("about_page")
    .select("id,title,content,sort_order")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
}

/* ------------------------
   Subjects (with counts via view)
   Requires: public.subjects_with_counts view
------------------------ */
export async function fetchSubjects() {
  return supabase
    .from("subjects_with_counts")
    .select("id,name,description,icon,course_count")
    .order("sort_order", { ascending: true });
}

export async function fetchSubjectsPreview(limit = 6) {
  return supabase
    .from("subjects_with_counts")
    .select("id,name,description,icon,course_count")
    .order("sort_order", { ascending: true })
    .limit(limit);
}

/* ------------------------
   Courses (with counts via view)
   Requires: public.courses_with_counts view
------------------------ */
export async function fetchCoursesBySubject(subjectId: string) {
  return supabase
    .from("courses_with_counts")
    .select("id,name,description,term,assignment_count")
    .eq("subject_id", subjectId)
    .order("sort_order", { ascending: true });
}

export async function fetchCourseById(courseId: string) {
  return supabase.from("courses").select("id,subject_id,name,description,term,sort_order,is_visible").eq("id", courseId).single();
}

/**
 * NOTE: Your actual table name (from your screenshot) is `course_tool`
 * with columns: id, course_id, tool, sort_order
 */
export async function fetchCourseTools(courseId: string) {
  return supabase
    .from("course_tools")
    .select("id,course_id,tool,sort_order")
    .eq("course_id", courseId)
    .order("sort_order", { ascending: true });
}

// Fetch tools for the entire visible subject in one request.
export async function fetchToolsByCourseIds(courseIds: string[]) {
  return supabase.from("course_tools").select("id,course_id,tool,sort_order").in("course_id", courseIds).order("sort_order",{ascending:true});
}

/* ------------------------
   Assignments
------------------------ */
export async function fetchAssignmentsByCourse(courseId: string) {
  return supabase
    .from("assignments")
    .select("id,course_id,title,description,assignment_type,github_url,github_link,demo_url,report_url,sort_order,is_visible")
    .eq("course_id", courseId)
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
}

/* ------------------------
   Activities
   Table: public.activities
   View:  public.activities_count  (select count(*) as total ...)

   Columns used:
   - list:   id,title,description,organization,location,start_date,end_date,...
   - detail: + story, cover_image_url
------------------------ */

// Landing page (all visible activities)
export async function fetchActivities() {
  return supabase
    .from("activities")
    .select(
      "id,title,description,organization,location,start_date,end_date,sort_order,is_visible",
    )
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
}

// Homepage preview (limit N)
export async function fetchActivitiesPreview(limit = 4) {
  return supabase
    .from("activities")
    .select("id,title,description,organization,location,start_date,end_date")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true })
    .limit(limit);
}

// Detail page (one activity)
export async function fetchActivityById(activityId: string) {
  return supabase
    .from("activities")
    .select(
      "id,title,description,story,organization,location,cover_image_url,start_date,end_date",
    )
    .eq("id", activityId)
    .eq("is_visible", true)
    .single();
}

// Total count of visible activities (from view)
export async function fetchActivitiesCount() {
  return supabase.from("activities_count").select("total").single();
}

/* ------------------------
   Contact (Contact Page display)
------------------------ */

/**
 * If you want *only* LinkedIn + Handshake (+ Email separately),
 * call fetchContactLinks() from ContactPage.
 */
export async function fetchContactLinks() {
  return supabase
    .from("social_links")
    .select("id,label,url,icon,sort_order,is_visible")
    .eq("is_visible", true)
    .or("label.ilike.%linkedin%,label.ilike.%handshake%,icon.ilike.%linkedin%,icon.ilike.%handshake%")
    .order("sort_order", { ascending: true });
}
