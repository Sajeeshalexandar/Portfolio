import { useEffect, useRef } from 'react';
import { TiltCard } from './ui/Interactive3D';
import { sceneState } from './three/sceneState';
import { languages, technicalSkills } from '../data/portfolioKnowledge';

export default function Skills() {
  const langBoxRef = useRef(null);
  const skillsRef  = useRef([]);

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
      { threshold: 0.12 }
    );

    skillsRef.current.forEach(el => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const progObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('.progress').forEach(bar => {
              bar.classList.add('animated');
            });
          }
        });
      },
      { threshold: 0.35 }
    );

    if (langBoxRef.current) progObserver.observe(langBoxRef.current);
    return () => progObserver.disconnect();
  }, []);

  return (
    <section className="skills" id="skills">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_03 // ARSENAL</span>
        </div>
        <h2 className="heading">My <span>Skills</span></h2>
      </div>

      <div className="skills-wrapper">
        <TiltCard className="skills-box glass-panel-3d" maxTilt={5}>
          <h3>Technical Skills</h3>
          <div className="skills-container">
            {technicalSkills.map(({ icon, label }, i) => (
              <div
                key={label}
                className="skill-card skill-tile-3d"
                style={{ '--i': i + 1, '--depth': `${(i % 3) * 6 + 10}px` }}
                ref={el => (skillsRef.current[i] = el)}
                onMouseEnter={() => {
                  sceneState.activeSkillIndex = i;
                  sceneState.hoverEnergy = 0.8;
                }}
                onMouseLeave={() => {
                  sceneState.activeSkillIndex = -1;
                }}
              >
                <i className={icon} />
                <h4>{label}</h4>
              </div>
            ))}
          </div>
        </TiltCard>

        <TiltCard className="language-box glass-panel-3d" maxTilt={5}>
          <div ref={langBoxRef}>
            <h3>Languages Known</h3>
            {languages.map(({ name, display, width }) => (
              <div className="language-item revealed" key={name}>
                <div className="language-title">
                  <span>{name}</span>
                  <span>{display}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress" style={{ width }} />
                </div>
              </div>
            ))}
          </div>
        </TiltCard>
      </div>
    </section>
  );
}
