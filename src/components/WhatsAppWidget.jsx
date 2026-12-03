import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const whatsappUrl = `https://wa.me/918921685844?text=${encodeURIComponent(
  'Hello Sajeesh! I visited your portfolio and would like to discuss a project or professional opportunity with you.'
)}`;

export default function WhatsAppWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;

    closeRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--wa-tilt-x', `${x * 12}deg`);
    event.currentTarget.style.setProperty('--wa-tilt-y', `${y * -12}deg`);
  };

  const resetPointerTilt = (event) => {
    event.currentTarget.style.setProperty('--wa-tilt-x', '0deg');
    event.currentTarget.style.setProperty('--wa-tilt-y', '0deg');
  };

  const closePanel = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const panelTransition = shouldReduceMotion
    ? { duration: 0.01 }
    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] };

  return (
    <motion.div
      className="whatsapp-widget"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={panelTransition}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            id="whatsapp-contact-panel"
            className="whatsapp-widget__panel glass-panel-3d"
            role="dialog"
            aria-labelledby="whatsapp-panel-title"
            aria-describedby="whatsapp-panel-description"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
            transition={panelTransition}
          >
            <div className="whatsapp-widget__panel-header">
              <span className="whatsapp-widget__eyebrow">DIRECT CHANNEL // 01</span>
              <button
                ref={closeRef}
                type="button"
                className="whatsapp-widget__close"
                aria-label="Close WhatsApp contact preview"
                onClick={closePanel}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>

            <div className="whatsapp-widget__profile">
              <img
                className="whatsapp-widget__avatar"
                src="/sajeesh-about.webp"
                alt=""
                width="56"
                height="56"
              />
              <div>
                <h2 id="whatsapp-panel-title">Sajeesh Alexandar</h2>
                <p className="whatsapp-widget__status">Available for professional conversations</p>
              </div>
            </div>

            <p className="whatsapp-widget__intro" id="whatsapp-panel-description">
              Let&apos;s talk about your next project, collaboration, or professional opportunity.
            </p>

            <a
              className="whatsapp-widget__start"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              <span>Start Conversation</span>
              <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
            </a>
            <span className="whatsapp-widget__note">Opens WhatsApp in a new tab</span>
          </motion.aside>
        )}
      </AnimatePresence>

      <button
        ref={triggerRef}
        type="button"
        className={`whatsapp-widget__trigger${isOpen ? ' is-open' : ''}`}
        aria-label={isOpen ? 'Close WhatsApp contact preview' : 'Open WhatsApp contact preview'}
        aria-describedby="whatsapp-widget-tooltip"
        aria-expanded={isOpen}
        aria-controls="whatsapp-contact-panel"
        onClick={() => setIsOpen((open) => !open)}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointerTilt}
      >
        <span id="whatsapp-widget-tooltip" className="whatsapp-widget__tooltip" role="tooltip">
          Let&apos;s Connect on WhatsApp
        </span>
        <span className="whatsapp-widget__trigger-core">
          <i className="fa-brands fa-whatsapp" aria-hidden="true" />
        </span>
      </button>
    </motion.div>
  );
}
