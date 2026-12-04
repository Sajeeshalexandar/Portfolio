import { useEffect, useRef } from 'react';
import { TiltCard, MagneticWrap } from './ui/Interactive3D';
import { services } from '../data/portfolioKnowledge';

export default function Services() {
  const boxRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    boxRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <section className="services" id="services1">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_05 // SYSTEMS &amp; CAPABILITIES</span>
        </div>
        <h2 className="heading">Services</h2>
        <p className="section-subtitle">
          Practical web development services backed by verified full-stack projects.
        </p>
      </div>
      <div className="service-container">
        {services.map(({ icon, title, desc, deliverables, technologies, relatedProjects }, i) => (
          <div
            key={title}
            className="service-box-wrap"
            ref={(el) => (boxRefs.current[i] = el)}
          >
            <TiltCard className="service-box glass-panel-3d" maxTilt={7}>
              <div className="service-info">
                <span className="service-index">0{i + 1}</span>
                <div className="service-icon-3d">
                  <i className={icon} />
                </div>
                <h4>{title}</h4>
                <p>{desc}</p>

                {deliverables?.length > 0 && (
                  <div className="service-meta-block">
                    <h5>Deliverables</h5>
                    <ul className="service-deliverables">
                      {deliverables.map((item) => (
                        <li key={item}>
                          <i className="fa-solid fa-check" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {technologies?.length > 0 && (
                  <div className="service-tech-pills">
                    {technologies.map((tech) => <span key={tech}>{tech}</span>)}
                  </div>
                )}

                {relatedProjects?.length > 0 && (
                  <p className="service-related">
                    <strong>Related work:</strong> {relatedProjects.join(', ')}
                  </p>
                )}

                <MagneticWrap strength={0.18}>
                  <a href="#contact1" className="service-inquire-link">
                    Discuss {title} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                  </a>
                </MagneticWrap>
              </div>
            </TiltCard>
          </div>
        ))}
      </div>
    </section>
  );
}
