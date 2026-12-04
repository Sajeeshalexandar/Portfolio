import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TiltCard, MagneticWrap } from './ui/Interactive3D';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef(null);

  const handleParallaxMove = (event) => {
    const section = sectionRef.current;
    if (!section) return;
    const bounds = section.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    section.style.setProperty('--about-shift-x', `${x * 16}px`);
    section.style.setProperty('--about-shift-y', `${y * 12}px`);
  };

  const resetParallax = () => {
    const section = sectionRef.current;
    if (!section) return;
    section.style.setProperty('--about-shift-x', '0px');
    section.style.setProperty('--about-shift-y', '0px');
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.about-3d-panel', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
        y: 54,
        rotateX: 8,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      className="about"
      id="about1"
      ref={sectionRef}
      onMouseMove={handleParallaxMove}
      onMouseLeave={resetParallax}
    >
      <TiltCard className="about-3d-panel glass-panel-3d" maxTilt={5}>
        <div className="about-img">
          <div className="about-img-halo" aria-hidden="true" />
          <img
            src="/sajeesh-about.webp"
            alt="Portrait of Sajeesh Alexandar"
            width="2048"
            height="2868"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="about-content">
          <div className="section-kicker">
            <span>SEC_02 // IDENTITY</span>
          </div>
          <h2>About <span>Me</span></h2>
          <p>
            I&apos;m a Computer Science and Engineering student passionate about full-stack web development.
            I enjoy building modern web applications using Python, JavaScript, React, SQL, Git, and
            Django while continuously learning new technologies.
          </p>
          <MagneticWrap strength={0.25}>
            <a href="#projects1" className="btn liquid-btn">View Projects</a>
          </MagneticWrap>
        </div>
      </TiltCard>
    </section>
  );
}
