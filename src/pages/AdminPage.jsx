import React, { useEffect, useState } from 'react';
import { Lock, LogOut, CheckCircle2, XCircle, Plus, Trash2 } from 'lucide-react';
import {
  createAdminNotice,
  createAdminEvent,
  deleteAdminEvent,
  deleteAdminNotice,
  getAdminNotices,
  getAdminEvents,
  getAdminEventIdeas,
  updateAdminEventIdea,
  isCurrentUserSiteAdmin,
  updateAdminNotice,
  updateAdminEvent,
} from '../lib/api';
import { supabase } from '../lib/supabaseClient';

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [passcode, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [notices, setNotices] = useState([]);
  const [noticeError, setNoticeError] = useState('');
  const [ideas, setIdeas] = useState([]);
  const [ideaError, setIdeaError] = useState('');
  const [events, setEvents] = useState([]);
  const [galleryDrafts, setGalleryDrafts] = useState({});
  const [eventError, setEventError] = useState('');
  const [newEvent, setNewEvent] = useState({
    title: '',
    startsAt: '',
    category: 'Technical',
    location: '',
    description: '',
    registrationUrl: '',
    seatsTotal: '',
    isPublished: false,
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
      setGalleryDrafts({});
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
        const [rows, noticeRows, ideaRows] = await Promise.all([getAdminEvents(), getAdminNotices(), getAdminEventIdeas()]);
        if (!active) return;
        setEvents(rows);
        setGalleryDrafts(Object.fromEntries(rows.map((event) => [event.id, event.galleryUrl || ''])));
        setNotices(noticeRows);
        setIdeas(ideaRows);
        setEventError('');
        setNoticeError('');
      })
      .catch((error) => {
        if (active) setAuthError('Could not verify administrator access: ' + error.message);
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
        isPublished: newEvent.isPublished,
      });
      setEvents((current) => [...current, created].sort((a, b) => a.date.localeCompare(b.date)));
      setGalleryDrafts((current) => ({ ...current, [created.id]: '' }));
      setNewEvent({
        title: '',
        startsAt: '',
        category: 'Technical',
        location: '',
        description: '',
        registrationUrl: '',
        seatsTotal: '',
        isPublished: false,
      });
    } catch (error) {
      setEventError('Could not create event: ' + error.message);
    }
  };

  const handleEventUpdate = async (id, updates) => {
    setEventError('');
    try {
      const updated = await updateAdminEvent(id, updates);
      setEvents((current) => current.map((event) => event.id === id ? updated : event));
      setGalleryDrafts((current) => ({ ...current, [id]: updated.galleryUrl || '' }));
    } catch (error) {
      setEventError('Could not save event: ' + error.message);
    }
  };

  const handleEventDelete = async (id) => {
    const event = events.find((item) => item.id === id);
    if (!event || !window.confirm('Delete "' + event.title + '" from Supabase?')) return;
    setEventError('');
    try {
      await deleteAdminEvent(id);
      setEvents((current) => current.filter((item) => item.id !== id));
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
            <p>Manage shared event listings, notice approvals, and public event ideas.</p>
          </div>
          <button type="button" className="btn btn-outline-light" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </section>

      {/* Charter Event Counter & Summary */}
      <section className="section-band band-white">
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

      {/* Notices Queue & Draft Composer */}
      <section className="section-band band-warm">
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
      <section className="section-band band-white">
        <div className="container">
          <div className="card" style={{ marginBottom: '1.5rem' }}>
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
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <input type="checkbox" checked={newEvent.isPublished} onChange={(e) => setNewEvent({ ...newEvent, isPublished: e.target.checked })} />
                Publish immediately
              </label>
              <button type="submit" className="btn btn-secondary"><Plus size={16} /> Save event to Supabase</button>
            </form>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {events.length === 0 && <p>No Supabase events yet. Add one above.</p>}
              {events.map((event) => (
                <div key={event.id} className="card-warm" style={{ padding: '1rem' }}>
                  <strong style={{ display: 'block', color: 'var(--ink)', marginBottom: '0.65rem' }}>{event.title}</strong>
                  <div className="grid-2" style={{ alignItems: 'end' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" htmlFor={`event-status-${event.id}`}>Status</label>
                      <select
                        id={`event-status-${event.id}`}
                        className="form-control"
                        value={event.status}
                        onChange={(e) => handleEventUpdate(event.id, { status: e.target.value })}
                      >
                        <option>Proposed</option>
                        <option>In progress</option>
                        <option>Held</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" htmlFor={`event-gallery-${event.id}`}>Public gallery folder URL</label>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                          id={`event-gallery-${event.id}`}
                          type="url"
                          className="form-control"
                          placeholder="https://drive.google.com/..."
                          value={galleryDrafts[event.id] ?? ''}
                          onChange={(e) => setGalleryDrafts((drafts) => ({ ...drafts, [event.id]: e.target.value }))}
                        />
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEventUpdate(event.id, { galleryUrl: (galleryDrafts[event.id] || '').trim() })}
                        >
                          Save
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEventDelete(event.id)}>
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid-2" style={{ alignItems: 'start' }}>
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
  );
}
