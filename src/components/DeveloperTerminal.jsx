import { useEffect, useRef, useState } from 'react';
import { portfolioKnowledge, projects, resumeFacts, services } from '../data/portfolioKnowledge';
import {
  applyPortfolioTheme,
  getSavedTheme,
  openZeeAI,
  PORTFOLIO_EVENTS,
  startPortfolioTour,
} from '../utils/portfolioEvents';

const COMMANDS = [
  'help',
  'about',
  'skills',
  'projects',
  'resume',
  'experience',
  'services',
  'github',
  'contact',
  'theme',
  'tour',
  'zee',
  'clear',
];

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function DeveloperTerminal() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [lines, setLines] = useState([
    { type: 'system', text: 'SA.DEV TERMINAL v2.0 — Simulated portfolio shell (no system commands executed).' },
    { type: 'system', text: 'Type "help" to list available commands.' },
  ]);
  const inputRef = useRef(null);
  const logRef = useRef(null);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    const onKey = (e) => {
      if (e.key === '`' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener(PORTFOLIO_EVENTS.OPEN_TERMINAL, onOpen);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(PORTFOLIO_EVENTS.OPEN_TERMINAL, onOpen);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [lines]);

  const append = (newLines) => setLines((prev) => [...prev, ...newLines]);

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();
    setHistory((prev) => [cmd, ...prev.slice(0, 29)]);
    setHistIdx(-1);

    if (lower === 'clear') {
      setLines([]);
      return;
    }
    if (lower === 'exit' || lower === 'quit') {
      setIsOpen(false);
      return;
    }

    const out = [{ type: 'cmd', text: `$ ${cmd}` }];

    switch (lower) {
      case 'help':
        out.push({
          type: 'out',
          text: `Available commands:\n  ${COMMANDS.join('  ·  ')}\nTip: Click any suggestion chip below or press Esc to close.`,
        });
        break;
      case 'about':
        out.push({
          type: 'out',
          text: `${portfolioKnowledge.personal.name} — ${portfolioKnowledge.personal.role}\nLocation: ${portfolioKnowledge.personal.location}\nStatus: ${portfolioKnowledge.personal.availability}\n${portfolioKnowledge.personal.introduction}`,
        });
        scrollToSection('about1');
        break;
      case 'skills':
        out.push({
          type: 'out',
          text: [
            `Languages: ${portfolioKnowledge.skills.languages.join(', ')}`,
            `Frontend:  ${portfolioKnowledge.skills.frontend.join(', ')}`,
            `Backend:   ${portfolioKnowledge.skills.backend.join(', ')}`,
            `Databases: ${portfolioKnowledge.skills.databases.join(', ')}`,
            `Tools:     ${portfolioKnowledge.skills.tools.join(', ')}`,
          ].join('\n'),
        });
        scrollToSection('skills');
        break;
      case 'projects':
        out.push({
          type: 'out',
          text: projects.map((p, i) => `0${i + 1}. ${p.title} [${p.tags.join(', ')}]`).join('\n'),
        });
        scrollToSection('projects1');
        break;
      case 'resume':
        out.push({
          type: 'out',
          text: `Degree: ${resumeFacts.degree} (${resumeFacts.period}) · CGPA: ${resumeFacts.cgpa}\nInstitution: ${resumeFacts.institution}\nRecognition: ${resumeFacts.recognition}\nPDF: ${portfolioKnowledge.contact.resume}`,
        });
        scrollToSection('resume1');
        break;
      case 'experience':
        out.push({
          type: 'out',
          text: [
            `Team Project: ${resumeFacts.resumeProjects[0].name} (${resumeFacts.resumeProjects[0].duration}, ${resumeFacts.resumeProjects[0].role})`,
            'Training:',
            ...resumeFacts.training.map((t) => `  - ${t.title} @ ${t.organization} (${t.date})`),
          ].join('\n'),
        });
        scrollToSection('timeline1');
        break;
      case 'services':
        out.push({
          type: 'out',
          text: services.map((s) => `• ${s.title}: ${s.desc}`).join('\n'),
        });
        scrollToSection('services1');
        break;
      case 'github':
        out.push({
          type: 'out',
          text: `GitHub: ${portfolioKnowledge.contact.github}\nBio: ${portfolioKnowledge.publicProfiles.githubBio}`,
        });
        break;
      case 'contact':
        out.push({
          type: 'out',
          text: `Email: ${portfolioKnowledge.contact.email}\nPhone/WhatsApp: ${portfolioKnowledge.contact.phone}\nLinkedIn: ${portfolioKnowledge.contact.linkedIn}`,
        });
        scrollToSection('contact1');
        break;
      case 'theme': {
        const next = getSavedTheme() === 'dark' ? 'light' : 'dark';
        applyPortfolioTheme(next);
        out.push({ type: 'out', text: `Switched portfolio theme to "${next}".` });
        break;
      }
      case 'tour':
        setIsOpen(false);
        startPortfolioTour('developer');
        return;
      case 'zee':
        setIsOpen(false);
        openZeeAI();
        return;
      default:
        out.push({
          type: 'err',
          text: `Command not found: "${cmd}". Type "help" to see supported portfolio commands.`,
        });
    }

    append(out);
  };

  if (!isOpen) return null;

  return (
    <div
      className="terminal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Developer Terminal"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
    >
      <div className="dev-terminal glass-panel-3d">
        <header className="dev-terminal__header">
          <div className="dev-terminal__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="dev-terminal__title">sajeesh@portfolio:~/workspace</span>
          <button
            type="button"
            className="dev-terminal__close"
            aria-label="Close Developer Terminal"
            onClick={() => setIsOpen(false)}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </header>

        <div className="dev-terminal__log" ref={logRef} role="log" aria-live="polite">
          {lines.map((line, idx) => (
            <pre key={idx} className={`dev-terminal__line dev-terminal__line--${line.type}`}>
              {line.text}
            </pre>
          ))}
        </div>

        <div className="dev-terminal__suggestions" aria-label="Quick commands">
          {COMMANDS.map((c) => (
            <button key={c} type="button" onClick={() => runCommand(c)}>
              {c}
            </button>
          ))}
        </div>

        <form
          className="dev-terminal__input-row"
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
            setInput('');
          }}
        >
          <span className="dev-terminal__prompt" aria-hidden="true">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && history.length) {
                e.preventDefault();
                const next = Math.min(histIdx + 1, history.length - 1);
                setHistIdx(next);
                setInput(history[next]);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                const next = histIdx - 1;
                if (next < 0) {
                  setHistIdx(-1);
                  setInput('');
                } else {
                  setHistIdx(next);
                  setInput(history[next]);
                }
              }
            }}
            placeholder="Type a command (e.g. help, projects, skills, theme)..."
            aria-label="Terminal command input"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="dev-terminal__run">Run</button>
        </form>
      </div>
    </div>
  );
}
