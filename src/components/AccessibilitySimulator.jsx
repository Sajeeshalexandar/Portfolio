import { useEffect, useState } from 'react';
import { PORTFOLIO_EVENTS } from '../utils/portfolioEvents';

const DEFAULT_PREFS = {
  reducedMotion: false,
  simple2D: false,
  highContrast: false,
  keyboardFocus: false,
  lowBandwidth: false,
};

function loadPrefs() {
  try {
    const raw = localStorage.getItem('portfolio_a11y_prefs');
    if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_PREFS;
}

export default function AccessibilitySimulator() {
  const [isOpen, setIsOpen] = useState(false);
  const [prefs, setPrefs] = useState(loadPrefs);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('a11y-reduced-motion', prefs.reducedMotion);
    html.classList.toggle('a11y-high-contrast', prefs.highContrast);
    html.classList.toggle('a11y-keyboard-focus', prefs.keyboardFocus);

    try {
      localStorage.setItem('portfolio_a11y_prefs', JSON.stringify(prefs));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.A11Y_CHANGE, { detail: prefs }));
  }, [prefs]);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    const onKey = (e) => {
      if (e.key === 'Escape' && isOpen) setIsOpen(false);
    };
    window.addEventListener(PORTFOLIO_EVENTS.OPEN_A11Y, onOpen);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(PORTFOLIO_EVENTS.OPEN_A11Y, onOpen);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div
      className="terminal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Accessibility and Experience Settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
    >
      <div className="a11y-modal glass-panel-3d">
        <header className="case-study-modal__header">
          <div>
            <span className="case-study-modal__eyebrow">ACCESSIBILITY &amp; PERFORMANCE SIMULATOR</span>
            <h3>Experience Controls</h3>
          </div>
          <button type="button" className="case-study-modal__close" aria-label="Close accessibility settings" onClick={() => setIsOpen(false)}>
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </header>

        <div className="a11y-list">
          {[
            { key: 'reducedMotion', label: 'Reduced Motion', desc: 'Disables non-essential animations and smooth scroll.' },
            { key: 'simple2D', label: 'Simplified 2D Mode', desc: 'Hides the background 3D WebGL canvas for maximum battery/CPU savings.' },
            { key: 'highContrast', label: 'High Contrast Mode', desc: 'Boosts text contrast and border visibility.' },
            { key: 'keyboardFocus', label: 'Enhanced Keyboard Focus', desc: 'Draws high-visibility focus outlines on all interactive controls.' },
            { key: 'lowBandwidth', label: 'Low-Bandwidth Mode', desc: 'Pauses optional 3D background and external live fetches.' },
          ].map(({ key, label, desc }) => (
            <label key={key} className="a11y-row">
              <div>
                <strong>{label}</strong>
                <p>{desc}</p>
              </div>
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={() => toggle(key)}
              />
            </label>
          ))}
        </div>

        <div className="a11y-footer">
          <button type="button" className="btn btn--ghost liquid-btn" onClick={() => setPrefs(DEFAULT_PREFS)}>
            Reset Defaults
          </button>
          <button type="button" className="btn liquid-btn" onClick={() => setIsOpen(false)}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
