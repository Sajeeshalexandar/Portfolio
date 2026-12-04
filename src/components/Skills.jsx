import { useEffect, useRef, useState } from 'react';
import { TiltCard } from './ui/Interactive3D';
import { sceneState } from './three/sceneState';
import { languages, skillCategories, technicalSkills } from '../data/portfolioKnowledge';
import { openZeeAI } from '../utils/portfolioEvents';

export default function Skills() {
  const langBoxRef = useRef(null);
  const skillsRef = useRef([]);
  const [activeCategoryId, setActiveCategoryId] = useState(skillCategories[0].id);
  const [selectedSkill, setSelectedSkill] = useState(skillCategories[0].skills[0]);

  const activeCategory = skillCategories.find((c) => c.id === activeCategoryId) || skillCategories[0];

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

    skillsRef.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const progObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('.progress').forEach((bar) => {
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

  const handleCategoryChange = (cat) => {
    setActiveCategoryId(cat.id);
    setSelectedSkill(cat.skills[0]);
  };

  return (
    <section className="skills" id="skills">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_03 // ARSENAL &amp; SKILL TREE</span>
        </div>
        <h2 className="heading">My <span>Skills</span></h2>
      </div>

      {/* Interactive Skill Tree */}
      <div className="skill-tree glass-panel-3d" role="region" aria-label="Interactive Skill Tree">
        <div className="skill-tree__branches" role="tablist" aria-label="Skill categories">
          {skillCategories.map((cat) => {
            const active = cat.id === activeCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`skill-tree__branch${active ? ' is-active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                <i className={cat.icon} aria-hidden="true" />
                <span>{cat.title}</span>
              </button>
            );
          })}
        </div>

        <div className="skill-tree__body">
          <div className="skill-tree__nodes" role="listbox" aria-label={`${activeCategory.title} skills`}>
            {activeCategory.skills.map((skill, idx) => {
              const isSelected = selectedSkill?.name === skill.name;
              return (
                <button
                  key={skill.name}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`skill-tree__node${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSelectedSkill(skill);
                    sceneState.activeSkillIndex = idx;
                    sceneState.hoverEnergy = 0.85;
                  }}
                >
                  <i className={skill.icon} aria-hidden="true" />
                  <span>{skill.name}</span>
                </button>
              );
            })}
          </div>

          {selectedSkill && (
            <div className="skill-tree__inspector">
              <div className="skill-tree__inspector-head">
                <i className={selectedSkill.icon} aria-hidden="true" />
                <div>
                  <span className="skill-tree__eyebrow">{activeCategory.title.toUpperCase()}</span>
                  <h3>{selectedSkill.name}</h3>
                </div>
              </div>
              <p className="skill-tree__desc">{selectedSkill.description}</p>
              <div className="skill-tree__meta">
                <div>
                  <h4>Verified Usage &amp; Training</h4>
                  <p>{selectedSkill.experience}</p>
                </div>
                <div>
                  <h4>Related Projects</h4>
                  {selectedSkill.projects.length > 0 ? (
                    <ul className="skill-tree__project-pills">
                      {selectedSkill.projects.map((p) => (
                        <li key={p}>
                          <a href="#projects1">{p}</a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="skill-tree__muted">Listed on verified resume / public profile; no standalone repo linked.</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="skill-tree__ask-zee"
                onClick={() => openZeeAI(`Tell me about Sajeesh's experience with ${selectedSkill.name}.`)}
              >
                <i className="fa-solid fa-robot" aria-hidden="true" />
                Ask Zee AI about {selectedSkill.name}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="skills-wrapper">
        <TiltCard className="skills-box glass-panel-3d" maxTilt={5}>
          <h3>Core Stack Overview</h3>
          <div className="skills-container">
            {technicalSkills.map(({ icon, label }, i) => (
              <div
                key={label}
                className="skill-card skill-tile-3d"
                style={{ '--i': i + 1, '--depth': `${(i % 3) * 6 + 10}px` }}
                ref={(el) => (skillsRef.current[i] = el)}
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
