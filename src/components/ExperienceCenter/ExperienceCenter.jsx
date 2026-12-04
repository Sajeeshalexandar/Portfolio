import { lazy, Suspense, useEffect, useState } from 'react';
import { openA11ySimulator, openGlobalSearch, openZeeAI, PORTFOLIO_EVENTS } from '../../utils/portfolioEvents';

const LivePlayground = lazy(() => import('./LivePlayground'));
const InteractiveDemos = lazy(() => import('./InteractiveDemos'));
const ArchitectureVisualizer = lazy(() => import('./ArchitectureVisualizer'));
const DatabaseExplorer = lazy(() => import('./DatabaseExplorer'));
const ApiExplorer = lazy(() => import('./ApiExplorer'));
const TechComparison = lazy(() => import('./TechComparison'));
const AchievementAndDashboard = lazy(() => import('./AchievementAndDashboard'));
const ProposalGenerator = lazy(() => import('./ProposalGenerator'));
const CollaborationStation = lazy(() => import('./CollaborationStation'));

const STATIONS = [
  { id: 'playground', label: 'Code Lab', icon: 'fa-solid fa-code' },
  { id: 'demos', label: 'Project Lab', icon: 'fa-solid fa-flask' },
  { id: 'architecture', label: 'Architecture Room', icon: 'fa-solid fa-diagram-project' },
  { id: 'database', label: 'Database Explorer', icon: 'fa-solid fa-database' },
  { id: 'api', label: 'API Station', icon: 'fa-solid fa-plug' },
  { id: 'tech', label: 'Tech Planetarium', icon: 'fa-solid fa-atom' },
  { id: 'gallery', label: 'Career Gallery', icon: 'fa-solid fa-award' },
  { id: 'zee', label: 'Zee AI Station', icon: 'fa-solid fa-robot' },
  { id: 'collab', label: 'Collaboration & Card', icon: 'fa-solid fa-address-card' },
];

export default function ExperienceCenter() {
  const [activeStation, setActiveStation] = useState('playground');

  useEffect(() => {
    const onOpenStation = (e) => {
      if (e.detail?.stationId) setActiveStation(e.detail.stationId);
    };
    window.addEventListener(PORTFOLIO_EVENTS.OPEN_STATION, onOpenStation);
    return () => window.removeEventListener(PORTFOLIO_EVENTS.OPEN_STATION, onOpenStation);
  }, []);

  return (
    <section className="dev-hub" id="experience-center" aria-labelledby="dev-hub-heading">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_06B // DEVELOPER EXPERIENCE CENTER</span>
        </div>
        <h2 className="heading" id="dev-hub-heading">Interactive <span>Experience Center</span></h2>
        <p className="section-subtitle">
          A connected workspace of 9 developer stations — lazy-loaded on demand to keep initial page performance fast.
        </p>
        <div className="dev-hub__quick-actions">
          <button type="button" className="timeline-filter-btn" onClick={openGlobalSearch}>
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" /> Search (Ctrl + K)
          </button>
          <button type="button" className="timeline-filter-btn" onClick={openA11ySimulator}>
            <i className="fa-solid fa-universal-access" aria-hidden="true" /> Accessibility &amp; 2D Mode
          </button>
          <button type="button" className="timeline-filter-btn" onClick={() => openZeeAI()}>
            <i className="fa-solid fa-robot" aria-hidden="true" /> Launch Zee AI
          </button>
        </div>
      </div>

      <div className="dev-hub__shell glass-panel-3d">
        <div className="dev-hub__nav" role="tablist" aria-label="Developer Experience Center stations">
          {STATIONS.map((st) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={activeStation === st.id}
              className={`dev-hub__tab${activeStation === st.id ? ' is-active' : ''}`}
              onClick={() => setActiveStation(st.id)}
            >
              <i className={st.icon} aria-hidden="true" />
              <span>{st.label}</span>
            </button>
          ))}
        </div>

        <div className="dev-hub__panel" role="tabpanel">
          <Suspense fallback={<div className="github-panel__loading">Loading station…</div>}>
            {activeStation === 'playground' && <LivePlayground />}
            {activeStation === 'demos' && <InteractiveDemos />}
            {activeStation === 'architecture' && <ArchitectureVisualizer />}
            {activeStation === 'database' && <DatabaseExplorer />}
            {activeStation === 'api' && <ApiExplorer />}
            {activeStation === 'tech' && <TechComparison />}
            {activeStation === 'gallery' && <AchievementAndDashboard />}
            {activeStation === 'zee' && <ProposalGenerator />}
            {activeStation === 'collab' && <CollaborationStation />}
          </Suspense>
        </div>
      </div>
    </section>
  );
}
