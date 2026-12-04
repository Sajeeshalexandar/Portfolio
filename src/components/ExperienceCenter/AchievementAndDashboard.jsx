import { useEffect, useState } from 'react';
import { portfolioKnowledge, projects, resumeFacts } from '../../data/portfolioKnowledge';

const EVENTS_CACHE_KEY = 'portfolio_gh_events_v1';

export default function AchievementAndDashboard() {
  const [events, setEvents] = useState([]);
  const [eventsStatus, setEventsStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    async function loadEvents() {
      try {
        const cached = localStorage.getItem(EVENTS_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.ts < 15 * 60 * 1000 && Array.isArray(parsed.data)) {
            if (!cancelled) {
              setEvents(parsed.data);
              setEventsStatus('ready');
            }
            return;
          }
        }
      } catch {
        // ignore
      }

      try {
        const res = await fetch('https://api.github.com/users/Sajeeshalexandar/events/public?per_page=8');
        if (!res.ok) throw new Error(`GitHub status ${res.status}`);
        const data = await res.json();
        const mapped = (Array.isArray(data) ? data : []).map((ev) => ({
          id: ev.id,
          type: ev.type.replace('Event', ''),
          repo: ev.repo?.name || 'Sajeeshalexandar',
          date: ev.created_at,
        }));
        try {
          localStorage.setItem(EVENTS_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: mapped }));
        } catch {
          // ignore
        }
        if (!cancelled) {
          setEvents(mapped);
          setEventsStatus('ready');
        }
      } catch {
        if (!cancelled) setEventsStatus('unavailable');
      }
    }
    loadEvents();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="dev-gallery">
      <div className="dev-hub__split">
        <article className="dev-compare__card">
          <span className="skill-tree__eyebrow">VERIFIED ACHIEVEMENTS</span>
          <h4>Credentials, Awards &amp; Training</h4>
          <ul>
            <li><strong>2025:</strong> {resumeFacts.recognition}</li>
            {resumeFacts.credentials.map((c) => <li key={c}>{c}</li>)}
            {resumeFacts.training.map((t) => (
              <li key={t.title}>{t.title} — {t.organization} ({t.date})</li>
            ))}
          </ul>
        </article>

        <article className="dev-compare__card">
          <span className="skill-tree__eyebrow">PERSONAL DEVELOPER DASHBOARD</span>
          <h4>Verified Snapshot &amp; Public Activity</h4>
          <p className="dev-arch__note">
            <strong>Seeking:</strong> {portfolioKnowledge.personal.seeking} · <strong>Verified Projects:</strong> {projects.length} portfolio projects + 1 IoT team framework.
          </p>
          {eventsStatus === 'loading' && <p>Loading recent public GitHub activity…</p>}
          {eventsStatus === 'unavailable' && (
            <p className="resume-analyzer__muted">
              Live GitHub activity feed is currently unavailable (offline or rate-limited). Visit{' '}
              <a href={portfolioKnowledge.contact.github} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ice-blue)' }}>
                github.com/Sajeeshalexandar
              </a>{' '}
              for full commit history.
            </p>
          )}
          {eventsStatus === 'ready' && events.length > 0 && (
            <ul>
              {events.map((ev) => (
                <li key={ev.id}>
                  <strong>{ev.type}</strong> on <code>{ev.repo}</code> ({new Date(ev.date).toLocaleDateString()})
                </li>
              ))}
            </ul>
          )}
          {eventsStatus === 'ready' && events.length === 0 && (
            <p className="resume-analyzer__muted">No recent public GitHub events in the last 90 days.</p>
          )}
        </article>
      </div>
    </div>
  );
}
