import { supabase } from "./supabaseClient";

const EVENT_COLUMNS =
  "id, title, starts_at, end_date, display_date, event_type, category, status, location, audience, description, event_blog, date_note, document_label, seats_total, seats_left, deadline, needs_team, registration_url, gallery_url, is_published";

function mapEventRow(row) {
  return {
    ...row,
    date: row.starts_at?.slice(0, 10),
    startsAt: row.starts_at,
    endDate: row.end_date,
    displayDate: row.display_date || row.starts_at?.slice(0, 10),
    type: row.event_type,
    eventType: row.event_type,
    venue: row.location,
    summary: row.description,
    description: row.description,
    blogContent: row.event_blog,
    dateNote: row.date_note,
    documentLabel: row.document_label,
    seatsTotal: row.seats_total,
    seatsLeft: row.seats_left,
    needsTeam: row.needs_team,
    officialRegUrl: row.registration_url,
    registrationUrl: row.registration_url,
    galleryUrl: row.gallery_url,
    isPublished: row.is_published,
  };
}

function toEventRow(event) {
  const fields = {
    title: "title",
    startsAt: "starts_at",
    endDate: "end_date",
    displayDate: "display_date",
    eventType: "event_type",
    category: "category",
    status: "status",
    location: "location",
    audience: "audience",
    description: "description",
    blogContent: "event_blog",
    dateNote: "date_note",
    documentLabel: "document_label",
    seatsTotal: "seats_total",
    seatsLeft: "seats_left",
    deadline: "deadline",
    needsTeam: "needs_team",
    registrationUrl: "registration_url",
    galleryUrl: "gallery_url",
    isPublished: "is_published",
  };

  const row = Object.fromEntries(
    Object.entries(fields)
      .filter(([key]) => Object.hasOwn(event, key))
      .map(([key, column]) => [column, event[key]])
  );
  if (typeof row.starts_at === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(row.starts_at)) {
      row.starts_at = new Date(`${row.starts_at}T12:00:00.000Z`).toISOString();
    } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(row.starts_at)) {
      row.starts_at = new Date(row.starts_at).toISOString();
    }
  }

  const status = event.status?.trim().toLowerCase();
  if (status === "proposed") row.is_published = true;
  if (status === "in progress") row.is_published = false;
  if (status === "held") {
    if (!event.blogContent?.trim()) {
      throw new Error("Add an event recap before marking this event as held.");
    }
    if (!event.galleryUrl?.trim()) {
      throw new Error("Add the public photos-folder URL before marking this event as held.");
    }
    row.is_published = true;
  }
  return row;
}

export async function getPublishedEvents() {
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_COLUMNS)
    .eq("is_published", true)
    .order("starts_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapEventRow);
}

export async function getAdminEvents() {
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_COLUMNS)
    .order("starts_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapEventRow);
}

export async function createAdminEvent(event) {
  const { data, error } = await supabase
    .from("events")
    .insert(toEventRow(event))
    .select(EVENT_COLUMNS)
    .single();

  if (error) throw error;
  return mapEventRow(data);
}

export async function updateAdminEvent(id, updates) {
  const { data, error } = await supabase
    .from("events")
    .update(toEventRow(updates))
    .eq("id", id)
    .select(EVENT_COLUMNS)
    .single();

  if (error) throw error;
  return mapEventRow(data);
}

export async function deleteAdminEvent(id) {
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw error;
}

export async function getPublishedEventById(id) {
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_COLUMNS)
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();

  if (error) throw error;
  return data ? mapEventRow(data) : null;
}

export async function isCurrentUserSiteAdmin() {
  const { data, error } = await supabase.rpc("current_user_is_site_admin");
  if (error) throw error;
  return data === true;
}

export async function isCurrentUserClubMember() {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) return false;

  const { data, error } = await supabase
    .from("club_members")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

