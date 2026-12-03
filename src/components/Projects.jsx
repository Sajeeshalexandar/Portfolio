import { useEffect, useRef } from 'react';
import { TiltCard, MagneticWrap } from './ui/Interactive3D';
import { projects } from '../data/portfolioKnowledge';

function ProjectCard({ project, index }) {
  return (
    <TiltCard className="project-card glass-panel-3d" maxTilt={project.featured ? 4 : 8}>
      <div className="project-img-wrap">
        <img src={project.img} alt={project.imgAlt} loading="lazy" />
        <span className="project-index">ARC_0{index + 1}</span>
        <div className="project-overlay">
          <div className="project-links">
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
          {project.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <h3>{project.title}</h3>
        <p>{project.desc}</p>
      </div>
    </TiltCard>
  );
}

export default function Projects() {
  const contentRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    contentRefs.current.forEach(el => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  return (
    <section className="projects" id="projects1">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_05 // ARCHIVE</span>
        </div>
        <h2 className="heading">Projects</h2>
      </div>
      <div className="project-box">
        {projects.map((project, i) => (
          <div
            key={project.title}
            className={`content${project.featured ? ' featured' : ''}`}
            ref={el => (contentRefs.current[i] = el)}
          >
            <ProjectCard project={project} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}
