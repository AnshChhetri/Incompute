import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CLUB_INFO, COMPUTING_STREAMS, CAMPUS_ECOSYSTEM } from '../data/clubData';
import {
  getNextUpcomingEvent,
  getEventCountdownParts,
  isNoticeNew,
} from '../lib/clubStore';
import { getPublicEventIdeas, getPublishedEvents, getPublishedNotices, voteForEventIdea } from '../lib/api';
import { ThumbsUp, ExternalLink } from 'lucide-react';
import OrbitScene from '../components/OrbitScene';

gsap.registerPlugin(ScrollTrigger);

const HIGHLIGHTS = [
  { value: '6+', label: 'Events per year', sub: 'Charter minimum across both semesters' },
  { value: '4', label: 'Computing streams', sub: 'BCA, Data Science, AI & ML, Cyber Security' },
  { value: '100%', label: 'Student-led', sub: 'Guided by Faculty Advisors & Observer' },
  { value: '4', label: 'Observance days', sub: 'Marked every year on the club calendar' },
];

const STUDENT_VOICES = [
  {
    quote:
      '“Software Freedom Day gave our first-year batch a practical introduction to Git and open-source workflows.”',
    author: 'BCA · Year 2 Member',
  },
  {
    quote:
      '“Having one official calendar and registration link makes it easy to plan around university exams.”',
    author: 'BSc Data Science · Year 3',
  },
  {
    quote:
      '“Bringing an idea to the Program Committee actually turns into a real lab session for everyone.”',
    author: 'AI & ML · Program Volunteer',
  },
];

export default function HomePage() {
  const pageRef = useRef(null);
  const [now, setNow] = useState(() => new Date());
  const [events, setEvents] = useState([]);
  const [notices, setNotices] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [votedIds, setVotedIds] = useState([]);
  const [ideasError, setIdeasError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

<<<<<<< HEAD
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const context = gsap.context(() => {
      gsap.from('.home-hero-copy > *', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', clearProps: 'all' });
      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          y: 30,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        });
      });
    }, pageRef);
    return () => context.revert();
  }, []);

  const events = getEvents();
  const nextEvent = getNextUpcomingEvent(now);
=======
  useEffect(() => {
    let active = true;
    Promise.all([getPublishedEvents(), getPublishedNotices(), getPublicEventIdeas()])
      .then(([eventRows, noticeRows, ideaRows]) => {
        if (!active) return;
        setEvents(eventRows);
        setNotices(noticeRows);
        setIdeas(ideaRows);
      })
      .catch((error) => console.error('Could not load home page content from Supabase:', error));
    return () => { active = false; };
  }, []);

  const nextEvent = getNextUpcomingEvent(now, events);
  const countdownLabel = nextEvent ? getEventCountdownLabel(nextEvent.date, now) : null;
