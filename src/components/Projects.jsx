import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { TiltCard, MagneticWrap } from './ui/Interactive3D';
import { projects } from '../data/portfolioKnowledge';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities';
import { openZeeAI } from '../utils/portfolioEvents';

const ProjectUniverse = lazy(() => import('./three/ProjectUniverse'));
const GitHubRepos = lazy(() => import('./GitHubRepos'));

const categories = ['All', 'Full Stack', 'React', 'Frontend', 'Interactive Games', 'Utilities'];

function CaseStudyModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="case-study-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article className="case-study-modal glass-panel-3d">
        <header className="case-study-modal__header">
          <div>
            <span className="case-study-modal__eyebrow">
              {project.category?.toUpperCase()} // {project.status || 'VERIFIED PROJECT'}
            </span>
            <h3 id="case-study-title">{project.title}</h3>
          </div>
          <button type="button" className="case-study-modal__close" aria-label="Close case study" onClick={onClose}>
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </header>

        <div className="case-study-modal__media">
          <img src={project.img} alt={project.imgAlt} />
        </div>

        <div className="case-study-modal__body">
          <div className="case-study-modal__section">
            <h4>Overview &amp; Role</h4>
            <p>{project.desc}</p>
            {project.role && (
              <p className="case-study-modal__role">
                <strong>My Role:</strong> {project.role}
              </p>
            )}
          </div>

          <div className="case-study-modal__grid">
            <div className="case-study-modal__section">
              <h4>Verified Features</h4>
              <ul>
                {project.features.map((f) => (
                  <li key={f}>
                    <i className="fa-solid fa-check" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="case-study-modal__section">
              <h4>Technologies Used</h4>
              <div className="project-tags">
                {project.tags.map((t) => <span key={t}>{t}</span>)}
              </div>
              <h4 style={{ marginTop: '1.6rem' }}>Architecture &amp; Database Notes</h4>
              <p className="case-study-modal__note">
                {project.architecture || 'Detailed internal architecture and database diagrams are not separately published on this portfolio. Inspect the public repository for full source code.'}
              </p>
            </div>
          </div>

          <div className="case-study-modal__actions">
            {project.links.map(({ href, icon, label }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn liquid-btn"
              >
                <i className={icon} aria-hidden="true" /> {label}
              </a>
            ))}
            <button
              type="button"
              className="btn btn--ghost liquid-btn"
              onClick={() => {
                onClose();
                openZeeAI(`Explain the ${project.title} project and its technologies.`);
              }}
            >
              <i className="fa-solid fa-robot" aria-hidden="true" /> Ask Zee AI
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

function ProjectCard({ project, index, onOpenCaseStudy }) {
  return (
    <TiltCard className="project-card glass-panel-3d" maxTilt={project.featured ? 4 : 8}>
      <div className="project-img-wrap">
        <img src={project.img} alt={project.imgAlt} loading="lazy" decoding="async" />
        <span className="project-index">ARC_0{index + 1}</span>
        <div className="project-overlay">
          <div className="project-links">
            <MagneticWrap strength={0.22}>
              <button
                type="button"
                className="overlay-btn liquid-btn"
                onClick={() => onOpenCaseStudy(project)}
              >
                <i className="fa-solid fa-layer-group" aria-hidden="true" /> Case Study
              </button>
            </MagneticWrap>
            {project.links.map(({ href, icon, label }) => (
              <MagneticWrap key={href} strength={0.22}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="overlay-btn liquid-btn"
                  aria-label={label}
                >
                  <i className={icon} /> {label}
                </a>
              </MagneticWrap>
            ))}
          </div>
        </div>
      </div>
      <div className="project-body-3d">
        <div className="project-tags">
          {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
        <h3>{project.title}</h3>
        <p>{project.desc}</p>
        <div className="project-card__footer">
          <button
            type="button"
            className="project-card__case-btn"
            onClick={() => onOpenCaseStudy(project)}
          >
            Inspect Case Study <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </button>
        </div>
      </div>
    </TiltCard>
  );
}

export default function Projects() {
  const contentRefs = useRef([]);
  const [viewMode, setViewMode] = useState('grid');
  const [activeCategory, setActiveCategory] = useState('All');
  const [finderQuery, setFinderQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const { hasWebGL, prefersReducedMotion } = useDeviceCapabilities();

  const filteredProjects = useMemo(() => {
    const q = finderQuery.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter((w) => w.length > 1);
    return projects.filter((p) => {
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      if (!matchesCat) return false;
      if (!tokens.length) return true;
      const haystack = `${p.title} ${p.desc} ${p.tags.join(' ')} ${p.features.join(' ')} ${p.category || ''}`.toLowerCase();
      return tokens.some((tok) => haystack.includes(tok));
    });
  }, [activeCategory, finderQuery]);

  useEffect(() => {
    if (viewMode !== 'grid') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    contentRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [viewMode, filteredProjects]);

  return (
    <section className="projects" id="projects1">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_06 // ARCHIVE &amp; 3D UNIVERSE</span>
        </div>
        <h2 className="heading">Projects</h2>
        <p className="section-subtitle">
          Explore verified projects in the archive grid, orbit the 3D Project Universe, or browse live GitHub repositories.
        </p>
      </div>

      {/* Smart Project Finder & View Switcher */}
      <div className="project-controls glass-panel-3d">
        <div className="project-finder">
          <div className="project-finder__input-wrap">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              type="search"
              value={finderQuery}
              onChange={(e) => setFinderQuery(e.target.value)}
              placeholder='Smart Project Finder: e.g. "Django", "React", "hospital", "quiz"...'
              aria-label="Search or describe the project you are looking for"
            />
          </div>
          {finderQuery.trim() && (
            <button
              type="button"
              className="project-finder__zee-btn"
              onClick={() => openZeeAI(`Which projects match "${finderQuery.trim()}" and why?`)}
            >
              <i className="fa-solid fa-robot" aria-hidden="true" />
              Ask Zee why this matches
            </button>
          )}
        </div>

        <div className="project-controls__row">
          <div className="project-categories" role="tablist" aria-label="Filter projects by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`timeline-filter-btn${activeCategory === cat ? ' is-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="project-view-tabs" role="tablist" aria-label="Project view mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'grid'}
              className={`project-view-tab${viewMode === 'grid' ? ' is-active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <i className="fa-solid fa-grid-2" aria-hidden="true" /> Archive Grid
            </button>
            {hasWebGL && !prefersReducedMotion && (
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'universe'}
                className={`project-view-tab${viewMode === 'universe' ? ' is-active' : ''}`}
                onClick={() => setViewMode('universe')}
              >
                <i className="fa-solid fa-globe" aria-hidden="true" /> 3D Universe
              </button>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'github'}
              className={`project-view-tab${viewMode === 'github' ? ' is-active' : ''}`}
              onClick={() => setViewMode('github')}
            >
              <i className="fa-brands fa-github" aria-hidden="true" /> Live GitHub
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'grid' && (
        <div className="project-box">
          {filteredProjects.map((project, i) => (
            <div
              key={project.title}
              className={`content${project.featured ? ' featured' : ''}`}
              ref={(el) => (contentRefs.current[i] = el)}
            >
              <ProjectCard project={project} index={i} onOpenCaseStudy={setSelectedProject} />
            </div>
          ))}
          {filteredProjects.length === 0 && (
            <div className="project-empty glass-panel-3d">
              <p>No verified projects match &ldquo;{finderQuery}&rdquo; in {activeCategory}.</p>
              <button
                type="button"
                className="btn btn--ghost liquid-btn"
                onClick={() => {
                  setFinderQuery('');
                  setActiveCategory('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      )}

      {viewMode === 'universe' && (
        <Suspense fallback={<div className="github-panel__loading">Initializing 3D Project Universe…</div>}>
          <ProjectUniverse
            projects={filteredProjects.length ? filteredProjects : projects}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProject}
          />
        </Suspense>
      )}

      {viewMode === 'github' && (
        <Suspense fallback={<div className="github-panel__loading">Loading GitHub Repositories…</div>}>
          <GitHubRepos />
        </Suspense>
      )}

      <CaseStudyModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
