import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MagneticWrap } from './ui/Interactive3D';
import { sceneState } from './three/sceneState';
import { openZeeAI, startPortfolioTour } from '../utils/portfolioEvents';

const roles = ['Full Stack Developer', 'Python Developer', 'Django Developer', 'React Developer'];

const floatingTechOrbs = [
  { icon: 'fa-brands fa-react', label: 'React', posClass: 'orb-1' },
  { icon: 'fa-brands fa-python', label: 'Python', posClass: 'orb-2' },
  { icon: 'fa-brands fa-js', label: 'JS', posClass: 'orb-3' },
  { icon: 'fa-solid fa-server', label: 'Django', posClass: 'orb-4' },
];

export default function Home() {
  const typingRef = useRef(null);
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, lx: 50, ly: 50 });

  useEffect(() => {
    let ri = 0, ci = 0, deleting = false;
    let timer;

    function typeLoop() {
      const word = roles[ri];
      if (typingRef.current) {
        typingRef.current.textContent = deleting
          ? word.slice(0, ci--)
          : word.slice(0, ci++);
      }
      if (!deleting && ci === word.length + 1) {
        deleting = true;
        timer = setTimeout(typeLoop, 1200);
        return;
      }
      if (deleting && ci < 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
      }
      timer = setTimeout(typeLoop, deleting ? 60 : 110);
    }

    typeLoop();
    return () => clearTimeout(timer);
  }, []);

  const handleStageMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    sceneState.hoverEnergy = Math.max(sceneState.hoverEnergy, 0.55);
    setTilt({
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 16,
      lx: px * 100,
      ly: py * 100,
    });
  };

  const handleStageLeave = () => {
    setTilt({ rx: 0, ry: 0, lx: 50, ly: 50 });
  };

  return (
    <section className="home" id="home">
      <motion.div
        className="home-content"
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="section-kicker"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
        >
          <span>SA. // BUILDING DIGITAL EXPERIENCES.</span>
        </motion.div>

        <motion.div
          className="hero-badge-3d"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
        >
          <span className="pulse-dot" />
          Available for Full-Stack Projects
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
        >
          Hi, It&apos;s <span className="hero-name-glow">Sajeesh</span>
        </motion.h1>

        <motion.p
          className="hero-subtitle-line"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.62 }}
        >
          Full Stack Developer | Python Developer | Django | React
        </motion.p>

        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.68 }}
        >
          I&apos;m a <span className="typing-text" ref={typingRef}>Full Stack Developer</span>
        </motion.h3>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.8 }}
        >
          Building Digital Experiences. I design and engineer responsive web applications,
          role-based Django backends, REST APIs, and modern React interfaces that solve real-world problems.
        </motion.p>

        <motion.div
          className="social-icons"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.92 }}
        >
          <MagneticWrap strength={0.32}>
            <a href="https://github.com/Sajeeshalexandar" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <i className="fa-brands fa-github" />
            </a>
          </MagneticWrap>
          <MagneticWrap strength={0.32}>
            <a href="https://www.linkedin.com/in/sajeeshalexandar/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <i className="fa-brands fa-linkedin" />
            </a>
          </MagneticWrap>
          <MagneticWrap strength={0.32}>
            <a href="https://www.instagram.com/_zatrix_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <i className="fa-brands fa-instagram" />
            </a>
          </MagneticWrap>
          <MagneticWrap strength={0.32}>
            <a href="https://x.com/a_sajeesh69241" target="_blank" rel="noopener noreferrer" aria-label="Twitter / X">
              <i className="fa-brands fa-twitter" />
            </a>
          </MagneticWrap>
        </motion.div>

        <motion.div
          className="btn-group"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.04 }}
        >
          <MagneticWrap strength={0.25}>
            <a href="#projects1" className="btn liquid-btn">Explore Projects</a>
          </MagneticWrap>
          <MagneticWrap strength={0.25}>
            <a href="#contact1" className="btn btn--ghost liquid-btn">Contact Me</a>
          </MagneticWrap>
          <MagneticWrap strength={0.25}>
            <a
              href="/Sajeesh_Alexandar_Resume.pdf"
              download="Sajeesh_Alexandar_Resume.pdf"
              className="btn btn--ghost liquid-btn"
              aria-label="Download Sajeesh Alexandar's resume as a PDF"
            >
              <i className="fa-solid fa-download" aria-hidden="true" />
              Download Resume
            </a>
          </MagneticWrap>
          <MagneticWrap strength={0.25}>
            <button
              type="button"
              className="btn btn--ghost liquid-btn"
              onClick={() => openZeeAI()}
            >
              <i className="fa-solid fa-robot" aria-hidden="true" />
              Ask Zee AI
            </button>
          </MagneticWrap>
          <MagneticWrap strength={0.25}>
            <button
              type="button"
              className="btn btn--ghost liquid-btn"
              onClick={() => startPortfolioTour('recruiter')}
            >
              <i className="fa-solid fa-compass" aria-hidden="true" />
              Guided Tour
            </button>
          </MagneticWrap>
        </motion.div>
      </motion.div>

      <motion.div
        ref={stageRef}
        className="home-image"
        onMouseMove={handleStageMove}
        onMouseLeave={handleStageLeave}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.05, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className="portrait-3d-rig"
          style={{
            transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            '--light-x': `${tilt.lx}%`,
            '--light-y': `${tilt.ly}%`,
          }}
        >
          <div className="portrait-holo-aura" aria-hidden="true" />
          <div className="img-ring-outer" aria-hidden="true" />
          <div className="img-ring" aria-hidden="true" />
          <div className="portrait-image-mask">
            <img
              className="h-img"
              src="/sajeesh-about-hd.webp"
              alt="Portrait of Sajeesh Alexandar"
              width="1600"
              height="2240"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          {floatingTechOrbs.map(({ icon, label, posClass }) => (
            <div key={label} className={`portrait-tech-orb ${posClass}`} title={label} aria-hidden="true">
              <i className={icon} />
            </div>
          ))}
        </div>
      </motion.div>

      <motion.a
        href="#about1"
        className="hero-scroll-indicator"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.25 }}
        aria-label="Scroll to About section"
      >
        <span className="hero-scroll-indicator__label">SCROLL TO EXPLORE</span>
        <span className="hero-scroll-indicator__line" />
      </motion.a>
    </section>
  );
}