>>>>>>> c0ef87b14ea5ea1f11f3e05a255f63889abb3012
  const countdownParts = nextEvent ? getEventCountdownParts(nextEvent.date, now) : null;
  const featuredEvents = events.filter((e) => e.status !== 'Held').slice(0, 3);
  const semesterTimeline = events.filter((e) => e.status !== 'Held').slice(0, 5);
  const latestNotices = notices.slice(0, 3);

  const handleVote = async (id) => {
    if (votedIds.includes(id)) return;
    setIdeasError('');
    try {
      const votes = await voteForEventIdea(id);
      setVotedIds((previous) => [...previous, id]);
      setIdeas((previous) => previous.map((idea) => idea.id === id ? { ...idea, votes } : idea));
    } catch (error) {
      setIdeasError('Could not save your vote: ' + error.message);
    }
  };

  return (
<<<<<<< HEAD
    <div className="home-page" ref={pageRef}>
      <section className="home-hero">
        <div className="home-hero-grid">
          <div className="home-hero-copy">
            <div className="home-kicker"><span className="live-dot" /> THE COMPUTING CLUB · INSPIRIA KNOWLEDGE CAMPUS</div>
            <div className="home-brand-name" aria-label="InCompute">In<span>Compute</span></div>
            <h1>Curiosity<br />in motion.</h1>
            <p className="home-intro">A student-run space to make things, break things, and figure out what comes next. Built across four computing streams, right here on campus.</p>
            <div className="home-actions">
              <Link to="/events" className="home-button">Find your next thing <span>↗</span></Link>
              <Link to="/about" className="home-text-link">A little about us <span>→</span></Link>
            </div>
            <div className="home-cohort"><div className="cohort-avatars"><i>B</i><i>D</i><i>A</i><i>C</i></div><span>Four streams.<br /><strong>One shared playground.</strong></span></div>
=======
    <div>
      {/* Hero Section — Inspiria School of Computer Application + InCompute */}
      <section className="section-band band-navy" style={{ borderBottom: '4px solid #FFD306' }}>
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '40px' }}>
            <div>
              <span className="eyebrow eyebrow-yellow">
                INSPIRIA KNOWLEDGE CAMPUS · SCHOOL OF COMPUTER APPLICATION
              </span>
              <h1 style={{ marginBottom: '1rem' }}>
                InCompute — {CLUB_INFO.tagline}
              </h1>
              <p style={{ color: 'rgba(255, 255, 255, 0.88)', marginBottom: '1.5rem', fontSize: '1.05rem' }}>
                One trusted home for computing students across BCA, BSc Data Science, AI &amp; ML,
                and Cyber Security — bridging classroom theory with workshops, hackathons, and
                peer mentorship.
              </p>

              <div className="hero-meta-strip">
                <span className="hero-meta-pill">Years 1 to 4</span>
                <span className="hero-meta-pill">4 Computing Streams</span>
                <span className="hero-meta-pill">On-Campus Labs</span>
                <span className="hero-meta-pill">Official Certification</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
                <Link to="/events" className="btn btn-primary">
                  See upcoming events
                </Link>
                <a href={CLUB_INFO.googleFormUrl} target="_blank" rel="noreferrer" className="btn btn-outline-light">
                  Suggest an event
                </a>
              </div>
            </div>

            {nextEvent ? (
              <div
                style={{
                  backgroundColor: 'rgba(2, 48, 200, 0.92)',
                  borderRadius: '10px',
                  padding: '2rem',
                  border: '1px solid rgba(255, 211, 6, 0.45)',
                  boxShadow: '0 16px 36px rgba(0, 0, 0, 0.25)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="eyebrow eyebrow-yellow" style={{ marginBottom: 0 }}>
                    NEXT UPCOMING EVENT
                  </span>
                  <span className="tag" style={{ background: '#FFD306', color: '#0B1020', borderColor: 'transparent' }}>
                    {countdownLabel}
                  </span>
                </div>

                <h2 style={{ color: '#FFFFFF', fontSize: '1.4rem', marginBottom: '0.5rem' }}>
                  {nextEvent.title}
                </h2>
                <p style={{ color: 'rgba(255, 255, 255, 0.86)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
                  {nextEvent.displayDate} · {nextEvent.venue}
                </p>

                {countdownParts && (
                  <div className="countdown-strip" aria-label="Live countdown to next event">
                    <div className="countdown-box">
                      <span className="countdown-num">{countdownParts.days}</span>
                      <span className="countdown-unit">Days</span>
                    </div>
                    <div className="countdown-box">
                      <span className="countdown-num">{countdownParts.hours}</span>
                      <span className="countdown-unit">Hours</span>
                    </div>
                    <div className="countdown-box">
                      <span className="countdown-num">{countdownParts.minutes}</span>
                      <span className="countdown-unit">Mins</span>
                    </div>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                    borderTop: '1px solid rgba(255, 255, 255, 0.2)',
                    paddingTop: '1rem',
                  }}
                >
                  <span style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.9)' }}>
                    {nextEvent.seatsLeft} seats left · {nextEvent.category}
                  </span>
                  <Link to={`/events/${nextEvent.id}`} className="btn btn-primary btn-sm">
                    Register →
                  </Link>
                </div>
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: '#0230C8',
                  borderRadius: '10px',
                  padding: '2rem',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                }}
              >
                <span className="eyebrow eyebrow-yellow">EVENT CALENDAR</span>
                <h3 style={{ color: '#FFFFFF', marginBottom: '0.75rem' }}>
                  No upcoming events published yet
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.86)', marginBottom: '1.5rem' }}>
                  Have a workshop or coding challenge in mind? Propose it for the semester calendar.
                </p>
                <a href="#public-ideas" className="btn btn-primary btn-sm">
                  Bring one idea
                </a>
              </div>
            )}
