import { useEffect, useState } from 'react';
import { tourModes } from '../data/portfolioKnowledge';
import { openZeeAI, PORTFOLIO_EVENTS } from '../utils/portfolioEvents';

export default function PortfolioTour() {
  const [activeModeId, setActiveModeId] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);

  const activeMode = tourModes.find((m) => m.id === activeModeId) || null;
  const currentStop = activeMode?.stops[stepIndex] || null;

  useEffect(() => {
    const onStart = (e) => {
      const modeId = e.detail?.modeId || 'recruiter';
      const mode = tourModes.find((m) => m.id === modeId) || tourModes[0];
      setActiveModeId(mode.id);
      setStepIndex(0);
      const firstId = mode.stops[0]?.sectionId;
      if (firstId) {
        document.getElementById(firstId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener(PORTFOLIO_EVENTS.START_TOUR, onStart);
    return () => window.removeEventListener(PORTFOLIO_EVENTS.START_TOUR, onStart);
  }, []);

  if (!activeMode || !currentStop) return null;

  const goToStep = (nextIdx) => {
    const clamped = Math.max(0, Math.min(nextIdx, activeMode.stops.length - 1));
    setStepIndex(clamped);
    const id = activeMode.stops[clamped]?.sectionId;
    if (id) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className="portfolio-tour glass-panel-3d" role="region" aria-label="Personalized Portfolio Tour">
      <div className="portfolio-tour__modes">
        {tourModes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className={`portfolio-tour__mode-btn${mode.id === activeModeId ? ' is-active' : ''}`}
            onClick={() => {
              setActiveModeId(mode.id);
              setStepIndex(0);
              const id = mode.stops[0]?.sectionId;
              if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <i className={mode.icon} aria-hidden="true" />
            <span>{mode.label}</span>
          </button>
        ))}
        <button
          type="button"
          className="portfolio-tour__exit"
          aria-label="Exit guided tour"
          onClick={() => setActiveModeId(null)}
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" /> Exit Tour
        </button>
      </div>

      <div className="portfolio-tour__body">
        <div className="portfolio-tour__info">
          <span className="portfolio-tour__step">
            STOP {stepIndex + 1} OF {activeMode.stops.length} // {currentStop.title.toUpperCase()}
          </span>
          <p>{currentStop.note}</p>
        </div>

        <div className="portfolio-tour__controls">
          <button
            type="button"
            className="portfolio-tour__nav-btn"
            onClick={() => goToStep(stepIndex - 1)}
            disabled={stepIndex === 0}
          >
            <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Prev
          </button>
          <button
            type="button"
            className="portfolio-tour__nav-btn"
            onClick={() => goToStep(stepIndex + 1)}
            disabled={stepIndex === activeMode.stops.length - 1}
          >
            Next <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="portfolio-tour__zee-btn"
            onClick={() => openZeeAI(`I am in ${activeMode.label} looking at "${currentStop.title}". Explain what matters most here.`)}
          >
            <i className="fa-solid fa-robot" aria-hidden="true" /> Ask Zee
          </button>
        </div>
      </div>
    </aside>
  );
}
