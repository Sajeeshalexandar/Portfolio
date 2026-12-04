import { useEffect, useMemo, useRef, useState } from 'react';
import {
  careerTimeline,
  portfolioKnowledge,
  projects,
  resumeFacts,
  services,
  skillCategories,
} from '../data/portfolioKnowledge';
import { openExperienceStation, openZeeAI, PORTFOLIO_EVENTS } from '../utils/portfolioEvents';

export default function GlobalSearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener(PORTFOLIO_EVENTS.OPEN_SEARCH, onOpen);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(PORTFOLIO_EVENTS.OPEN_SEARCH, onOpen);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  const indexItems = useMemo(() => {
    const items = [];
    projects.forEach((p) => {
      items.push({
        type: 'Project',
        title: p.title,
        subtitle: `${p.tags.join(' · ')} — ${p.desc}`,
        action: () => document.getElementById('projects1')?.scrollIntoView({ behavior: 'smooth' }),
      });
    });
    skillCategories.forEach((cat) => {
      cat.skills.forEach((s) => {
        items.push({
          type: 'Skill',
          title: s.name,
          subtitle: `${cat.title} — ${s.description}`,
          action: () => document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' }),
        });
      });
    });
    services.forEach((sv) => {
      items.push({
        type: 'Service',
        title: sv.title,
        subtitle: sv.desc,
        action: () => document.getElementById('services1')?.scrollIntoView({ behavior: 'smooth' }),
      });
    });
    careerTimeline.forEach((m) => {
      items.push({
        type: m.type,
        title: m.title,
        subtitle: `${m.organization} (${m.period})`,
        action: () => document.getElementById('timeline1')?.scrollIntoView({ behavior: 'smooth' }),
      });
    });
    items.push(
      {
        type: 'Station',
        title: 'Code Laboratory (Live Playground)',
        subtitle: 'Interactive HTML/CSS/JS sandboxed editor',
        action: () => openExperienceStation('playground'),
      },
      {
        type: 'Station',
        title: 'Architecture & Database Explorer',
        subtitle: 'Verified system architecture & Django ER diagram',
        action: () => openExperienceStation('architecture'),
      },
      {
        type: 'Station',
        title: 'API Testing Station',
        subtitle: 'Live /api/health, GitHub API & mock REST demos',
        action: () => openExperienceStation('api'),
      },
      {
        type: 'Resume',
        title: `Resume (${resumeFacts.degree}, CGPA ${resumeFacts.cgpa})`,
        subtitle: `${resumeFacts.institution} — View PDF or run Job Match Analyzer`,
        action: () => document.getElementById('resume1')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        type: 'Contact',
        title: `Contact (${portfolioKnowledge.contact.email})`,
        subtitle: `Phone: ${portfolioKnowledge.contact.phone} · Inquiry, Estimator & Meeting`,
        action: () => document.getElementById('contact1')?.scrollIntoView({ behavior: 'smooth' }),
      }
    );
    return items;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return indexItems.slice(0, 8);
    return indexItems
      .filter((item) => `${item.type} ${item.title} ${item.subtitle}`.toLowerCase().includes(q))
      .slice(0, 12);
  }, [query, indexItems]);

  if (!isOpen) return null;

  const selectItem = (item) => {
    setIsOpen(false);
    item.action();
  };

  return (
    <div
      className="terminal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global Portfolio Search"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
    >
      <div className="global-search glass-panel-3d">
        <div className="global-search__bar">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && results.length) {
                e.preventDefault();
                setActiveIndex((i) => (i + 1) % results.length);
              } else if (e.key === 'ArrowUp' && results.length) {
                e.preventDefault();
                setActiveIndex((i) => (i - 1 + results.length) % results.length);
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault();
                selectItem(results[activeIndex]);
              }
            }}
            placeholder="Search projects, skills, services, labs, resume, or contact..."
            aria-label="Search portfolio"
          />
          <kbd>ESC</kbd>
        </div>

        <ul className="global-search__list" role="listbox">
          {results.map((item, idx) => (
            <li key={`${item.type}-${item.title}-${idx}`}>
              <button
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={`global-search__item${idx === activeIndex ? ' is-active' : ''}`}
                onClick={() => selectItem(item)}
              >
                <span className="global-search__badge">{item.type}</span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.subtitle}</p>
                </div>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="global-search__empty">
              <p>No direct match for &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                className="btn btn--ghost liquid-btn"
                onClick={() => {
                  const q = query;
                  setIsOpen(false);
                  openZeeAI(q);
                }}
              >
                <i className="fa-solid fa-robot" aria-hidden="true" /> Ask Zee AI instead
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