>>>>>>> c0ef87b14ea5ea1f11f3e05a255f63889abb3012
          </div>
          <div className="home-visual" aria-label="InCompute orbital sculpture">
            <div className="visual-index">FIELD NOTE 001 <span>·</span> THE INCOMPUTE ORBIT</div>
            <OrbitScene />
            <div className="orbit-caption"><span>01 / 04</span><span>Ideas in motion</span></div>
            <div className="orbit-coordinate">26° 43′ N<br />88° 23′ E</div>
            <div className="orbit-stamp">IC<br /><span>EST. 2024</span></div>
          </div>
          <div className="hero-bottomline"><span>CODE · CREATE · CONNECT</span><span>SCROLL TO EXPLORE <i>↓</i></span><span>26–27 / SILIGURI, INDIA</span></div>
        </div>
      </section>

      <section className="home-manifesto section-band band-white">
        <div className="container manifesto-grid">
          <span className="eyebrow">A NOTE FROM THE CLUB</span>
          <div className="manifesto-copy"><h2><span>Not just learning</span><span>about tech.</span><em>Making it.</em></h2><p>From a first Git commit to a full-campus hackathon, InCompute is where classroom curiosity gets its hands dirty. No gatekeeping. Just good questions, generous people, and a lot of experiments.</p><Link to="/about" className="editorial-link">Get to know the club <span>↗</span></Link></div>
          <div className="manifesto-footnote">01 — THE WHY<br /><br />LEARN OUT LOUD.<br />BUILD TOGETHER.</div>
        </div>
      </section>

      <section className="section-band band-navy home-next" data-reveal>
        <div className="container">
          {nextEvent ? (
              <div className="next-event-feature">
                <div className="next-event-copy">
                  <div className="home-kicker"><span className="live-dot" /> NEXT ON THE CLUB CALENDAR</div>
                  <h2>{nextEvent.title}</h2>
                  <p>{nextEvent.summary}</p>
                  <div className="next-event-meta"><span>{nextEvent.displayDate}</span><span>{nextEvent.venue}</span><span>{nextEvent.category}</span></div>
                  <Link to={`/events/${nextEvent.id}`} className="home-button">Save your seat <span>↗</span></Link>
                </div>
                <div className="event-count-card">
                  <span className="eyebrow eyebrow-yellow">THE COUNTDOWN IS ON</span>
                  <div className="countdown-strip" aria-label="Live countdown to next event">
                    {countdownParts && <><div className="countdown-box"><span className="countdown-num">{countdownParts.days}</span><span className="countdown-unit">Days</span></div><div className="countdown-box"><span className="countdown-num">{countdownParts.hours}</span><span className="countdown-unit">Hours</span></div><div className="countdown-box"><span className="countdown-num">{countdownParts.minutes}</span><span className="countdown-unit">Mins</span></div></>}
                  </div>
                  <span className="event-seats">{nextEvent.seatsLeft} seats left <span>·</span> {nextEvent.category}</span>
                </div>
              </div>
            ) : (
              <div className="next-event-feature"><div className="next-event-copy"><div className="home-kicker"><span className="live-dot" /> THE CLUB CALENDAR</div><h2>Something good<br />is in the works.</h2><p>No upcoming events published just yet. Got an idea for a workshop or coding challenge? Help us shape the semester.</p><Link to="/#public-ideas" className="home-button">Pitch an idea <span>↗</span></Link></div><div className="event-count-card"><span className="eyebrow eyebrow-yellow">THE NEXT CHAPTER</span><p>Built by students,<br />for the curious.</p></div></div>
            )}
        </div>
      </section>
      {/* Section 1: Club Highlights & Computing Streams (White) */}
      <section className="section-band band-white" data-reveal>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">SCHOOL OF COMPUTER APPLICATION</span>
              <h2>Specialisations &amp; club highlights</h2>
            </div>
            <Link to="/about" className="btn btn-outline btn-sm">
              Club Charter
            </Link>
          </div>

          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            {HIGHLIGHTS.map((item) => (
              <div key={item.label} className="stat-card">
                <div className="stat-value">{item.value}</div>
                <div className="stat-label">{item.label}</div>
                <p className="stat-sub">{item.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid-4">
            {COMPUTING_STREAMS.map((stream) => (
              <article key={stream.code} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span className="tag tag-blue" style={{ marginBottom: '0.75rem' }}>
                    {stream.code}
                  </span>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.45rem' }}>{stream.title}</h3>
                  <p style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>{stream.focus}</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {stream.tracks.map((t) => (
                    <span key={t} className="tag" style={{ fontSize: '0.72rem' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events & This Semester at a Glance (Warm Cream) */}
      <section className="section-band band-warm" data-reveal>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">OUR EVENTS</span>
              <h2>Upcoming workshops &amp; hackathons</h2>
            </div>
            <Link to="/events" className="btn btn-outline btn-sm">
              Full Calendar
            </Link>
          </div>

          <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
            {featuredEvents.map((evt) => (
              <article
                key={evt.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}
              >
                <div
                  style={{
                    height: '124px',
                    background: 'linear-gradient(135deg, #02127A 0%, #0230C8 100%)',
                    padding: '1.15rem 1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    borderBottom: '3px solid #FFD306',
                  }}
                >
                  <span className="eyebrow eyebrow-yellow" style={{ marginBottom: 0 }}>
                    {evt.category}
                  </span>
                  <span style={{ color: '#FFFFFF', fontSize: '0.85rem', fontWeight: 500 }}>
                    {evt.venue}
                  </span>
                </div>

                <div
                  style={{
                    padding: '1.4rem',
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1,
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <h3 style={{ marginBottom: '0.55rem' }}>{evt.title}</h3>
                    <p style={{ fontSize: '0.92rem', marginBottom: '1.25rem' }}>{evt.summary}</p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      paddingTop: '1rem',
                      borderTop: '1px solid var(--grey-border)',
                    }}
                  >
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                      {evt.displayDate}
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <Link to={`/events/${evt.id}`} className="btn btn-secondary btn-sm">
                        {evt.status === 'Held' ? 'Details' : 'Register'}
                      </Link>
                      {evt.status === 'Held' && evt.galleryUrl && (
                        <a href={evt.galleryUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                          View Gallery
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* This Semester at a Glance */}
          <div className="card">
            <span className="eyebrow">THIS SEMESTER AT A GLANCE</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {semesterTimeline.map((evt) => (
                <div
                  key={evt.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    paddingBottom: '0.75rem',
                    borderBottom: '1px solid var(--grey-border)',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem' }}>
                    <strong style={{ color: 'var(--ink)' }}>{evt.title}</strong>
                    <span className="tag tag-blue">{evt.category}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                      {evt.displayDate}
                    </span>
                  </div>
                  <Link to={`/events/${evt.id}`} style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                    Details →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Latest Notices & Campus Learning Ecosystem (White) */}
      <section className="section-band band-white" data-reveal>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">NOTICE BOARD</span>
              <h2>Latest approved notices</h2>
            </div>
            <Link to="/notices" className="btn btn-outline btn-sm">
              All Notices
            </Link>
          </div>

          <div className="grid-3" style={{ marginBottom: '4rem' }}>
            {latestNotices.map((notice) => (
              <article
                key={notice.id}
                className="card"
                style={notice.pinned ? { border: '2px solid var(--blue)' } : undefined}
              >
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                  {notice.pinned && <span className="tag tag-yellow">Pinned</span>}
                  <span className="tag tag-blue">{notice.category}</span>
                  {isNoticeNew(notice, now) && <span className="tag tag-success">New</span>}
                </div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: '0.45rem' }}>{notice.title}</h3>
                <p style={{ fontSize: '0.875rem', marginBottom: '0.75rem' }}>{notice.body}</p>
                <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  Posted {notice.date}
                </span>
              </article>
            ))}
          </div>

          <div className="grid-2" style={{ alignItems: 'stretch', gap: '28px' }}>
            <div className="card-warm">
              <span className="eyebrow">CAMPUS LEARNING ECOSYSTEM</span>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
                Built around Inspiria’s tech infrastructure
              </h2>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {CAMPUS_ECOSYSTEM.map((item) => (
                  <div key={item.title} style={{ borderLeft: '3px solid #FFD306', paddingLeft: '0.9rem' }}>
                    <h4 style={{ marginBottom: '0.15rem', color: 'var(--ink)' }}>{item.title}</h4>
                    <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span className="eyebrow">CHARTER &amp; GOVERNANCE</span>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.85rem' }}>
                  One trusted hub, zero scattered chats
                </h2>
                <p style={{ marginBottom: '1rem' }}>
                  Formerly the Computing Club, InCompute operates under a clear student-led charter
                  reviewed by Faculty Advisors and the Head of School.
                </p>
                <ul className="bullet-list" style={{ marginBottom: '1.5rem' }}>
                  <li>Every notice and gallery album is approved before going live</li>
                  <li>Official registration connects through Inspiria’s facility</li>
                  <li>Member names appear only on the Team page — never on posters</li>
                  <li>No student ideas in yet? Bring one idea and help shape the calendar</li>
                </ul>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <a href="#public-ideas" className="btn btn-primary">
                  Bring one idea
                </a>
                <Link to="/team" className="btn btn-outline">
                  Meet the Team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public ideas wall and official idea submission */}
      <section id="public-ideas" className="section-band band-warm" data-reveal>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">COMMUNITY VOTING</span>
              <h2>Public Ideas Wall</h2>
              <p style={{ marginBottom: 0 }}>Vote for ideas you would like to see at an upcoming club event.</p>
            </div>
            <a href={CLUB_INFO.googleFormUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
              Suggest an Idea <ExternalLink size={15} />
            </a>
          </div>
          {ideasError && <p role="alert" style={{ color: 'var(--danger)' }}>{ideasError}</p>}
          {ideas.length === 0 ? (
            <div className="card">
              <p style={{ marginBottom: '0.75rem' }}>No public ideas are available yet. Have an event idea?</p>
              <a href={CLUB_INFO.googleFormUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                Submit it via Google Form <ExternalLink size={14} />
              </a>
            </div>
          ) : (
            <div className="grid-2">
              {ideas.map((idea) => {
                const hasVoted = votedIds.includes(idea.id);
                return (
                  <article key={idea.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <div>
                        <span className="tag tag-blue">{idea.type}</span>
                        <span className={`tag ${idea.status === 'Planned' ? 'tag-success' : 'tag-yellow'}`} style={{ marginLeft: '0.4rem' }}>{idea.status}</span>
                      </div>
                      <button type="button" className={`btn btn-sm ${hasVoted ? 'btn-secondary' : 'btn-outline'}`} disabled={hasVoted} onClick={() => handleVote(idea.id)} aria-label={`Vote for ${idea.title}`}>
                        <ThumbsUp size={14} /> {idea.votes}
                      </button>
                    </div>
                    <h3 style={{ marginTop: '0.75rem' }}>{idea.title}</h3>
                    <p style={{ fontSize: '0.9rem' }}>{idea.description}</p>
                    <span style={{ fontSize: '0.8125rem', color: 'var(--ink-muted)' }}>Preferred: {idea.preferredMonth} · Audience: {idea.audience}</span>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Student Voices */}
      <section className="section-band band-white" data-reveal>
        <div className="container">
          <span className="eyebrow">COMMUNITY</span>
          <h2 style={{ marginBottom: '2rem' }}>Student voices</h2>
          <div className="grid-3">
            {STUDENT_VOICES.map((voice) => (
              <div key={voice.author} className="card-warm">
                <p style={{ fontSize: '0.95rem', color: 'var(--ink)', marginBottom: '1.25rem' }}>
                  {voice.quote}
                </p>
                <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--blue)' }}>
                  {voice.author}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
