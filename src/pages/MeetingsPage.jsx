import React, { useEffect, useState } from 'react';
import { AlertCircle, Calendar, Clock, Download, FileText, Lock, LogOut, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { deleteAdminMeeting, getMeetingMinutes, getMeetingMinutesPdfUrl, getNextMeetingSettings, isCurrentUserClubMember, isCurrentUserSiteAdmin, saveAdminMeeting, updateNextMeetingSettings } from '../lib/api';
import { supabase } from '../lib/supabaseClient';

const EMPTY = { date: '', displayDate: '', time: '', venue: '', type: 'Executive Committee', title: '', purpose: '', decisionsText: '', actionItemsText: '', reviewedByAdvisor: false, minutesPdfLabel: '', minutesPdfPath: null };
function formFromMeeting(m) { return { ...m, decisionsText: (m.decisions ?? []).join('\n'), actionItemsText: (m.actionItems ?? []).map((x) => [x.task, x.owner, x.due, x.status].join(' | ')).join('\n') }; }
function payloadFromForm(m) {
  const actionItems = m.actionItemsText.split('\n').map((line) => { const [task = '', owner = '', due = '', status = 'Pending'] = line.split('|').map((x) => x.trim()); return { task, owner, due, status: status || 'Pending' }; }).filter((x) => x.task);
  return { ...m, decisions: m.decisionsText.split('\n').map((x) => x.trim()).filter(Boolean), actionItems };
}
function downloadSummary(m) {
  const body = ['INCOMPUTE - MEETING MINUTES SUMMARY', 'Title: ' + m.title, 'Date: ' + m.displayDate + ' | Time: ' + m.time + ' | Venue: ' + m.venue, 'Type: ' + m.type, 'Purpose: ' + m.purpose, '', 'KEY DECISIONS:', ...m.decisions.map((x, i) => (i + 1) + '. ' + x), '', 'ACTION ITEMS:', ...m.actionItems.map((x) => '- ' + x.task + ' (' + x.owner + ', Due: ' + x.due + ') [' + x.status + ']')].join('\n');
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = (m.minutesPdfLabel || 'meeting-minutes').replace(/\.pdf$/i, '.txt'); a.click(); URL.revokeObjectURL(url);
}

export default function MeetingsPage() {
  const [session, setSession] = useState(null), [isAdmin, setIsAdmin] = useState(false), [isMember, setIsMember] = useState(false), [loading, setLoading] = useState(true);
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [authError, setAuthError] = useState('');
  const [meetings, setMeetings] = useState([]), [next, setNext] = useState({ date: '', note: '' }), [nextForm, setNextForm] = useState({ date: '', note: '' });
  const [filter, setFilter] = useState('All'), [form, setForm] = useState(null), [pdf, setPdf] = useState(null), [saving, setSaving] = useState(false), [notice, setNotice] = useState('');

  const loadData = async () => {
    const [rows, settings] = await Promise.all([getMeetingMinutes(), getNextMeetingSettings()]);
    setMeetings(rows);
    const value = { date: settings.next_meeting_date || '', note: settings.note || '' };
    setNext(value); setNextForm(value);
  };
  useEffect(() => {
    let active = true;
    const check = async (current) => {
      setSession(current);
      if (!current) { setIsAdmin(false); setIsMember(false); setMeetings([]); setLoading(false); return; }
      setLoading(true);
      try {
        const admin = await isCurrentUserSiteAdmin();
        const member = admin ? false : await isCurrentUserClubMember();
        if (!active) return;
        setIsAdmin(admin);
        setIsMember(member);
        if (admin || member) await loadData();
        else setMeetings([]);
      }
      catch (error) { if (active) setAuthError('Could not verify access or load meetings: ' + error.message); }
      finally { if (active) setLoading(false); }
    };
    supabase.auth.getSession().then(({ data, error }) => { if (error) setAuthError(error.message); check(data?.session ?? null); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, current) => check(current));
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const login = async (e) => { e.preventDefault(); setAuthError(''); const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) setAuthError(error.message); };
  const logout = async () => { const { error } = await supabase.auth.signOut(); if (error) setAuthError(error.message); setForm(null); };
  const saveNext = async (e) => {
    e.preventDefault(); setAuthError('');
    try { const r = await updateNextMeetingSettings(nextForm); const value = { date: r.next_meeting_date || '', note: r.note || '' }; setNext(value); setNextForm(value); setNotice('Next meeting details saved.'); }
    catch (error) { setAuthError('Could not save next meeting details: ' + error.message); }
  };
  const saveMeeting = async (e) => {
    e.preventDefault(); setSaving(true); setAuthError('');
    try { const row = await saveAdminMeeting(payloadFromForm(form), form.id || null, pdf); setMeetings((list) => [row, ...list.filter((x) => x.id !== row.id)].sort((a, b) => b.date.localeCompare(a.date))); setForm(null); setPdf(null); setNotice('Meeting saved.'); }
    catch (error) { setAuthError('Could not save meeting: ' + error.message); }
    finally { setSaving(false); }
  };
  const removeMeeting = async (m) => {
    if (!window.confirm('Delete "' + m.title + '" and its uploaded PDF?')) return;
    try { await deleteAdminMeeting(m); setMeetings((list) => list.filter((x) => x.id !== m.id)); setNotice('Meeting deleted.'); }
    catch (error) { setAuthError('Could not delete meeting: ' + error.message); }
  };
  const openPdf = async (m) => { try { window.open(await getMeetingMinutesPdfUrl(m.minutesPdfPath), '_blank', 'noopener,noreferrer'); } catch (error) { setAuthError(error.message); } };
  const types = ['All', ...new Set(meetings.map((m) => m.type))], visible = filter === 'All' ? meetings : meetings.filter((m) => m.type === filter);
  if (loading) return <p className="container">Checking administrator access...</p>;

  if (!session || (!isAdmin && !isMember)) return <div>
    <section className="page-hero"><div className="container"><span className="eyebrow eyebrow-yellow">MEMBER AREA</span><h1>Club Meetings &amp; Minutes</h1><p>Sign in with your @inspiria.edu.in account provisioned by an InCompute administrator to view meeting records and PDFs.</p></div></section>
    <section className="section-band band-warm"><div className="container" style={{ maxWidth: 520 }}><div className="card"><h2>Member Sign In</h2>
      {session && !isAdmin && !isMember ? <><div className="callout"><AlertCircle size={18} />This account is not an active InCompute member or site administrator.</div><button className="btn btn-outline" onClick={logout}><LogOut size={16} /> Sign Out</button></> : <form onSubmit={login}>
        <div className="form-group"><label className="form-label" htmlFor="meeting-email">College email</label><input id="meeting-email" type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="form-group"><label className="form-label" htmlFor="meeting-password">Password</label><input id="meeting-password" type="password" className="form-control" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {authError && <p role="alert">{authError}</p>}<button className="btn btn-primary"><Lock size={16} /> Unlock Meetings</button>
      </form>}</div></div></section>
  </div>;

  const setField = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  return <div>
    <section className="page-hero"><div className="container" style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}><div><span className="eyebrow eyebrow-yellow">{isAdmin ? 'ADMIN MEETING MANAGEMENT' : 'MEMBER MEETING MINUTES'}</span><h1>Meetings, Decisions &amp; Action Items</h1><p>Meeting records and PDFs are available to active InCompute members. Upload and editing tools are admin-only.</p></div><button className="btn btn-outline-light" onClick={logout}><LogOut size={16} /> Sign Out</button></div></section>
    <section className="section-band band-warm"><div className="container">
      {authError && <p role="alert" style={{ color: 'var(--danger)' }}>{authError}</p>}{notice && <p role="status">{notice}</p>}
      <div className="card" style={{ marginBottom: '1.5rem' }}><h2>Next Meeting</h2><p>{next.date ? new Date(next.date + 'T00:00:00').toLocaleDateString() : 'No date set'}{next.note ? ' - ' + next.note : ''}</p>
        {isAdmin && <form onSubmit={saveNext} className="grid-2"><div className="form-group"><label className="form-label">Date</label><input type="date" className="form-control" value={nextForm.date} onChange={(e) => setNextForm({ ...nextForm, date: e.target.value })} /></div><div className="form-group"><label className="form-label">Note</label><input className="form-control" value={nextForm.note} onChange={(e) => setNextForm({ ...nextForm, note: e.target.value })} /></div><button className="btn btn-primary">Save next meeting</button></form>}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div className="tabs" role="tablist">{types.map((t) => <button type="button" key={t} className={'tab-btn ' + (filter === t ? 'active' : '')} onClick={() => setFilter(t)}>{t}</button>)}</div>{isAdmin && <button type="button" className="btn btn-primary" onClick={() => { setForm({ ...EMPTY }); setPdf(null); }}><Plus size={16} /> Add meeting</button>}</div>
      {form && <form className="card" onSubmit={saveMeeting} style={{ margin: '1rem 0' }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><h2>{form.id ? 'Edit meeting' : 'Add meeting'}</h2><button type="button" className="btn btn-outline btn-sm" onClick={() => { setForm(null); setPdf(null); }}><X size={15} /> Cancel</button></div>
        <div className="grid-2">
          <div className="form-group"><label className="form-label">Date</label><input required type="date" className="form-control" value={form.date || ''} onChange={(e) => setField('date', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Display date</label><input required className="form-control" value={form.displayDate || ''} onChange={(e) => setField('displayDate', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Time</label><input required className="form-control" value={form.time || ''} onChange={(e) => setField('time', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Venue</label><input required className="form-control" value={form.venue || ''} onChange={(e) => setField('venue', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Meeting type</label><input required className="form-control" value={form.type || ''} onChange={(e) => setField('type', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Title</label><input required className="form-control" value={form.title || ''} onChange={(e) => setField('title', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Purpose / summary</label><textarea required className="form-control" value={form.purpose || ''} onChange={(e) => setField('purpose', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Decisions, one per line</label><textarea rows="4" className="form-control" value={form.decisionsText || ''} onChange={(e) => setField('decisionsText', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Actions: task | owner | due | status per line</label><textarea rows="4" className="form-control" value={form.actionItemsText || ''} onChange={(e) => setField('actionItemsText', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Minutes PDF (max 10 MB)</label><input type="file" accept="application/pdf,.pdf" className="form-control" onChange={(e) => setPdf(e.target.files?.[0] || null)} />{form.minutesPdfLabel && <small>Current: {form.minutesPdfLabel}</small>}</div>
          <label className="form-label"><input type="checkbox" checked={Boolean(form.reviewedByAdvisor)} onChange={(e) => setField('reviewedByAdvisor', e.target.checked)} /> Advisor reviewed</label>
        </div>{pdf && <p>Selected: {pdf.name}</p>}<button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save meeting'}</button>
      </form>}
      {visible.length === 0 ? <div className="card"><p>No meeting minutes are available.</p></div> : <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>{visible.map((m) => <article key={m.id} className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.75rem', flexWrap: 'wrap' }}><div><span className="tag tag-blue">{m.type}</span>{m.reviewedByAdvisor && <span className="tag tag-success">Advisor Reviewed</span>}</div><div style={{ display: 'flex', gap: '.5rem' }}>
          {m.minutesPdfPath ? <button type="button" className="btn btn-secondary btn-sm" onClick={() => openPdf(m)}><FileText size={15} /> View PDF</button> : <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadSummary(m)}><Download size={15} /> Download Summary</button>}
          {isAdmin && <><button type="button" className="btn btn-outline btn-sm" onClick={() => { setForm(formFromMeeting(m)); setPdf(null); }}><Pencil size={15} /> Edit</button><button type="button" className="btn btn-outline btn-sm" onClick={() => removeMeeting(m)}><Trash2 size={15} /> Delete</button></>}
        </div></div>
        <h2>{m.title}</h2><p>{m.purpose}</p><div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}><span><Calendar size={15} /> {m.displayDate}</span><span><Clock size={15} /> {m.time}</span><span><MapPin size={15} /> {m.venue}</span></div>
        <div className="grid-2"><div><h3>Key Decisions</h3><ul className="bullet-list">{m.decisions.map((x, i) => <li key={i}>{x}</li>)}</ul></div><div><h3>Action Items</h3><div className="table-wrap"><table><thead><tr><th>Task</th><th>Owner</th><th>Due</th><th>Status</th></tr></thead><tbody>{m.actionItems.map((x, i) => <tr key={i}><td>{x.task}</td><td>{x.owner}</td><td>{x.due}</td><td>{x.status}</td></tr>)}</tbody></table></div></div></div>
      </article>)}</div>}
    </div></section>
  </div>;
}
