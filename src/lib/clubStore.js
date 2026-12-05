export function isNoticeNew(notice, referenceDate = new Date()) {
  const publishedAt = new Date(notice.date);
  const diffDays = (referenceDate.getTime() - publishedAt.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 7;
}

export function getNextUpcomingEvent(referenceDate = new Date(), events = []) {
  const today = referenceDate.toISOString().slice(0, 10);
  return events
    .filter((event) => event.status !== 'Held' && event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0] || null;
}

export function getEventCountdownLabel(eventDateIso, referenceDate = new Date()) {
  const start = new Date(referenceDate.toISOString().slice(0, 10));
  const target = new Date(eventDateIso);
  const diffDays = Math.round((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Happening today';
  if (diffDays === 1) return '1 day left';
  return `${diffDays} days left`;
}

export function getEventCountdownParts(eventDateIso, now = new Date()) {
  const target = new Date(`${eventDateIso}T09:30:00`);
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  return {
    days: Math.floor(diffMs / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diffMs / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diffMs / (1000 * 60)) % 60),
  };
}
