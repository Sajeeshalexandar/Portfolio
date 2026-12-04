import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import AssistantAvatar from './AssistantAvatar';
import { PORTFOLIO_EVENTS } from '../../utils/portfolioEvents';
import './portfolioAssistant.css';

const ChatWindow = lazy(() => import('./ChatWindow'));

export default function AssistantLauncher() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const [mood, setMood] = useState('sleeping');
  const [queuedPrompt, setQueuedPrompt] = useState('');
  const triggerRef = useRef(null);
  const greetingTimerRef = useRef(null);

  useEffect(() => {
    if (isOpen || welcomeDismissed) return undefined;

    try {
      if (sessionStorage.getItem('zee-assistant-welcome-dismissed') === 'true') {
        setWelcomeDismissed(true);
        return undefined;
      }
    } catch (error) {
      console.warn('Could not read the assistant welcome preference:', error);
    }

    const timer = window.setTimeout(() => setWelcomeVisible(true), 6500);
    return () => window.clearTimeout(timer);
  }, [isOpen, welcomeDismissed]);

  const dismissWelcome = useCallback(() => {
    setWelcomeVisible(false);
    setWelcomeDismissed(true);
    try {
      sessionStorage.setItem('zee-assistant-welcome-dismissed', 'true');
    } catch (error) {
      console.warn('Could not save the assistant welcome preference:', error);
    }
  }, []);

  const openAssistant = useCallback(() => {
    dismissWelcome();
    setMood('greeting');
    setIsOpen(true);
    setHasOpened(true);
    window.clearTimeout(greetingTimerRef.current);
    greetingTimerRef.current = window.setTimeout(() => {
      setMood((current) => current === 'greeting' ? 'idle' : current);
    }, 1100);
  }, [dismissWelcome]);

  const closeAssistant = useCallback(() => {
    setIsOpen(false);
    setMood('sleeping');
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => () => window.clearTimeout(greetingTimerRef.current), []);

  useEffect(() => {
    const handleOpenZee = (event) => {
      const prompt = event.detail?.prompt || '';
      if (prompt) setQueuedPrompt(prompt);
      openAssistant();
    };
    window.addEventListener(PORTFOLIO_EVENTS.OPEN_ZEE, handleOpenZee);
    return () => window.removeEventListener(PORTFOLIO_EVENTS.OPEN_ZEE, handleOpenZee);
  }, [openAssistant]);

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--zee-tilt-x', `${y * -10}deg`);
    event.currentTarget.style.setProperty('--zee-tilt-y', `${x * 10}deg`);
  };

  const resetPointerTilt = (event) => {
    event.currentTarget.style.setProperty('--zee-tilt-x', '0deg');
    event.currentTarget.style.setProperty('--zee-tilt-y', '0deg');
  };

  return (
    <div className={`zee-assistant${isOpen ? ' zee-assistant--open' : ''}`}>
      {welcomeVisible && !isOpen && (
        <div className="zee-assistant__welcome" role="status">
          <button
            type="button"
            className="zee-assistant__welcome-open"
            onClick={openAssistant}
          >
            Need help exploring my portfolio?
          </button>
          <button
            type="button"
            className="zee-assistant__welcome-dismiss"
            aria-label="Dismiss assistant welcome message"
            onClick={dismissWelcome}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        className="zee-assistant__trigger"
        aria-label={isOpen ? 'Assistant is open' : "Open Zee AI, Sajeesh's portfolio assistant"}
        aria-describedby="zee-assistant-tooltip"
        aria-expanded={isOpen}
        aria-controls="zee-chat-window"
        onClick={() => isOpen ? closeAssistant() : openAssistant()}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointerTilt}
        disabled={isOpen}
      >
        <span id="zee-assistant-tooltip" className="zee-assistant__tooltip" role="tooltip">
          Hi! I&apos;m Sajeesh&apos;s AI assistant.
        </span>
        <AssistantAvatar mood={isOpen ? mood : 'sleeping'} />
      </button>

      {hasOpened && (
        <Suspense fallback={<div className="zee-assistant__loading" role="status">Opening Zee AI…</div>}>
          <ChatWindow
            isOpen={isOpen}
            mood={mood}
            onClose={closeAssistant}
            onMoodChange={setMood}
            queuedPrompt={queuedPrompt}
            onConsumeQueuedPrompt={() => setQueuedPrompt('')}
          />
        </Suspense>
      )}
    </div>
  );
}