export async function getAdminClubMembers() {
  const { data, error } = await supabase
    .from("club_members")
    .select("user_id, email, name, department, created_at")
    .order("name", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

async function invokeMemberAccountAction(payload) {
  const { data, error } = await supabase.functions.invoke("admin-member-accounts", {
    body: payload,
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function createAdminClubMember(member) {
  return invokeMemberAccountAction({ action: "create", ...member });
}

export async function updateAdminClubMember(member) {
  return invokeMemberAccountAction({ action: "update", ...member });
}

export async function resetAdminClubMemberPassword(userId) {
  return invokeMemberAccountAction({ action: "reset-password", userId });
}

export async function deleteAdminClubMember(userId) {
  return invokeMemberAccountAction({ action: "delete", userId });
}

const FACULTY_PROFILE_COLUMNS =
  "id, name, role, course, bio, photo_url, sort_order";

function mapFacultyProfile(row) {
  return {
    ...row,
    photoUrl: row.photo_url,
    sortOrder: row.sort_order,
  };
}

function toFacultyProfileRow(profile) {
  return {
    name: profile.name.trim(),
    role: profile.role.trim(),
    course: profile.course?.trim() || null,
    bio: profile.bio?.trim() || null,
    photo_url: profile.photoUrl?.trim() || null,
    sort_order: profile.sortOrder,
  };
}

export async function getPublicFacultyProfiles() {
  const { data, error } = await supabase
    .from("faculty_profiles")
    .select(FACULTY_PROFILE_COLUMNS)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapFacultyProfile);
}

export async function getAdminFacultyProfiles() {
  return getPublicFacultyProfiles();
}

export async function createAdminFacultyProfile(profile) {
  const { data, error } = await supabase
    .from("faculty_profiles")
    .insert({ id: profile.id, ...toFacultyProfileRow(profile) })
    .select(FACULTY_PROFILE_COLUMNS)
    .single();

  if (error) throw error;
  return mapFacultyProfile(data);
}

export async function updateAdminFacultyProfile(id, profile) {
  const { data, error } = await supabase
    .from("faculty_profiles")
    .update(toFacultyProfileRow(profile))
    .eq("id", id)
    .select(FACULTY_PROFILE_COLUMNS)
    .single();

  if (error) throw error;
  return mapFacultyProfile(data);
}

export async function deleteAdminFacultyProfile(id) {
  const { error } = await supabase.from("faculty_profiles").delete().eq("id", id);
  if (error) throw error;
}

export async function getPublicChairEmail() {
  const { data, error } = await supabase
    .from("site_contact_settings")
    .select("chair_email")
    .eq("singleton", true)
    .maybeSingle();

  if (error) throw error;
  return data?.chair_email ?? "";
}

export async function updatePublicChairEmail(email) {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > 254) {
    throw new Error("Email addresses must be 254 characters or fewer.");
  }
  if (
    normalizedEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    throw new Error("Enter a valid email address.");
  }

  const { data, error } = await supabase
    .from("site_contact_settings")
    .update({ chair_email: normalizedEmail || null })
    .eq("singleton", true)
    .select("chair_email")
    .single();

  if (error) throw error;
  return data.chair_email ?? "";
}

const NOTICE_COLUMNS =
  "id, title, posted_on, category, body, attachment_label, pinned, expires_on, status, author, approver, created_at";

function mapNoticeRow(row) {
  return {
    ...row,
    date: row.posted_on,
    expiryDate: row.expires_on,
    attachmentLabel: row.attachment_label,
  };
}

export async function getPublishedNotices() {
  const { data, error } = await supabase
    .from("notices")
    .select(NOTICE_COLUMNS)
    .eq("status", "Approved")
    .order("pinned", { ascending: false })
    .order("posted_on", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapNoticeRow);
}

export async function getAdminNotices() {
  const { data, error } = await supabase
    .from("notices")
    .select(NOTICE_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapNoticeRow);
}

export async function createAdminNotice(notice) {
  const { data, error } = await supabase
    .from("notices")
    .insert({
      title: notice.title.trim(),
      category: notice.category,
      body: notice.body.trim(),
      expires_on: notice.expiryDate || null,
      pinned: Boolean(notice.pinned),
      status: "Pending",
      author: notice.author,
    })
    .select(NOTICE_COLUMNS)
    .single();

  if (error) throw error;
  return mapNoticeRow(data);
}

export async function updateAdminNotice(id, status) {
  const updates = { status };
  if (status === "Approved") updates.approver = (await supabase.auth.getUser()).data.user?.email ?? null;
  const { data, error } = await supabase
    .from("notices")
    .update(updates)
    .eq("id", id)
    .select(NOTICE_COLUMNS)
    .single();

  if (error) throw error;
  return mapNoticeRow(data);
}

export async function deleteAdminNotice(id) {
  const { error } = await supabase.from("notices").delete().eq("id", id);
  if (error) throw error;
}

const MEETING_COLUMNS =
  "id, meeting_date, display_date, meeting_time, venue, meeting_type, title, purpose, decisions, action_items, minutes_pdf_label, minutes_pdf_path, reviewed_by_advisor";

function mapMeetingRow(row) {
  return { ...row, date: row.meeting_date, time: row.meeting_time, type: row.meeting_type, actionItems: row.action_items ?? [], minutesPdfLabel: row.minutes_pdf_label, minutesPdfPath: row.minutes_pdf_path, reviewedByAdvisor: row.reviewed_by_advisor };
}

export async function getMeetingMinutes() {
  const { data, error } = await supabase.from("meeting_minutes").select(MEETING_COLUMNS).order("meeting_date", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapMeetingRow);
}

export async function getNextMeetingSettings() {
  const { data, error } = await supabase.from("meeting_page_settings").select("next_meeting_date, note").eq("singleton", true).maybeSingle();
  if (error) throw error;
  return data ?? { next_meeting_date: null, note: "" };
}

export async function updateNextMeetingSettings({ date, note }) {
  const { data, error } = await supabase.from("meeting_page_settings").upsert({ singleton: true, next_meeting_date: date || null, note: note.trim() }, { onConflict: "singleton" }).select("next_meeting_date, note").single();
  if (error) throw error;
  return data;
}

export async function saveAdminMeeting(meeting, existingId = null, pdfFile = null) {
  const id = existingId ?? crypto.randomUUID();
  let uploadedPath = null;
  if (pdfFile) {
    if (pdfFile.type !== "application/pdf" || pdfFile.size > 10 * 1024 * 1024) throw new Error("Choose a PDF under 10 MB.");
    uploadedPath = id + "/" + crypto.randomUUID() + "-" + pdfFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const { error } = await supabase.storage.from("meeting-minutes").upload(uploadedPath, pdfFile, { contentType: "application/pdf", upsert: false });
    if (error) throw error;
  }
  const previousPath = meeting.minutesPdfPath || null;
  const row = {
    id, meeting_date: meeting.date, display_date: meeting.displayDate.trim(), meeting_time: meeting.time.trim(),
    venue: meeting.venue.trim(), meeting_type: meeting.type.trim(), title: meeting.title.trim(), purpose: meeting.purpose.trim(),
    decisions: meeting.decisions, action_items: meeting.actionItems,
    minutes_pdf_label: pdfFile?.name ?? meeting.minutesPdfLabel ?? null,
    minutes_pdf_path: uploadedPath ?? previousPath, reviewed_by_advisor: Boolean(meeting.reviewedByAdvisor),
  };
  const query = existingId ? supabase.from("meeting_minutes").update(row).eq("id", existingId) : supabase.from("meeting_minutes").insert(row);
  const { data, error } = await query.select(MEETING_COLUMNS).single();
  if (error) {
    if (uploadedPath) await supabase.storage.from("meeting-minutes").remove([uploadedPath]);
    throw error;
  }
  if (uploadedPath && previousPath) {
    const { error: removeError } = await supabase.storage.from("meeting-minutes").remove([previousPath]);
    if (removeError) console.error("Could not remove replaced meeting PDF:", removeError);
  }
  return mapMeetingRow(data);
}

export async function deleteAdminMeeting(meeting) {
  const { error } = await supabase.from("meeting_minutes").delete().eq("id", meeting.id);
  if (error) throw error;
  if (meeting.minutesPdfPath) {
    const { error: storageError } = await supabase.storage.from("meeting-minutes").remove([meeting.minutesPdfPath]);
    if (storageError) throw storageError;
  }
}

export async function getMeetingMinutesPdfUrl(path) {
  const { data, error } = await supabase.storage.from("meeting-minutes").createSignedUrl(path, 60);
  if (error) throw error;
  return data.signedUrl;
}

const IDEA_COLUMNS =
  "id, title, type, preferred_month, audience, description, status, votes, wants_to_help, created_at";

function mapIdeaRow(row) {
  return {
    ...row,
    preferredMonth: row.preferred_month,
    wantsToHelp: row.wants_to_help,
    createdAt: row.created_at,
  };
}

export async function getPublicEventIdeas() {
  const { data, error } = await supabase
    .from("event_ideas")
    .select(IDEA_COLUMNS)
    .in("status", ["Under review", "Planned"])
    .order("votes", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapIdeaRow);
}

export async function getAdminEventIdeas() {
  const { data, error } = await supabase
    .from("event_ideas")
    .select(IDEA_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapIdeaRow);
}

export async function updateAdminEventIdea(id, status) {
  const { data, error } = await supabase
    .from("event_ideas")
    .update({ status })
    .eq("id", id)
    .select(IDEA_COLUMNS)
    .single();

  if (error) throw error;
  return mapIdeaRow(data);
}

export async function voteForEventIdea(id) {
  const { data, error } = await supabase.rpc("vote_event_idea", { p_idea_id: id });
  if (error) throw error;
  if (data == null) throw new Error("This idea is no longer open for voting.");
  return data;
}
