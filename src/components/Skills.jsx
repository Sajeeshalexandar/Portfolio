import { useEffect, useRef } from 'react';
import { TiltCard } from './ui/Interactive3D';
import { sceneState } from './three/sceneState';

const technicalSkills = [
  { icon: 'fa-brands fa-html5',     label: 'HTML5'      },
  { icon: 'fa-brands fa-css3-alt',  label: 'CSS3'       },
  { icon: 'fa-brands fa-js',        label: 'JavaScript' },
  { icon: 'fa-brands fa-react',     label: 'React'      },
  { icon: 'fa-brands fa-bootstrap', label: 'Bootstrap'  },
  { icon: 'fa-solid fa-code',       label: 'jQuery'     },
  { icon: 'fa-brands fa-python',    label: 'Python'     },
  { icon: 'fa-solid fa-database',   label: 'SQL'        },
  { icon: 'fa-brands fa-git-alt',   label: 'Git'        },
  { icon: 'fa-brands fa-github',    label: 'GitHub'     },
  { icon: 'fa-solid fa-server',     label: 'Django'     },
];

const languages = [
  { name: 'English',   display: '90%',  width: '90%'  },
  { name: 'Malayalam', display: '100%', width: '100%' },
  { name: 'Tamil',     display: '78%',  width: '75%'  },
  { name: 'Hindi',     display: '70%',  width: '60%'  },
];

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
