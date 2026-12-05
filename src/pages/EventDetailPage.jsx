import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Users, ExternalLink } from 'lucide-react';
import { getPublishedEventById } from '../lib/api';

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublishedEventById(id)
      .then((row) => { if (active) setEvent(row); })
      .catch(() => { if (active) setError('This event could not be loaded right now. Please try again later.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return <section className="section-band band-white"><div className="container"><div className="card"><p>Loading event…</p></div></div></section>;
  }

  if (error || !event) {
    return (
      <section className="section-band band-white">
        <div className="container">
          <div className="card" role={error ? 'alert' : undefined}>
            <h2>{error ? 'Event unavailable' : 'Event not found'}</h2>
            <p>{error || 'The event is not on the published calendar.'}</p>
            <Link to="/events" className="btn btn-primary">Back to Events</Link>
          </div>
        </div>
      </section>
    );
  }

  const seatsLeft = Math.max(0, Number(event.seatsLeft) || 0);

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <Link to="/events" style={{ color: 'var(--yellow)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to Event Calendar
          </Link>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span className="tag" style={{ background: 'rgba(255,255,255,0.14)', color: '#FFF', borderColor: 'transparent' }}>{event.category}</span>
            <span className="tag" style={{ background: 'var(--yellow)', color: 'var(--ink)', borderColor: 'transparent' }}>{event.status}</span>
          </div>
          <h1>{event.title}</h1>
          <p>{event.summary}</p>
        </div>
      </section>

      <section className="section-band band-warm">
        <div className="container">
          <div className="grid-2">
            <div className="card">
              <span className="eyebrow">OVERVIEW</span>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>Event Details</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.95rem' }}><Calendar size={18} style={{ color: 'var(--blue)' }} /><span><strong>Date:</strong> {event.displayDate}</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.95rem' }}><MapPin size={18} style={{ color: 'var(--blue)' }} /><span><strong>Venue:</strong> {event.venue}</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.95rem' }}><Users size={18} style={{ color: 'var(--blue)' }} /><span><strong>Audience:</strong> {event.audience || 'All Computing Students'}</span></div>
              </div>
              {event.status !== 'Held' && (
                <div className="callout" style={{ marginBottom: '1.5rem' }}>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--ink)' }}>{seatsLeft > 0 ? `${seatsLeft} of ${event.seatsTotal} seats left` : 'No seats currently available'}</strong>
                    {event.deadline && <span style={{ fontSize: '0.875rem', color: 'var(--ink-muted)' }}>Registration deadline: {event.deadline}</span>}
                  </div>
                </div>
              )}
              {event.status !== 'Held' && event.officialRegUrl ? (
                <a href={event.officialRegUrl} className="btn btn-primary" style={{ width: '100%' }} target="_blank" rel="noreferrer">Open Registration Form <ExternalLink size={16} /></a>
              ) : event.status !== 'Held' ? (
                <p className="form-hint">Registration details will be posted here by the club admin.</p>
              ) : null}
              {event.status === 'Held' && event.galleryUrl && (
                <a href={event.galleryUrl} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ width: '100%', marginTop: '0.75rem' }}>View Event Photos in Drive <ExternalLink size={16} /></a>
              )}
            </div>

            <div className="card">
              <span className="eyebrow">EVENT INFORMATION</span>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{event.status === 'Held' ? 'Event Recap' : 'About this event'}</h2>
              <p style={{ whiteSpace: 'pre-wrap' }}>
                {event.status === 'Held' && event.blogContent
                  ? event.blogContent
                  : event.summary || 'More details will be shared by the club.'}
              </p>
              {event.dateNote && <div className="callout"><span>{event.dateNote}</span></div>}
              {event.documentLabel && <p className="form-hint">{event.documentLabel}</p>}
              {event.needsTeam && <p className="form-hint">This event requires a team. Check the registration form for team requirements.</p>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
