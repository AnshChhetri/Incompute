import { supabase } from "./supabaseClient";

const EVENT_COLUMNS =
  "id, title, starts_at, end_date, display_date, event_type, category, status, location, audience, description, date_note, document_label, seats_total, seats_left, deadline, needs_team, registration_url, gallery_url, is_published";

function mapEventRow(row) {
  return {
    ...row,
    date: row.starts_at?.slice(0, 10),
    endDate: row.end_date,
    displayDate: row.display_date || row.starts_at?.slice(0, 10),
    type: row.event_type,
    venue: row.location,
    summary: row.description,
    dateNote: row.date_note,
    documentLabel: row.document_label,
    seatsTotal: row.seats_total,
    seatsLeft: row.seats_left,
    needsTeam: row.needs_team,
    officialRegUrl: row.registration_url,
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

  return Object.fromEntries(
    Object.entries(fields)
      .filter(([key]) => Object.hasOwn(event, key))
      .map(([key, column]) => [column, event[key]])
  );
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

export async function getAdminMeetingMinutes() {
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
