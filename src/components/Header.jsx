import { useState, useEffect } from 'react';
import { MagneticWrap } from './ui/Interactive3D';
import {
  applyPortfolioTheme,
  getSavedTheme,
  openA11ySimulator,
  openDevTerminal,
  openGlobalSearch,
  openZeeAI,
  PORTFOLIO_EVENTS,
  startPortfolioTour,
} from '../utils/portfolioEvents';

const navItems = [
  { label: 'Home',     href: '#home',              code: '01' },
  { label: 'About',    href: '#about1',            code: '02' },
  { label: 'Skills',   href: '#skills',            code: '03' },
  { label: 'Timeline', href: '#timeline1',         code: '04' },
  { label: 'Services', href: '#services1',         code: '05' },
  { label: 'Projects', href: '#projects1',         code: '06' },
  { label: 'Dev Hub',  href: '#experience-center', code: '07' },
  { label: 'Resume',   href: '#resume1',           code: '08' },
  { label: 'Contact',  href: '#contact1',          code: '09' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('#home');
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState(() => getSavedTheme());

  useEffect(() => {
    applyPortfolioTheme(theme);
  }, []);

  useEffect(() => {
    const onTheme = (e) => {
      if (e.detail?.theme) setTheme(e.detail.theme);
    };
    window.addEventListener(PORTFOLIO_EVENTS.THEME_CHANGE, onTheme);
    return () => window.removeEventListener(PORTFOLIO_EVENTS.THEME_CHANGE, onTheme);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 30);

      const scrollY = y + 160;
      const sections = document.querySelectorAll('section[id]');
      sections.forEach(sec => {
        if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
          setActiveLink(`#${sec.id}`);
        }
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setMenuOpen(prev => !prev);
  const closeMenu = () => setMenuOpen(false);
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(applyPortfolioTheme(next));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMenu();
    }
  };

  return (
    <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
      <MagneticWrap strength={0.18}>
        <a href="#home" className="logo" aria-label="SA. — Sajeesh Alexandar Home">
          <span className="logo-mark" aria-hidden="true">SA.</span>
          Sajeesh<span>Alexandar</span>
        </a>
      </MagneticWrap>

      <i
        className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`}
        id="menu-bar"
        role="button"
        tabIndex={0}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
        onClick={toggleMenu}
        onKeyDown={handleKeyDown}
      />

      <nav className={`navbar${menuOpen ? ' active' : ''}`} id="navbar1" aria-label="Primary navigation">
        {navItems.map(({ label, href, code }) => (
          <a
            key={href}
            href={href}
            className={`nav-link-3d${activeLink === href ? ' active-link' : ''}`}
            onClick={closeMenu}
          >
            <span className="nav-code">{code}</span>
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <div className="header-tools">
        <button
          type="button"
          className="header-tool-btn"
          onClick={openGlobalSearch}
          title="Search Portfolio (Ctrl + K)"
          aria-label="Open Global Search"
        >
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="header-tool-btn"
          onClick={openA11ySimulator}
          title="Accessibility & 2D Mode"
          aria-label="Open Accessibility Controls"
        >
          <i className="fa-solid fa-universal-access" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="header-tool-btn"
          onClick={() => startPortfolioTour('recruiter')}
          title="Guided Portfolio Tour"
          aria-label="Start Guided Portfolio Tour"
        >
          <i className="fa-solid fa-compass" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="header-tool-btn"
          onClick={openDevTerminal}
          title="Developer Terminal (`)"
          aria-label="Open Developer Terminal"
        >
          <i className="fa-solid fa-terminal" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="header-tool-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Arctic Light theme' : 'Switch to Arctic Dark theme'}
          aria-label="Toggle color theme"
        >
          <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="header-tool-btn header-tool-btn--ai"
          onClick={() => openZeeAI()}
          title="Ask Zee AI"
          aria-label="Open Zee AI Assistant"
        >
          <i className="fa-solid fa-wand-magic-sparkles" aria-hidden="true" />
          <span>Zee AI</span>
        </button>
        <MagneticWrap strength={0.25}>
          <a href="#contact1" className="gradient-btn liquid-btn">
            Contact me
          </a>
        </MagneticWrap>
      </div>
    </header>
  );
}
