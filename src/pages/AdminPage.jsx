import React, { useEffect, useState } from 'react';
import { Lock, LogOut, CheckCircle2, XCircle, Plus, Trash2, Pencil } from 'lucide-react';
import {
  createAdminClubMember,
  createAdminFacultyProfile,
  createAdminNotice,
  createAdminEvent,
  deleteAdminFacultyProfile,
  deleteAdminClubMember,
  deleteAdminEvent,
  deleteAdminNotice,
  getAdminClubMembers,
  getAdminFacultyProfiles,
  getAdminNotices,
  getAdminEvents,
  getAdminEventIdeas,
  getPublicChairEmail,
  updateAdminEventIdea,
  isCurrentUserSiteAdmin,
  updateAdminNotice,
  updateAdminEvent,
  resetAdminClubMemberPassword,
  updateAdminClubMember,
  updateAdminFacultyProfile,
  updatePublicChairEmail,
} from '../lib/api';
import { supabase } from '../lib/supabaseClient';
import MeetingsPage from './MeetingsPage';

const EMPTY_FACULTY_DRAFT = {
  name: '',
  role: 'Faculty Advisor · Assistant Professor',
  course: '',
  bio: '',
  photoUrl: '',
};

function eventDraftFromRow(event) {
  const startsAt = event.startsAt ? new Date(event.startsAt) : null;
  const localStart = startsAt && !Number.isNaN(startsAt.getTime())
    ? new Date(startsAt.getTime() - startsAt.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
    : '';
  return {
    title: event.title,
    startsAt: localStart,
    endDate: event.endDate?.slice(0, 10) || '',
    displayDate: event.displayDate || '',
    eventType: event.eventType || event.type || '',
    category: event.category || '',
    status: event.status || 'Proposed',
    location: event.location || event.venue || '',
    audience: event.audience || '',
    description: event.description || event.summary || '',
    dateNote: event.dateNote || '',
    documentLabel: event.documentLabel || '',
    seatsTotal: event.seatsTotal ?? '',
    seatsLeft: event.seatsLeft ?? '',
    deadline: event.deadline?.slice(0, 10) || '',
    needsTeam: Boolean(event.needsTeam),
    registrationUrl: event.registrationUrl || event.officialRegUrl || '',
    galleryUrl: event.galleryUrl || '',
    blogContent: event.blogContent || '',
    isPublished: event.isPublished,
  };
}

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activePanel, setActivePanel] = useState('overview');
  const [email, setEmail] = useState('');
  const [passcode, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [notices, setNotices] = useState([]);
  const [noticeError, setNoticeError] = useState('');
  const [ideas, setIdeas] = useState([]);
  const [ideaError, setIdeaError] = useState('');
  const [events, setEvents] = useState([]);
  const [eventDrafts, setEventDrafts] = useState({});
  const [eventError, setEventError] = useState('');
  const [chairEmail, setChairEmail] = useState('');
  const [chairContactError, setChairContactError] = useState('');
  const [chairContactSuccess, setChairContactSuccess] = useState('');
  const [chairContactSaving, setChairContactSaving] = useState(false);
  const [facultyProfiles, setFacultyProfiles] = useState([]);
  const [facultyDraft, setFacultyDraft] = useState({ ...EMPTY_FACULTY_DRAFT });
  const [editingFacultyId, setEditingFacultyId] = useState(null);
  const [facultyError, setFacultyError] = useState('');
  const [facultySuccess, setFacultySuccess] = useState('');
  const [facultySaving, setFacultySaving] = useState(false);
  const [members, setMembers] = useState([]);
  const [memberDraft, setMemberDraft] = useState({ name: '', email: '', department: 'BCA' });
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberError, setMemberError] = useState('');
  const [memberMessage, setMemberMessage] = useState('');
  const [memberSaving, setMemberSaving] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [newEvent, setNewEvent] = useState({
    title: '',
    startsAt: '',
    category: 'Technical',
    location: '',
    description: '',
    registrationUrl: '',
    seatsTotal: '',
  });

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(error.message);
      setSession(data.session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(false);
      setAdminLoading(false);
      setEvents([]);
      setNotices([]);
      setFacultyProfiles([]);
      setMembers([]);
      setEventDrafts({});
      return;
    }
    let active = true;
    setAdminLoading(true);
    isCurrentUserSiteAdmin()
      .then(async (allowed) => {
        if (!active) return;
        setIsAdmin(allowed);
        if (!allowed) {
          setAuthError('This account is not authorized as a site administrator.');
          return;
        }
        const [rows, noticeRows, ideaRows] = await Promise.all([
          getAdminEvents(),
          getAdminNotices(),
          getAdminEventIdeas(),
        ]);
        if (!active) return;
        setEvents(rows);
        setEventDrafts(Object.fromEntries(rows.map((event) => [event.id, eventDraftFromRow(event)])));
        setNotices(noticeRows);
        setIdeas(ideaRows);
        setEventError('');
        setNoticeError('');
        try {
          const publicChairEmail = await getPublicChairEmail();
          if (active) {
            setChairEmail(publicChairEmail);
            setChairContactError('');
          }
        } catch (error) {
          if (active) setChairContactError('Could not load Chair contact: ' + error.message);
        }
        if (!active) return;
        try {
          const facultyRows = await getAdminFacultyProfiles();
          if (active) {
            setFacultyProfiles(facultyRows);
            setFacultyError('');
          }
        } catch (error) {
          if (active) setFacultyError('Could not load faculty roster: ' + error.message);
        }
        if (!active) return;
        try {
          setMembers(await getAdminClubMembers());
          setMemberError('');
        } catch (error) {
          if (active) setMemberError('Could not load member accounts: ' + error.message);
        }
      })
      .catch((error) => {
        if (active) setAuthError('Could not load administrator data: ' + error.message);
      })
      .finally(() => { if (active) setAdminLoading(false); });
    return () => {
      active = false;
    };
  }, [session]);
  const [newNotice, setNewNotice] = useState({
    title: '',
    category: 'Event',
    body: '',
    expiryDate: '2027-03-01',
    pinned: false,
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password: passcode });
    if (error) setAuthError(error.message);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message);
    setIsAdmin(false);
  };

  const canApprove = isAdmin;
  const handleNoticeCreate = async (e) => {
    e.preventDefault();
    setNoticeError('');
    try {
      const created = await createAdminNotice({ ...newNotice, author: session.user.email });
      setNotices((current) => [created, ...current]);
      setNewNotice({ title: '', category: 'Event', body: '', expiryDate: '2027-03-01', pinned: false });
    } catch (error) {
      setNoticeError('Could not create notice: ' + error.message);
    }
  };

  const handleNoticeModeration = async (id, status) => {
    setNoticeError('');
    try {
      const updated = await updateAdminNotice(id, status);
      setNotices((current) => current.map((notice) => notice.id === id ? updated : notice));
    } catch (error) {
      setNoticeError('Could not update notice: ' + error.message);
    }
  };

  const handleNoticeDelete = async (id) => {
    const notice = notices.find((item) => item.id === id);
    if (!notice || !window.confirm(`Delete "${notice.title}"?`)) return;
    setNoticeError('');
    try {
      await deleteAdminNotice(id);
      setNotices((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      setNoticeError('Could not delete notice: ' + error.message);
    }
  };

  const handleIdeaStatus = async (id, status) => {
    setIdeaError('');
    try {
      const updated = await updateAdminEventIdea(id, status);
      setIdeas((current) => current.map((idea) => idea.id === id ? updated : idea));
    } catch (error) {
      setIdeaError('Could not update idea: ' + error.message);
    }
  };

  const saveChairContact = async (email) => {
    setChairContactError('');
    setChairContactSuccess('');
    setChairContactSaving(true);
    try {
      const savedEmail = await updatePublicChairEmail(email);
      setChairEmail(savedEmail);
      setChairContactSuccess(savedEmail ? 'The public Chair contact has been updated.' : 'The public Chair contact has been removed.');
    } catch (error) {
      setChairContactError('Could not save Chair contact: ' + error.message);
    } finally {
      setChairContactSaving(false);
    }
  };

  const handleChairContactSave = (e) => {
    e.preventDefault();
    saveChairContact(chairEmail);
  };

  const handleChairContactClear = () => {
    if (!chairEmail || !window.confirm('Remove the Chair email from the public website?')) return;
    setChairEmail('');
    saveChairContact('');
  };

  const handleFacultyEdit = (profile) => {
    setEditingFacultyId(profile.id);
    setFacultyDraft({
      name: profile.name,
      role: profile.role,
      course: profile.course || '',
      bio: profile.bio || '',
      photoUrl: profile.photoUrl || '',
    });
    setFacultyError('');
    setFacultySuccess('');
  };

  const handleFacultyCancel = () => {
    setEditingFacultyId(null);
    setFacultyDraft({ ...EMPTY_FACULTY_DRAFT });
    setFacultyError('');
    setFacultySuccess('');
  };

  const handleFacultySave = async (e) => {
    e.preventDefault();
    setFacultyError('');
    setFacultySuccess('');
    setFacultySaving(true);
    const currentProfile = facultyProfiles.find((profile) => profile.id === editingFacultyId);
    const profile = {
      ...facultyDraft,
      sortOrder: currentProfile?.sortOrder
        ?? facultyProfiles.reduce((highest, item) => Math.max(highest, item.sortOrder), -1) + 1,
    };

    try {
      if (editingFacultyId) {
        const updated = await updateAdminFacultyProfile(editingFacultyId, profile);
        setFacultyProfiles((current) => current.map((item) => item.id === updated.id ? updated : item));
        setFacultySuccess('Faculty profile updated.');
      } else {
        const created = await createAdminFacultyProfile({
          ...profile,
          id: `faculty-${window.crypto.randomUUID()}`,
        });
        setFacultyProfiles((current) => [...current, created].sort((a, b) => a.sortOrder - b.sortOrder));
        setFacultySuccess('Faculty profile added.');
      }
      setFacultyDraft({ ...EMPTY_FACULTY_DRAFT });
      setEditingFacultyId(null);
    } catch (error) {
      setFacultyError('Could not save faculty profile: ' + error.message);
    } finally {
      setFacultySaving(false);
    }
  };

  const handleFacultyDelete = async (profile) => {
    if (!window.confirm(`Remove ${profile.name} from the public faculty roster?`)) return;
    setFacultyError('');
    setFacultySuccess('');
    try {
      await deleteAdminFacultyProfile(profile.id);
      setFacultyProfiles((current) => current.filter((item) => item.id !== profile.id));
      if (editingFacultyId === profile.id) handleFacultyCancel();
      setFacultySuccess('Faculty profile removed.');
    } catch (error) {
      setFacultyError('Could not remove faculty profile: ' + error.message);
    }
  };

  const resetMemberDraft = () => {
    setMemberDraft({ name: '', email: '', department: 'BCA' });
    setEditingMemberId(null);
  };

  const handleMemberEdit = (member) => {
    setEditingMemberId(member.user_id);
    setMemberDraft({
      name: member.name,
      email: member.email,
      department: member.department,
    });
    setMemberError('');
    setMemberMessage('');
    setTemporaryPassword('');
  };

  const handleMemberSave = async (e) => {
    e.preventDefault();
    setMemberError('');
    setMemberMessage('');
    setTemporaryPassword('');
    setMemberSaving(true);
    const memberInput = {
      name: memberDraft.name.trim(),
      email: memberDraft.email.trim().toLowerCase(),
      department: memberDraft.department,
    };

    try {
      if (editingMemberId) {
        const { member } = await updateAdminClubMember({
          userId: editingMemberId,
          name: memberInput.name,
          department: memberInput.department,
        });
        setMembers((current) => current.map((item) => item.user_id === member.user_id ? member : item));
        setMemberMessage('Member details updated.');
      } else {
        if (!memberInput.email.endsWith('@inspiria.edu.in')) {
          throw new Error('Use the member’s @inspiria.edu.in email address.');
        }
        const { member, temporaryPassword: generatedPassword } = await createAdminClubMember(memberInput);
        setMembers((current) => [...current, member].sort((a, b) => a.name.localeCompare(b.name)));
        setTemporaryPassword(generatedPassword);
        setMemberMessage(`Account created for ${member.email}. Copy the temporary password now.`);
      }
      resetMemberDraft();
    } catch (error) {
      setMemberError('Could not save member account: ' + error.message);
    } finally {
      setMemberSaving(false);
    }
  };

  const handleMemberPasswordReset = async (member) => {
    if (!window.confirm(`Generate a new temporary password for ${member.email}? Their current password will stop working.`)) return;
    setMemberError('');
    setMemberMessage('');
    setTemporaryPassword('');
    setMemberSaving(true);
    try {
      const { temporaryPassword: generatedPassword } = await resetAdminClubMemberPassword(member.user_id);
      setTemporaryPassword(generatedPassword);
      setMemberMessage(`Password reset for ${member.email}. Copy the temporary password now.`);
    } catch (error) {
      setMemberError('Could not reset member password: ' + error.message);
    } finally {
      setMemberSaving(false);
    }
  };

  const handleMemberDelete = async (member) => {
    if (!window.confirm(`Permanently remove ${member.name} and disable their account?`)) return;
    setMemberError('');
    setMemberMessage('');
    setTemporaryPassword('');
    setMemberSaving(true);
    try {
      await deleteAdminClubMember(member.user_id);
      setMembers((current) => current.filter((item) => item.user_id !== member.user_id));
      if (editingMemberId === member.user_id) resetMemberDraft();
      setMemberMessage(`${member.name} and their account were removed.`);
    } catch (error) {
      setMemberError('Could not remove member account: ' + error.message);
    } finally {
      setMemberSaving(false);
    }
  };

  const handleCopyTemporaryPassword = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword);
      setMemberMessage('Temporary password copied to clipboard.');
    } catch (error) {
      setMemberError('Could not copy password: ' + error.message);
    }
  };

  const handleEventCreate = async (e) => {
    e.preventDefault();
    setEventError('');
    try {
      const date = new Date(newEvent.startsAt + 'T12:00:00.000Z');
      const created = await createAdminEvent({
        title: newEvent.title.trim(),
        startsAt: date.toISOString(),
        category: newEvent.category,
        eventType: newEvent.category,
        location: newEvent.location.trim(),
        description: newEvent.description.trim(),
        registrationUrl: newEvent.registrationUrl.trim() || null,
        seatsTotal: Number(newEvent.seatsTotal),
        seatsLeft: Number(newEvent.seatsTotal),
        status: 'Proposed',
      });
      setEvents((current) => [...current, created].sort((a, b) => a.date.localeCompare(b.date)));
      setEventDrafts((current) => ({
        ...current,
        [created.id]: {
          ...eventDraftFromRow(created),
        },
      }));
      setNewEvent({
        title: '',
        startsAt: '',
        category: 'Technical',
        location: '',
        description: '',
        registrationUrl: '',
        seatsTotal: '',
      });
    } catch (error) {
      setEventError('Could not create event: ' + error.message);
    }
  };

  const handleEventUpdate = async (id, updates) => {
    setEventError('');
    try {
      const current = events.find((event) => event.id === id);
      if (!current) throw new Error('Event was not found in the current list.');
      const updated = await updateAdminEvent(id, {
        ...current,
        ...eventDrafts[id],
        ...updates,
      });
      setEvents((current) => current.map((event) => event.id === id ? updated : event));
      setEventDrafts((current) => ({
        ...current,
        [id]: {
          ...eventDraftFromRow(updated),
        },
      }));
    } catch (error) {
      setEventError('Could not save event: ' + error.message);
    }
  };

  const updateEventDraft = (id, field, value) => {
    const event = events.find((item) => item.id === id);
    if (!event) return;
    setEventDrafts((current) => ({
      ...current,
      [id]: {
        ...(current[id] || eventDraftFromRow(event)),
        [field]: value,
      },
    }));
  };

  const handleEventDelete = async (id) => {
    const event = events.find((item) => item.id === id);
    if (!event || !window.confirm('Delete "' + event.title + '" from Supabase?')) return;
    setEventError('');
    try {
      await deleteAdminEvent(id);
      setEvents((current) => current.filter((item) => item.id !== id));
      setEventDrafts((current) => {
        const nextDrafts = { ...current };
        delete nextDrafts[id];
        return nextDrafts;
      });
    } catch (error) {
      setEventError('Could not delete event: ' + error.message);
    }
  };
  const heldCount = events.filter((e) => e.status === 'Held').length;
  const plannedCount = events.filter((e) => e.status !== 'Held').length;

  if (authLoading || (session && adminLoading)) return <p className="container">Checking administrator access…</p>

  if (!session || !isAdmin) {
    return (
      <div>
        <section className="page-hero">
          <div className="container">
            <span className="eyebrow eyebrow-yellow">RESTRICTED AREA</span>
            <h1>Officer &amp; Faculty Admin</h1>
            <p>
              Role-protected content management for Chair, Secretary, Program/Publicity Editors,
              and Faculty Advisors.
            </p>
          </div>
        </section>

        <section className="section-band band-warm">
          <div className="container" style={{ maxWidth: '520px' }}>
            <div className="card">
              <span className="eyebrow">AUTHENTICATION</span>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Admin Sign In</h2>
              <p style={{ fontSize: '0.9rem' }}>Sign in with the email and password for an invited Supabase account.</p>
              {session && !isAdmin && <p role="alert" style={{ color: 'var(--danger)' }}>{authError || 'This account is not a site administrator.'}</p>}

              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label className="form-label" htmlFor="admin-email">Email</label>
                  <input
                    id="admin-email"
                    type="email"
                    className="form-control"
                    placeholder="admin@inspiria.edu.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="admin-pass">Password</label>
                  <input
                    id="admin-pass"
                    type="password"
                    className="form-control"
                    value={passcode}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {authError && (
                  <p style={{ color: 'var(--danger)', fontSize: '0.875rem', fontWeight: 600 }}>
                    {authError}
                  </p>
                )}
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <Lock size={16} /> Sign In to Dashboard
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <section className="page-hero">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <span className="eyebrow eyebrow-yellow">ADMIN · {session.user.email.toUpperCase()}</span>
            <h1>InCompute Admin Dashboard</h1>
            <p>Manage events, notices, public ideas, Chair contact, and faculty profiles.</p>
          </div>
          <button type="button" className="btn btn-outline-light" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </section>

      <section className="section-band band-warm admin-dashboard-shell">
        <div className="container">
          <div className="admin-dashboard-layout">
            <nav className="admin-sidebar" aria-label="Admin dashboard sections">
              <strong>Dashboard</strong>
              <button type="button" aria-current={activePanel === 'overview' ? 'page' : undefined} onClick={() => setActivePanel('overview')}>Overview</button>
              <button type="button" aria-current={activePanel === 'events' ? 'page' : undefined} onClick={() => setActivePanel('events')}>Events</button>
              <button type="button" aria-current={activePanel === 'members' ? 'page' : undefined} onClick={() => setActivePanel('members')}>Members &amp; Accounts</button>
              <button type="button" aria-current={activePanel === 'meetings' ? 'page' : undefined} onClick={() => setActivePanel('meetings')}>Meetings &amp; MOM</button>
              <button type="button" aria-current={activePanel === 'faculty' ? 'page' : undefined} onClick={() => setActivePanel('faculty')}>Faculty</button>
              <button type="button" aria-current={activePanel === 'notices' ? 'page' : undefined} onClick={() => setActivePanel('notices')}>Notices</button>
              <button type="button" aria-current={activePanel === 'ideas' ? 'page' : undefined} onClick={() => setActivePanel('ideas')}>Ideas</button>
              <button type="button" aria-current={activePanel === 'contact' ? 'page' : undefined} onClick={() => setActivePanel('contact')}>Chair contact</button>
            </nav>
            <div className="admin-dashboard-content">
      {/* Charter Event Counter & Summary */}
      <section id="overview" className="section-band band-white" style={{ display: activePanel === 'overview' ? undefined : 'none' }}>
        <div className="container">
          <div className="grid-3">
            <div className="stat-card">
              <div className="stat-value">{heldCount}</div>
              <div className="stat-label">Events Held</div>
              <p className="stat-sub">Charter min: 3 / semester</p>
            </div>
            <div className="stat-card">
              <div className="stat-value">{plannedCount}</div>
              <div className="stat-label">Planned / Proposed</div>
              <p className="stat-sub">Charter min: 6 / year</p>
            </div>
            <div className="stat-card">
              <div className="stat-value">{notices.filter((n) => n.status === 'Pending').length}</div>
              <div className="stat-label">Pending Notices</div>
              <p className="stat-sub">Awaiting advisor approval</p>
            </div>
          </div>
        </div>
      </section>

      <section id="members" className="section-band band-white" style={{ display: activePanel === 'members' ? undefined : 'none' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">MEMBER ACCOUNTS</span>
              <h2>Manage members</h2>
            </div>
            <span className="tag tag-blue">{members.length} members</span>
          </div>
          <p>Accounts use college addresses ending in @inspiria.edu.in. Passwords are generated securely and shown once to the admin for handover.</p>
          {memberError && <p role="alert" style={{ color: 'var(--danger)' }}>{memberError}</p>}
          {memberMessage && <p role="status">{memberMessage}</p>}
          {temporaryPassword && (
            <div className="callout" role="alert" style={{ marginBottom: '1.5rem' }}>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--ink)' }}>
                  Temporary password — copy it now; it will not be saved or shown again.
                </strong>
                <code style={{ display: 'block', overflowWrap: 'anywhere' }}>{temporaryPassword}</code>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyTemporaryPassword}>
                  Copy password
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setTemporaryPassword('')}>
                  Dismiss
                </button>
              </div>
            </div>
          )}
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
                {editingMemberId ? 'Edit member' : 'Add member account'}
              </h3>
              <form onSubmit={handleMemberSave}>
                <div className="form-group">
                  <label className="form-label" htmlFor="member-name">Full name</label>
                  <input
                    id="member-name"
                    className="form-control"
                    maxLength={120}
                    value={memberDraft.name}
                    onChange={(e) => setMemberDraft({ ...memberDraft, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="member-email">College email</label>
                  <input
                    id="member-email"
                    type="email"
                    className="form-control"
                    value={memberDraft.email}
                    onChange={(e) => setMemberDraft({ ...memberDraft, email: e.target.value })}
                    disabled={Boolean(editingMemberId)}
                    placeholder="name@inspiria.edu.in"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="member-department">Department</label>
                  <select
                    id="member-department"
                    className="form-control"
                    value={memberDraft.department}
                    onChange={(e) => setMemberDraft({ ...memberDraft, department: e.target.value })}
                    required
                  >
                    <option value="BCA">BCA</option>
                    <option value="BSc Data Science">BSc Data Science</option>
                    <option value="AI & ML">AI &amp; ML</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={memberSaving}>
                    <Plus size={16} /> {memberSaving ? 'Saving…' : editingMemberId ? 'Save member' : 'Create account'}
                  </button>
                  {editingMemberId && (
                    <button type="button" className="btn btn-outline" onClick={resetMemberDraft}>
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Name</th><th>Department</th><th>College email</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.user_id}>
                      <td>{member.name}</td>
                      <td>{member.department}</td>
                      <td>{member.email}</td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            aria-label={`Edit ${member.name}`}
                            onClick={() => handleMemberEdit(member)}
                            disabled={memberSaving}
                          >
                            <Pencil size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            aria-label={`Reset password for ${member.email}`}
                            onClick={() => handleMemberPasswordReset(member)}
                            disabled={memberSaving}
                          >
                            Reset password
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            aria-label={`Delete ${member.name}`}
                            onClick={() => handleMemberDelete(member)}
                            disabled={memberSaving}
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {members.length === 0 && (
                    <tr><td colSpan="4">No member accounts have been added.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {activePanel === 'meetings' && <MeetingsPage />}

      <section id="contact" className="section-band band-warm" style={{ display: activePanel === 'contact' ? undefined : 'none' }}>
        <div className="container">
          <div className="card" style={{ maxWidth: '760px', margin: '0 auto' }}>
            <span className="eyebrow">PUBLIC CONTACT</span>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Current Chair email</h2>
            <p>
              Only this address is displayed publicly as the club contact. Update it during the
              annual leadership handover; leave it blank if the new address is not confirmed.
            </p>
            {chairContactError && <p role="alert" style={{ color: 'var(--danger)' }}>{chairContactError}</p>}
            {chairContactSuccess && <p role="status">{chairContactSuccess}</p>}
            <form onSubmit={handleChairContactSave}>
              <div className="form-group">
                <label className="form-label" htmlFor="chair-email">Chair email address</label>
                <input
                  id="chair-email"
                  type="email"
                  maxLength={254}
                  className="form-control"
                  value={chairEmail}
                  onChange={(e) => setChairEmail(e.target.value)}
                  placeholder="chair@example.com"
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" disabled={chairContactSaving}>
                  {chairContactSaving ? 'Saving…' : 'Save Chair email'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleChairContactClear}
                  disabled={chairContactSaving || !chairEmail}
                >
                  Clear public email
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section id="faculty" className="section-band band-white" style={{ display: activePanel === 'faculty' ? undefined : 'none' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">FACULTY ROSTER</span>
              <h2>Manage faculty profiles</h2>
            </div>
          </div>
          {facultyError && <p role="alert" style={{ color: 'var(--danger)' }}>{facultyError}</p>}
          {facultySuccess && <p role="status">{facultySuccess}</p>}
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
                {editingFacultyId ? 'Edit faculty profile' : 'Add faculty profile'}
              </h3>
              <form onSubmit={handleFacultySave}>
                <div className="form-group">
                  <label className="form-label" htmlFor="faculty-name">Name</label>
                  <input
                    id="faculty-name"
                    className="form-control"
                    maxLength={120}
                    value={facultyDraft.name}
                    onChange={(e) => setFacultyDraft({ ...facultyDraft, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="faculty-role">Role</label>
                  <input
                    id="faculty-role"
                    className="form-control"
                    maxLength={120}
                    value={facultyDraft.role}
                    onChange={(e) => setFacultyDraft({ ...facultyDraft, role: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="faculty-course">Department / designation</label>
                  <input
                    id="faculty-course"
                    className="form-control"
                    maxLength={160}
                    value={facultyDraft.course}
                    onChange={(e) => setFacultyDraft({ ...facultyDraft, course: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="faculty-bio">Biography</label>
                  <textarea
                    id="faculty-bio"
                    className="form-control"
                    rows="4"
                    maxLength={2000}
                    value={facultyDraft.bio}
                    onChange={(e) => setFacultyDraft({ ...facultyDraft, bio: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="faculty-photo">Photo URL or site path</label>
                  <input
                    id="faculty-photo"
                    className="form-control"
                    maxLength={500}
                    value={facultyDraft.photoUrl}
                    onChange={(e) => setFacultyDraft({ ...facultyDraft, photoUrl: e.target.value })}
                    placeholder="/team/faculty-photo.jpg"
                  />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={facultySaving}>
                    <Plus size={16} /> {facultySaving ? 'Saving…' : editingFacultyId ? 'Save changes' : 'Add profile'}
                  </button>
                  {editingFacultyId && (
                    <button type="button" className="btn btn-outline" onClick={handleFacultyCancel}>
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Current faculty</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {facultyProfiles.map((profile) => (
                  <article key={profile.id} className="card">
                    <h4 style={{ marginBottom: '0.25rem' }}>{profile.name}</h4>
                    <p style={{ marginBottom: '0.75rem' }}>{profile.role}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        aria-label={`Edit ${profile.name}`}
                        onClick={() => handleFacultyEdit(profile)}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        aria-label={`Remove ${profile.name}`}
                        onClick={() => handleFacultyDelete(profile)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </article>
                ))}
                {facultyProfiles.length === 0 && <p>No faculty profiles are currently listed.</p>}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Notices Queue & Draft Composer */}
      <section id="notices" className="section-band band-warm" style={{ display: activePanel === 'notices' ? undefined : 'none' }}>
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <span className="eyebrow">DRAFT NOTICE</span>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Create Notice Draft</h2>
              {noticeError && <p role="alert" style={{ color: 'var(--danger)' }}>{noticeError}</p>}
              <form onSubmit={handleNoticeCreate}>
                <div className="form-group">
                  <label className="form-label" htmlFor="not-title">Title</label>
                  <input
                    id="not-title"
                    type="text"
                    className="form-control"
                    required
                    value={newNotice.title}
                    onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="not-cat">Category</label>
                    <select
                      id="not-cat"
                      className="form-control"
                      value={newNotice.category}
                      onChange={(e) => setNewNotice({ ...newNotice, category: e.target.value })}
                    >
                      <option>Event</option>
                      <option>Deadline</option>
                      <option>Result</option>
                      <option>General</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="not-exp">Expiry Date</label>
                    <input
                      id="not-exp"
                      type="date"
                      className="form-control"
                      value={newNotice.expiryDate}
                      onChange={(e) => setNewNotice({ ...newNotice, expiryDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="not-body">Body</label>
                  <textarea
                    id="not-body"
                    rows="3"
                    className="form-control"
                    required
                    value={newNotice.body}
                    onChange={(e) => setNewNotice({ ...newNotice, body: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-secondary">
                  <Plus size={16} /> Submit Draft for Review
                </button>
              </form>
            </div>

            <div className="card">
              <span className="eyebrow">APPROVAL QUEUE</span>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Notices Review</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {notices.map((n) => (
                  <div key={n.id} className="card-warm" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--ink)' }}>{n.title}</strong>
                      <span className={`tag ${n.status === 'Approved' ? 'tag-success' : n.status === 'Pending' ? 'tag-yellow' : ''}`}>
                        {n.status}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.8125rem', marginBottom: '0.6rem' }}>
                      {n.category} · Expires {n.expiryDate}
                    </p>
                    {canApprove && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleNoticeModeration(n.id, 'Approved')}
                        >
                          <CheckCircle2 size={14} /> Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleNoticeModeration(n.id, 'Rejected')}
                        >
                          <XCircle size={14} /> Reject
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleNoticeDelete(n.id)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ideas Moderation & Gallery Consent */}
      <section id="events" className="section-band band-white" style={{ display: activePanel === 'events' || activePanel === 'ideas' ? undefined : 'none' }}>
        <div className="container">
          <div className="card" style={{ marginBottom: '1.5rem', display: activePanel === 'events' ? undefined : 'none' }}>
            <span className="eyebrow">EVENT STATUS &amp; GALLERY</span>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Manage Event Listings</h2>
            <p style={{ fontSize: '0.875rem' }}>
              Events, status changes, and public Drive folder links are saved in Supabase. Publishing an event makes it visible on the public Events page.
            </p>
            {eventError && <p role="alert" style={{ color: 'var(--danger)' }}>{eventError}</p>}
            <form onSubmit={handleEventCreate} className="card-warm" style={{ padding: '1rem', marginBottom: '1rem' }}>
              <h3 style={{ marginTop: 0 }}>Add event</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="new-event-title">Title</label>
                  <input id="new-event-title" className="form-control" required value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="new-event-date">Date</label>
                  <input id="new-event-date" type="date" className="form-control" required value={newEvent.startsAt} onChange={(e) => setNewEvent({ ...newEvent, startsAt: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="new-event-category">Category</label>
                  <input id="new-event-category" className="form-control" required value={newEvent.category} onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="new-event-location">Location</label>
                  <input id="new-event-location" className="form-control" required value={newEvent.location} onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })} />
                </div>
                <div className="form-group">
  <label className="form-label" htmlFor="new-event-seats">Total seats</label>
  <input id="new-event-seats" type="number" min="1" step="1" className="form-control" required value={newEvent.seatsTotal} onChange={(e) => setNewEvent({ ...newEvent, seatsTotal: e.target.value })} />
</div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label" htmlFor="new-event-description">Description</label>
                  <textarea id="new-event-description" rows="3" className="form-control" value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label" htmlFor="new-event-registration">Google Form / registration URL (optional)</label>
                  <input id="new-event-registration" type="url" className="form-control" value={newEvent.registrationUrl} onChange={(e) => setNewEvent({ ...newEvent, registrationUrl: e.target.value })} />
                </div>
              </div>
              <p className="form-hint">New Proposed events are published automatically. Change status in the event list below.</p>
              <button type="submit" className="btn btn-secondary"><Plus size={16} /> Add Proposed event</button>
            </form>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {events.length === 0 && <p>No Supabase events yet. Add one above.</p>}
              {events.map((event) => {
                const draft = eventDrafts[event.id] || eventDraftFromRow(event);
                return (
                  <div key={event.id} className="card-warm" style={{ padding: '1rem' }}>
                    <strong style={{ display: 'block', color: 'var(--ink)', marginBottom: '0.65rem' }}>{draft.title}</strong>
                    <div className="grid-2" style={{ alignItems: 'end' }}>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-title-${event.id}`}>Title</label>
                        <input
                          id={`event-title-${event.id}`}
                          className="form-control"
                          maxLength={200}
                          value={draft.title}
                          onChange={(e) => updateEventDraft(event.id, 'title', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-date-${event.id}`}>Start date and time</label>
                        <input
                          id={`event-date-${event.id}`}
                          type="datetime-local"
                          className="form-control"
                          value={draft.startsAt}
                          onChange={(e) => updateEventDraft(event.id, 'startsAt', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-end-date-${event.id}`}>End date</label>
                        <input
                          id={`event-end-date-${event.id}`}
                          type="date"
                          className="form-control"
                          value={draft.endDate}
                          onChange={(e) => updateEventDraft(event.id, 'endDate', e.target.value || null)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-display-date-${event.id}`}>Display date</label>
                        <input
                          id={`event-display-date-${event.id}`}
                          className="form-control"
                          value={draft.displayDate}
                          onChange={(e) => updateEventDraft(event.id, 'displayDate', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-type-${event.id}`}>Event type</label>
                        <input
                          id={`event-type-${event.id}`}
                          className="form-control"
                          value={draft.eventType}
                          onChange={(e) => updateEventDraft(event.id, 'eventType', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-category-${event.id}`}>Category</label>
                        <input
                          id={`event-category-${event.id}`}
                          className="form-control"
                          value={draft.category}
                          onChange={(e) => updateEventDraft(event.id, 'category', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-location-${event.id}`}>Location</label>
                        <input
                          id={`event-location-${event.id}`}
                          className="form-control"
                          value={draft.location}
                          onChange={(e) => updateEventDraft(event.id, 'location', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-audience-${event.id}`}>Audience</label>
                        <input
                          id={`event-audience-${event.id}`}
                          className="form-control"
                          value={draft.audience}
                          onChange={(e) => updateEventDraft(event.id, 'audience', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-seats-total-${event.id}`}>Total seats</label>
                        <input
                          id={`event-seats-total-${event.id}`}
                          type="number"
                          min="0"
                          className="form-control"
                          value={draft.seatsTotal}
                          onChange={(e) => updateEventDraft(event.id, 'seatsTotal', e.target.value === '' ? null : Number(e.target.value))}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-seats-left-${event.id}`}>Seats left</label>
                        <input
                          id={`event-seats-left-${event.id}`}
                          type="number"
                          min="0"
                          className="form-control"
                          value={draft.seatsLeft}
                          onChange={(e) => updateEventDraft(event.id, 'seatsLeft', e.target.value === '' ? null : Number(e.target.value))}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-deadline-${event.id}`}>Registration deadline</label>
                        <input
                          id={`event-deadline-${event.id}`}
                          type="date"
                          className="form-control"
                          value={draft.deadline || ''}
                          onChange={(e) => updateEventDraft(event.id, 'deadline', e.target.value || null)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-date-note-${event.id}`}>Date note</label>
                        <input
                          id={`event-date-note-${event.id}`}
                          className="form-control"
                          value={draft.dateNote}
                          onChange={(e) => updateEventDraft(event.id, 'dateNote', e.target.value || null)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`event-document-label-${event.id}`}>Document label</label>
                        <input
                          id={`event-document-label-${event.id}`}
                          className="form-control"
                          value={draft.documentLabel}
                          onChange={(e) => updateEventDraft(event.id, 'documentLabel', e.target.value || null)}
                        />
                      </div>
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                          type="checkbox"
                          checked={draft.needsTeam}
                          onChange={(e) => updateEventDraft(event.id, 'needsTeam', e.target.checked)}
                        />
                        Event requires a team
                      </label>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" htmlFor={`event-status-${event.id}`}>Status</label>
                        <select
                          id={`event-status-${event.id}`}
                          className="form-control"
                          value={draft.status}
                          onChange={(e) => updateEventDraft(event.id, 'status', e.target.value)}
                        >
                          <option>Proposed</option>
                          <option>In progress</option>
                          <option>Held</option>
                        </select>
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" htmlFor={`event-gallery-${event.id}`}>Public photos-folder URL</label>
                        <input
                          id={`event-gallery-${event.id}`}
                          type="url"
                          className="form-control"
                          placeholder="https://drive.google.com/..."
                          value={draft.galleryUrl}
                          onChange={(e) => updateEventDraft(event.id, 'galleryUrl', e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                        <label className="form-label" htmlFor={`event-registration-${event.id}`}>Registration URL</label>
                        <input
                          id={`event-registration-${event.id}`}
                          type="url"
                          className="form-control"
                          value={draft.registrationUrl}
                          onChange={(e) => updateEventDraft(event.id, 'registrationUrl', e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                        <label className="form-label" htmlFor={`event-description-${event.id}`}>Event description</label>
                        <textarea
                          id={`event-description-${event.id}`}
                          className="form-control"
                          rows="3"
                          value={draft.description}
                          onChange={(e) => updateEventDraft(event.id, 'description', e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                        <label className="form-label" htmlFor={`event-blog-${event.id}`}>Event blog / recap</label>
                        <textarea
                          id={`event-blog-${event.id}`}
                          className="form-control"
                          rows="4"
                          maxLength={10000}
                          value={draft.blogContent}
                          onChange={(e) => updateEventDraft(event.id, 'blogContent', e.target.value)}
                        />
                      </div>
                    </div>
                    <p className="form-hint">
                      Proposed events are public; In progress events are hidden. Held events require a recap and photos-folder link.
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEventUpdate(event.id, {})}>
                        Save event
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEventDelete(event.id)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div id="ideas" className="grid-2" style={{ alignItems: 'start', display: activePanel === 'ideas' ? undefined : 'none' }}>
            <div className="card">
              <span className="eyebrow">IDEAS WALL MODERATION</span>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Event Ideas</h2>
              {ideaError && <p role="alert" style={{ color: 'var(--danger)' }}>{ideaError}</p>}
              {ideas.length === 0 && <p>No event ideas have been submitted yet.</p>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {ideas.map((idea) => (
                  <div key={idea.id} className="card-warm" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <strong style={{ color: 'var(--ink)' }}>{idea.title}</strong>
                      <span className="tag tag-blue">{idea.votes} votes</span>
                    </div>
                    <select
                      aria-label={`Status for ${idea.title}`}
                      className="form-control"
                      value={idea.status}
                      onChange={(e) => handleIdeaStatus(idea.id, e.target.value)}
                    >
                      <option>New</option>
                      <option>Under review</option>
                      <option>Planned</option>
                      <option>Not now</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
