import { useEffect, useState } from 'react';

const waypoints = [
  { id: 'home', code: '01', label: 'ORIGIN' },
  { id: 'about1', code: '02', label: 'IDENTITY' },
  { id: 'skills', code: '03', label: 'ARSENAL' },
  { id: 'timeline1', code: '04', label: 'TIMELINE' },
  { id: 'services1', code: '05', label: 'SYSTEMS' },
  { id: 'projects1', code: '06', label: 'ARCHIVE' },
  { id: 'resume1', code: '07', label: 'PROFILE' },
  { id: 'contact1', code: '08', label: 'SIGNAL' },
];

export default function ArcticHud() {
  const [activeId, setActiveId] = useState('home');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      setProgress(Math.min(Math.max(y / maxScroll, 0), 1));

      const probe = y + window.innerHeight * 0.35;
      const sections = document.querySelectorAll('section[id]');
      sections.forEach((sec) => {
        if (probe >= sec.offsetTop && probe < sec.offsetTop + sec.offsetHeight) {
          setActiveId(sec.id);
        }
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <aside className="arctic-hud" aria-label="Section journey indicator">
      <div className="arctic-hud__track">
        <div
          className="arctic-hud__fill"
          style={{ height: `${Math.round(progress * 100)}%` }}
        />
      </div>

      <nav className="arctic-hud__waypoints">
        {waypoints.map(({ id, code, label }) => {
          const active = activeId === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              className={`arctic-hud__item${active ? ' is-active' : ''}`}
              aria-current={active ? 'location' : undefined}
            >
              <span className="arctic-hud__dot" />
              <span className="arctic-hud__code">{code}</span>
              <span className="arctic-hud__label">{label}</span>
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
