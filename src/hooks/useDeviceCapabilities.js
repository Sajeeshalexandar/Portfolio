import { useState, useEffect } from 'react';

export function useDeviceCapabilities() {
  const [caps, setCaps] = useState({
    isTouch: false,
    isMobile: false,
    prefersReducedMotion: false,
    hasWebGL: true,
  });

  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isMobile = window.innerWidth <= 768;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let hasWebGL = false;
    try {
      const canvas = document.createElement('canvas');
      hasWebGL = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      );
    } catch {
      hasWebGL = false;
    }

    setCaps({ isTouch, isMobile, prefersReducedMotion, hasWebGL });

    const handleResize = () => {
      setCaps(prev => ({ ...prev, isMobile: window.innerWidth <= 768 }));
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return caps;
}
