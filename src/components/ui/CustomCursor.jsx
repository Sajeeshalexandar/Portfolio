import { useEffect, useRef, useState } from 'react';
import { sceneState } from '../three/sceneState';

export default function CustomCursor({ disabled }) {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [cursorState, setCursorState] = useState('default');
  const [visible, setVisible] = useState(false);
  const [motes, setMotes] = useState([]);
  const visibleRef = useRef(false);

  useEffect(() => {
    if (disabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let lastMoteAt = 0;
    let moteId = 0;
    let rafId;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target;
      if (target.closest('a, button, input[type="submit"], [role="button"], .overlay-btn')) {
        setCursorState('pointer');
        sceneState.hoverEnergy = Math.max(sceneState.hoverEnergy, 0.75);
      } else if (target.closest('.tilt-card, .project-card, .service-box, .skill-card')) {
        setCursorState('card');
        sceneState.hoverEnergy = Math.max(sceneState.hoverEnergy, 0.45);
      } else {
        setCursorState('default');
      }

      if (e.timeStamp - lastMoteAt > 85) {
        lastMoteAt = e.timeStamp;
        const id = moteId++;
        setMotes((current) => [
          ...current.slice(-7),
          {
            id,
            x: mouseX + (Math.random() - 0.5) * 12,
            y: mouseY + (Math.random() - 0.5) * 12,
            drift: `${(Math.random() - 0.5) * 24}px`,
            duration: `${420 + Math.random() * 220}ms`,
          },
        ]);
      }
    };

    const onMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };
    const onMouseEnter = () => {
      visibleRef.current = true;
      setVisible(true);
    };

    const loop = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      cancelAnimationFrame(rafId);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      {visible && (
        <>
          {motes.map((mote) => (
            <span
              key={mote.id}
              className="cursor-frost-mote"
              style={{
                left: mote.x,
                top: mote.y,
                '--fragment-drift': mote.drift,
                '--fragment-duration': mote.duration,
              }}
            />
          ))}
          <div ref={ringRef} className={`cursor-reticle cursor-reticle--${cursorState}`}>
            <span className="reticle-tick reticle-tick--n" />
            <span className="reticle-tick reticle-tick--s" />
            <span className="reticle-tick reticle-tick--e" />
            <span className="reticle-tick reticle-tick--w" />
          </div>
          <div ref={dotRef} className={`cursor-core cursor-core--${cursorState}`} />
        </>
      )}
    </div>
  );
}
