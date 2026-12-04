import { useState } from 'react';
import { openZeeAI } from '../../utils/portfolioEvents';

function buildProposal(idea, type) {
  const cleanIdea = idea.trim() || 'Custom web application tailored to business workflows.';
  const isBackendHeavy = /auth|login|dashboard|database|saas|hospital|portal|api|booking|admin/i.test(cleanIdea) || type === 'Full Stack SaaS';
  const stack = isBackendHeavy
    ? ['React', 'Python', 'Django', 'Django REST Framework', 'SQLite / PostgreSQL', 'HTML5 / CSS3']
    : ['React', 'JavaScript', 'HTML5', 'CSS3', 'Responsive Design'];

  const features = [
    'Responsive mobile-first user interface',
    ...(isBackendHeavy ? ['Role-based authentication & CRUD workflows', 'RESTful API & relational database schema', 'Admin management dashboard'] : ['Interactive UI components & smooth navigation']),
    'Contact / notification workflow & deployment setup',
  ];

  const phases = [
    'Phase 1: Requirements alignment & UI wireframing',
    isBackendHeavy ? 'Phase 2: Database modeling, Django API & authentication' : 'Phase 2: Component architecture & responsive layout',
    'Phase 3: Frontend-backend integration & interactive testing',
    'Phase 4: Deployment, QA checks & handover',
  ];

  return {
    overview: cleanIdea,
    stack,
    features,
    phases,
    complexity: isBackendHeavy ? 'Moderate to Comprehensive Full-Stack Scope' : 'Standard Frontend / Web Scope',
    questions: [
      'Who are the primary user roles and what permissions does each role need?',
      'Do you have existing branding/Figma designs or need UI/UX design from scratch?',
      'Are there third-party integrations (email, payments, WhatsApp, or external APIs) required?',
    ],
    markdown: [
      '# Preliminary Project Proposal (Draft)',
      '> Note: This is a preliminary technical suggestion, not a guaranteed quote or delivery commitment.',
      '',
      '## Project Overview',
      cleanIdea,
      '',
      `## Estimated Complexity\n${isBackendHeavy ? 'Moderate to Comprehensive Full-Stack Scope' : 'Standard Frontend / Web Scope'}`,
      '',
      '## Recommended Stack',
      ...stack.map((s) => `- ${s}`),
      '',
      '## Suggested Features',
      ...features.map((f) => `- ${f}`),
      '',
      '## Development Phases',
      ...phases.map((p) => `- ${p}`),
    ].join('\n'),
  };
}

export default function ProposalGenerator() {
  const [idea, setIdea] = useState('');
  const [projectType, setProjectType] = useState('Full Stack SaaS');
  const [proposal, setProposal] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = (e) => {
    e.preventDefault();
    setProposal(buildProposal(idea, projectType));
  };

  const downloadMd = () => {
    if (!proposal) return;
    const blob = new Blob([proposal.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'preliminary-project-proposal.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dev-proposal">
      <div className="project-estimator__notice">
        <i className="fa-solid fa-robot" aria-hidden="true" />
        <span>
          <strong>Zee AI Proposal Generator:</strong> Generates a preliminary technical outline based on Sajeesh&apos;s verified stack. Estimates are preliminary suggestions, not official quotes or delivery commitments.
        </span>
      </div>

      <form className="dev-proposal__form" onSubmit={handleGenerate}>
        <div className="dev-hub__split">
          <div>
            <label className="project-estimator__label" htmlFor="prop-type">Project Category</label>
            <select id="prop-type" value={projectType} onChange={(e) => setProjectType(e.target.value)}>
              <option>Full Stack SaaS</option>
              <option>Business / Institutional Website</option>
              <option>React Frontend Application</option>
              <option>Django REST API Backend</option>
            </select>
          </div>
          <div>
            <label className="project-estimator__label" htmlFor="prop-idea">Describe Your Project Idea</label>
            <textarea
              id="prop-idea"
              rows={3}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g. A clinic appointment portal where patients book slots and doctors manage consultations..."
              required
            />
          </div>
        </div>
        <div className="dev-lab__actions" style={{ marginTop: '1.2rem' }}>
          <button type="submit" className="btn liquid-btn">Generate Preliminary Proposal</button>
          <button
            type="button"
            className="btn btn--ghost liquid-btn"
            onClick={() => openZeeAI(idea.trim() ? `Help me plan this project idea with Sajeesh's stack: ${idea}` : 'Help me plan a web project with Sajeesh.')}
          >
            <i className="fa-solid fa-comments" aria-hidden="true" /> Discuss with Zee AI
          </button>
        </div>
      </form>

      {proposal && (
        <div className="dev-proposal__output">
          <div className="dev-proposal__grid">
            <div>
              <h5>Recommended Stack</h5>
              <div className="project-tags">{proposal.stack.map((s) => <span key={s}>{s}</span>)}</div>
              <h5 style={{ marginTop: '1.4rem' }}>Complexity Estimate</h5>
              <p>{proposal.complexity}</p>
            </div>
            <div>
              <h5>Suggested Features</h5>
              <ul>{proposal.features.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
            <div>
              <h5>Development Phases</h5>
              <ul>{proposal.phases.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          </div>

          <div className="dev-lab__actions" style={{ marginTop: '1.6rem' }}>
            <button
              type="button"
              className="btn btn--ghost liquid-btn"
              onClick={() => {
                navigator.clipboard?.writeText(proposal.markdown);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? 'Copied!' : 'Copy Proposal'}
            </button>
            <button type="button" className="btn btn--ghost liquid-btn" onClick={downloadMd}>
              Download .md
            </button>
            <a href="#contact1" className="btn liquid-btn">Send Inquiry</a>
          </div>
        </div>
      )}
    </div>
  );
}
