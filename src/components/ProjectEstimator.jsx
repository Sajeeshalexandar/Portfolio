import { useMemo, useState } from 'react';

const PROJECT_TYPES = [
  { id: 'landing', label: 'Portfolio / Landing Site', weight: 1 },
  { id: 'business', label: 'Business / Institutional Website', weight: 2 },
  { id: 'webapp', label: 'Full Stack Web Application (React + Django)', weight: 4 },
  { id: 'saas', label: 'Role-Based Management / SaaS Platform', weight: 5 },
];

const ADDONS = [
  { id: 'auth', label: 'User Authentication & Roles', weight: 2 },
  { id: 'db', label: 'Database Schema & CRUD', weight: 2 },
  { id: 'admin', label: 'Admin Dashboard', weight: 2 },
  { id: 'api', label: 'Third-Party API / IoT Integration', weight: 2 },
  { id: 'responsive', label: 'Custom Responsive UI & Animations', weight: 1 },
];

export default function ProjectEstimator({ onUseEstimate }) {
  const [projectType, setProjectType] = useState('webapp');
  const [pages, setPages] = useState('5');
  const [selectedAddons, setSelectedAddons] = useState(['auth', 'db']);

  const toggleAddon = (id) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const summary = useMemo(() => {
    const typeObj = PROJECT_TYPES.find((t) => t.id === projectType) || PROJECT_TYPES[0];
    const pageCount = Math.max(1, Number(pages) || 1);
    const addonWeight = selectedAddons.reduce((sum, id) => {
      const a = ADDONS.find((x) => x.id === id);
      return sum + (a ? a.weight : 0);
    }, 0);
    const score = typeObj.weight + (pageCount > 8 ? 2 : pageCount > 4 ? 1 : 0) + addonWeight;

    let complexity = 'Standard Scope';
    let stackSuggestion = 'HTML5, CSS3, JavaScript / React';
    if (score >= 9) {
      complexity = 'Comprehensive Full-Stack Scope';
      stackSuggestion = 'React Frontend + Django / Django REST Framework + SQLite/SQL';
    } else if (score >= 5) {
      complexity = 'Moderate Full-Stack Scope';
      stackSuggestion = 'React + REST APIs / Django';
    }

    const addonLabels = selectedAddons.map((id) => ADDONS.find((a) => a.id === id)?.label).filter(Boolean);

    return {
      complexity,
      stackSuggestion,
      text: `Estimated Scope: ${complexity}\nProject Type: ${typeObj.label}\nEstimated Pages/Views: ${pageCount}\nSelected Features: ${addonLabels.length ? addonLabels.join(', ') : 'Core pages only'}\nSuggested Stack: ${stackSuggestion}`,
    };
  }, [projectType, pages, selectedAddons]);

  return (
    <div className="project-estimator">
      <div className="project-estimator__notice">
        <i className="fa-solid fa-circle-info" aria-hidden="true" />
        <span>
          Pricing is not fixed upfront — this tool estimates technical scope and complexity so you can request an accurate quotation.
        </span>
      </div>

      <div className="project-estimator__grid">
        <div>
          <label className="project-estimator__label" htmlFor="est-type">Website / App Type</label>
          <select
            id="est-type"
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
          >
            {PROJECT_TYPES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="project-estimator__label" htmlFor="est-pages">Approximate Pages / Views</label>
          <input
            id="est-pages"
            type="number"
            min={1}
            max={50}
            value={pages}
            onChange={(e) => setPages(e.target.value)}
          />
        </div>
      </div>

      <div className="project-estimator__addons">
        <span className="project-estimator__label">Required Capabilities</span>
        <div className="project-estimator__chips">
          {ADDONS.map((addon) => {
            const active = selectedAddons.includes(addon.id);
            return (
              <button
                key={addon.id}
                type="button"
                className={`timeline-filter-btn${active ? ' is-active' : ''}`}
                onClick={() => toggleAddon(addon.id)}
              >
                <i className={`fa-solid ${active ? 'fa-check' : 'fa-plus'}`} aria-hidden="true" /> {addon.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="project-estimator__result">
        <div>
          <span className="resume__eyebrow">ESTIMATED COMPLEXITY</span>
          <h4>{summary.complexity}</h4>
          <p><strong>Suggested Stack:</strong> {summary.stackSuggestion}</p>
        </div>
        <button
          type="button"
          className="btn liquid-btn"
          onClick={() => onUseEstimate(summary.text)}
        >
          Request Quotation with This Scope
        </button>
      </div>
    </div>
  );
}
