import { Suspense, lazy, useEffect, useState } from 'react';
import Header from './components/Header';
import Home from './components/Home';
import About from './components/About';
import Skills from './components/Skills';
import CareerTimeline from './components/CareerTimeline';
import Services from './components/Services';
import Projects from './components/Projects';
import Resume from './components/Resume';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CustomCursor from './components/ui/CustomCursor';
import ArcticHud from './components/ui/ArcticHud';
import WhatsAppWidget from './components/WhatsAppWidget';
import AssistantLauncher from './components/PortfolioAssistant/AssistantLauncher';
import DeveloperTerminal from './components/DeveloperTerminal';
import PortfolioTour from './components/PortfolioTour';
import GlobalSearchModal from './components/GlobalSearchModal';
import AccessibilitySimulator from './components/AccessibilitySimulator';
import NotFound from './components/NotFound';
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { PORTFOLIO_EVENTS } from './utils/portfolioEvents';

const SceneBackground = lazy(() => import('./components/three/SceneBackground'));
const ExperienceCenter = lazy(() => import('./components/ExperienceCenter/ExperienceCenter'));
const KnowledgeAdmin = lazy(() => import('./components/KnowledgeAdmin'));

export default function App() {
  const { isTouch, isMobile, prefersReducedMotion, hasWebGL } = useDeviceCapabilities();
  const [a11yPrefs, setA11yPrefs] = useState({ reducedMotion: false, simple2D: false, lowBandwidth: false });

  useEffect(() => {
    const onA11y = (e) => {
      if (e.detail) setA11yPrefs(e.detail);
    };
    window.addEventListener(PORTFOLIO_EVENTS.A11Y_CHANGE, onA11y);
    return () => window.removeEventListener(PORTFOLIO_EVENTS.A11Y_CHANGE, onA11y);
  }, []);

  const reduced = prefersReducedMotion || a11yPrefs.reducedMotion;
  useSmoothScroll(reduced);

  const path = window.location.pathname;
  if (path === '/knowledge-admin') {
    return (
      <Suspense fallback={<main className="knowledge-admin">Loading knowledge dashboard…</main>}>
        <KnowledgeAdmin />
      </Suspense>
    );
  }
  if (path !== '/' && path !== '/index.html') {
    return <NotFound />;
  }

  const show3DBg = hasWebGL && !reduced && !a11yPrefs.simple2D && !a11yPrefs.lowBandwidth;
  const disableCursor = isTouch || isMobile || reduced;

  return (
    <div className="portfolio-3d-shell">
      {show3DBg && (
        <Suspense fallback={null}>
          <SceneBackground isMobile={isMobile} />
        </Suspense>
      )}
      <div className="arctic-atmosphere-layer" aria-hidden="true" />
      <CustomCursor disabled={disableCursor} />
      <ArcticHud />

      <Header />
      <main className="portfolio-main-content">
        <Home />
        <About />
        <Skills />
        <CareerTimeline />
        <Services />
        <Projects />
        <Suspense fallback={<section className="dev-hub"><p className="github-panel__loading">Loading Developer Experience Center…</p></section>}>
          <ExperienceCenter />
        </Suspense>
        <Resume />
        <Contact />
      </main>
      <Footer />
      <PortfolioTour />
      <DeveloperTerminal />
      <GlobalSearchModal />
      <AccessibilitySimulator />
      <WhatsAppWidget />
      <AssistantLauncher />
    </div>
  );
}
