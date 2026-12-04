import { useState } from 'react';

const COMPARISONS = [
  {
    id: 'react-vs-vanilla',
    title: 'React vs Traditional HTML/CSS/JS',
    left: {
      name: 'React',
      strengths: ['Reusable component architecture', 'Declarative state updates', 'Ideal for SPAs & interactive UIs'],
      limitations: ['Requires build tooling & JS bundle', 'Initial setup overhead for tiny static pages'],
      usedIn: 'PetHub – Pet Shop Website, This Portfolio Platform',
    },
    right: {
      name: 'HTML5 / CSS3 / Vanilla JS',
      strengths: ['Zero build step & minimal footprint', 'Fast initial load for simple pages', 'Direct DOM control'],
      limitations: ['Manual DOM syncing in complex stateful UIs', 'Harder to scale large multi-view apps'],
      usedIn: 'Scope India Clone, Quiz App, Card Flip Game, Todo Manager',
    },
  },
  {
    id: 'django-vs-micro',
    title: 'Django + DRF vs Lightweight APIs',
    left: {
      name: 'Django & Django REST Framework',
      strengths: ['Built-in ORM, Auth, and Admin Panel', 'Structured MVT architecture', 'Rapid CRUD & role-based SaaS delivery'],
      limitations: ['Heavier footprint for single-endpoint microservices', 'Opinionated project structure'],
      usedIn: 'Hospital Management SaaS, IoT LPG Leak Detection Framework',
    },
    right: {
      name: 'Serverless Functions (Node / Vercel)',
      strengths: ['Zero server maintenance', 'Ideal for focused endpoints like /api/contact', 'Fast cold-start for small tasks'],
      limitations: ['Stateless execution', 'Not suited for long-running background workers'],
      usedIn: 'Portfolio Contact & Knowledge APIs',
    },
  },
  {
    id: 'sqlite-vs-postgres',
    title: 'SQLite vs PostgreSQL / MySQL',
    left: {
      name: 'SQLite',
      strengths: ['Zero-configuration single-file database', 'Fast local development & prototyping', 'Great for embedded/IoT prototypes'],
      limitations: ['Single-writer concurrency limits', 'Not ideal for multi-instance cloud scaling'],
      usedIn: 'IoT LPG Leak Detection Framework',
    },
    right: {
      name: 'PostgreSQL / MySQL',
      strengths: ['High write concurrency & user roles', 'Production-ready for multi-tenant SaaS', 'Rich indexing & replication'],
      limitations: ['Requires managed database hosting & config'],
      usedIn: 'Recommended for production SaaS scaling',
    },
  },
];

export default function TechComparison() {
  const [activeId, setActiveId] = useState(COMPARISONS[0].id);
  const item = COMPARISONS.find((c) => c.id === activeId) || COMPARISONS[0];

  return (
    <div className="dev-compare">
      <div className="dev-lab__tabs" style={{ marginBottom: '1.6rem' }}>
        {COMPARISONS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`timeline-filter-btn${activeId === c.id ? ' is-active' : ''}`}
            onClick={() => setActiveId(c.id)}
          >
            {c.title}
          </button>
        ))}
      </div>

      <div className="dev-hub__split">
        {[item.left, item.right].map((side) => (
          <article key={side.name} className="dev-compare__card">
            <h4>{side.name}</h4>
            <h5>Strengths</h5>
            <ul>{side.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
            <h5>Trade-offs</h5>
            <ul>{side.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
            <p className="dev-compare__used"><strong>Portfolio usage:</strong> {side.usedIn}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
