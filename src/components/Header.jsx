import { useState, useEffect } from 'react';
import { MagneticWrap } from './ui/Interactive3D';

const navItems = [
  { label: 'Home',     href: '#home',      code: '01' },
  { label: 'About',    href: '#about1',    code: '02' },
  { label: 'Services', href: '#services1', code: '04' },
  { label: 'Projects', href: '#projects1', code: '05' },
  { label: 'Resume',   href: '#resume1',   code: '06' },
  { label: 'Contact',  href: '#contact1',  code: '07' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('#home');
  const [scrolled, setScrolled] = useState(false);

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

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMenu();
    }
  };

  return (
    <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
      <MagneticWrap strength={0.18}>
        <a href="#home" className="logo">
          <span className="logo-mark" aria-hidden="true">◇</span>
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

      <MagneticWrap strength={0.25}>
        <a href="#contact1" className="gradient-btn liquid-btn">
          Contact me
        </a>
      </MagneticWrap>
    </header>
  );
}
