import { Suspense, lazy } from 'react';
import Header from './components/Header';
import Home from './components/Home';
import About from './components/About';
import Skills from './components/Skills';
import Services from './components/Services';
import Projects from './components/Projects';
import Resume from './components/Resume';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CustomCursor from './components/ui/CustomCursor';
import ArcticHud from './components/ui/ArcticHud';
import WhatsAppWidget from './components/WhatsAppWidget';
import AssistantLauncher from './components/PortfolioAssistant/AssistantLauncher';
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import KnowledgeAdmin from './components/KnowledgeAdmin';

const SceneBackground = lazy(() => import('./components/three/SceneBackground'));

export default function App() {
  const { isTouch, isMobile, prefersReducedMotion, hasWebGL } = useDeviceCapabilities();

  useSmoothScroll(prefersReducedMotion);

  if (window.location.pathname === '/knowledge-admin') {
    return <KnowledgeAdmin />;
  }

  const show3DBg = hasWebGL && !prefersReducedMotion;
  const disableCursor = isTouch || isMobile || prefersReducedMotion;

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
        <Services />
        <Projects />
        <Resume />
        <Contact />
      </main>
      <Footer />
      <WhatsAppWidget />
      <AssistantLauncher />
    </div>
  );
}
