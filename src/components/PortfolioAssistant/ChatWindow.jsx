import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import AssistantAvatar from './AssistantAvatar';
import { portfolioKnowledge } from '../../data/portfolioKnowledge';
import { getLocalPortfolioAssistantReply } from '../../services/portfolioAssistantService';
import useZeeAI from '../../hooks/useZeeAI';

const initialQuestions = [
  'Who is Sajeesh?',
  'What are his technical skills?',
  'Show me his projects.',
  'What services does he offer?',
  'Explain a project.',
  'How can I contact him?',
  'Show me his resume.',
];

const inquiryPrompts = [
  'What are you looking to build: a business website, online shop, portfolio, or web application?',
  'What is the main goal you want the project to achieve?',
  'What key features would you like it to include?',
  'Do you already have a design, and will the project need a backend or database?',
  'Do you have a target launch date or any other details to include?',
];

let nextMessageId = 0;
const createId = () => `zee-message-${Date.now()}-${nextMessageId++}`;

const firstGreeting = {
  id: 'zee-greeting',
  role: 'assistant',
  content: "Hey there! 👋 I'm Zee, Sajeesh's little AI companion.\n\nI can help you explore his projects, understand his skills, discover the services he offers, or get in touch with him.\n\nWhat would you like to know?",
  showInitialQuestions: true,
};

function getProjectFromQuestion(question) {
  const normalized = question.toLowerCase();
  return portfolioKnowledge.projects.find((project) => {
    const title = project.name.toLowerCase();
    const titleWords = title.split(/[^a-z0-9]+/).filter((word) => word.length > 3);
    return normalized.includes(title) || titleWords.some((word) => normalized.includes(word));
  });
}

function getActionsForQuestion(question) {
  const normalized = question.toLowerCase();
  const project = getProjectFromQuestion(question);
  if (project) {
    return [
      { label: 'Explore Projects', href: '#projects1', internal: true },
      ...project.links.map(({ label, href }) => ({ label: label === 'GitHub' ? 'View GitHub' : label, href })),
    ];
  }

  if (/contact|hire|reach|whatsapp|email|connect/.test(normalized)) {
    const { contact } = portfolioKnowledge;
    return [
      { label: 'Chat on WhatsApp', href: contact.whatsapp },
      { label: 'Send Email', href: `mailto:${contact.email}` },
      { label: 'LinkedIn', href: contact.linkedIn },
      { label: 'GitHub', href: contact.github },
      { label: 'Instagram', href: contact.instagram },
    ];
  }

  if (/resume|cv|education|degree|certification|experience/.test(normalized)) {
    return [{ label: 'View Resume', href: portfolioKnowledge.contact.resume }];
  }

  if (/project|demo|repository|github/.test(normalized)) {
    return [{ label: 'Explore Projects', href: '#projects1', internal: true }];
  }

  if (/skill|technology|technologies|stack|framework|backend|frontend/.test(normalized)) {
    return [{ label: 'Explore Skills', href: '#skills', internal: true }];
  }

  if (/service|offer|website|web app|business/.test(normalized)) {
    return [
      { label: 'Explore Services', href: '#services1', internal: true },
      { label: 'Discuss a Project', action: 'inquiry' },
    ];
  }

  if (/who is|where|location|about sajeesh|about his background|tell me about sajeesh/.test(normalized)) {
    return [{ label: 'About Sajeesh', href: '#about1', internal: true }];
  }

  return [];
}

function getSuggestions(question) {
  const normalized = question.toLowerCase();

  if (/project|demo|repository|github/.test(normalized)) {
    return ['What services can he provide?', 'What technologies does he use?', 'Discuss a project'];
  }
  if (/skill|technology|technologies|stack|framework|backend|frontend/.test(normalized)) {
    return ['Show me his projects.', 'What services does he offer?', 'Show me his resume.'];
  }
  if (/service|offer|website|web app|business/.test(normalized)) {
    return ['Discuss a project', 'Show me his projects.', 'How can I contact him?'];
  }
  if (/contact|hire|reach|whatsapp|email|connect/.test(normalized)) {
    return ['Show me his resume.', 'Show me his projects.', 'What services does he offer?'];
  }
  if (/resume|cv|education|degree|certification|experience/.test(normalized)) {
    return ['What are his technical skills?', 'Show me his projects.', 'How can I contact him?'];
  }
  return ['Show me his projects.', 'What services does he offer?', 'How can I contact him?'];
}

function getInquirySummary(answers) {
  const labels = ['Project type', 'Main goal', 'Requested features', 'Design and backend needs', 'Timeline and notes'];
  return [
    'Here is the project brief you shared:',
    ...answers.map((answer, index) => `${labels[index]}: ${answer}`),
    '',
    'Would you like to send this inquiry to Sajeesh?',
  ].join('\n');
}

function createInquiryMessage(answers) {
  const labels = ['Project type', 'Main goal', 'Requested features', 'Design and backend needs', 'Timeline and notes'];
  return [
    'Hello Sajeesh! I would like to discuss a project.',
    ...answers.map((answer, index) => `${labels[index]}: ${answer}`),
  ].join('\n');
}

function MessageActions({ actions, onAction, onClose }) {
  if (!actions?.length) return null;

  return (
    <div className="zee-chat__actions">
      {actions.map((action) => (
        action.action === 'inquiry' ? (
          <button key={action.label} type="button" onClick={onAction}>
            {action.label}
          </button>
        ) : (
          <a
            key={`${action.label}-${action.href}`}
            href={action.href}
            target={action.internal || action.href.startsWith('mailto:') ? undefined : '_blank'}
            rel={action.internal || action.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
            onClick={action.internal ? onClose : undefined}
          >
            {action.label}
            {!action.internal && !action.href.startsWith('mailto:') && (
              <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
            )}
          </a>
        )
      ))}
    </div>
  );
}

function MessageSuggestions({ suggestions, onQuestion }) {
  if (!suggestions?.length) return null;

  return (
    <div className="zee-chat__suggestions">
      <span>KEEP EXPLORING</span>
      <div>
        {suggestions.map((question) => (
          <button key={question} type="button" onClick={() => onQuestion(question)}>
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ChatWindow({
  isOpen,
  mood,
  onClose,
  onMoodChange,
  queuedPrompt = '',
  onConsumeQueuedPrompt,
}) {
  const [messages, setMessages] = useState([firstGreeting]);
  const [draft, setDraft] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [streamingAnswer, setStreamingAnswer] = useState('');
  const [inquiryStep, setInquiryStep] = useState(null);
  const [inquiryAnswers, setInquiryAnswers] = useState([]);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const textareaRef = useRef(null);
  const messagesRef = useRef(null);
  const activeRequestRef = useRef(null);
  const recognitionRef = useRef(null);
  const moodTimerRef = useRef(null);
  const hasReportedFallbackRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();
  const zeeAI = useZeeAI({
    onStreamingAnswer: (answer) => setStreamingAnswer(answer),
  });

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback((text) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/[*_`#]/g, ''));
      utterance.rate = 1.02;
      utterance.pitch = 1.05;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  }, [voiceEnabled]);

  useEffect(() => {
    if (!isOpen) return undefined;
    textareaRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => () => {
      activeRequestRef.current?.abort();
      window.clearTimeout(moodTimerRef.current);
      recognitionRef.current?.abort?.();
      stopSpeaking();
  }, [stopSpeaking]);

  useEffect(() => {
    messagesRef.current?.scrollTo({
      top: messagesRef.current.scrollHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [messages, isThinking, prefersReducedMotion]);

  const addMessage = (message) => {
    setMessages((current) => [...current, { id: createId(), ...message }]);
  };

  const startInquiry = () => {
    setInquiryStep(0);
    setInquiryAnswers([]);
    addMessage({
      role: 'assistant',
      content: `Let's put together a short project brief. ${inquiryPrompts[0]}`,
      inquiryActive: true,
      inquiryLocalOnly: true,
    });
    onMoodChange('greeting');
    textareaRef.current?.focus();
  };

  const cancelInquiry = () => {
    setInquiryStep(null);
    setInquiryAnswers([]);
    addMessage({ role: 'assistant', content: 'No problem. What else can I help you explore?' });
    onMoodChange('idle');
  };

  const handleInquiryAnswer = (answer) => {
    const nextAnswers = [...inquiryAnswers, answer];
    setInquiryAnswers(nextAnswers);
    addMessage({ role: 'user', content: answer, inquiryLocalOnly: true });

    if (inquiryStep < inquiryPrompts.length - 1) {
      const nextStep = inquiryStep + 1;
      setInquiryStep(nextStep);
      addMessage({
        role: 'assistant',
        content: inquiryPrompts[nextStep],
        inquiryActive: true,
        inquiryLocalOnly: true,
      });
    } else {
      setInquiryStep(null);
      addMessage({
        role: 'assistant',
        content: getInquirySummary(nextAnswers),
        inquiryAnswers: nextAnswers,
        inquiryLocalOnly: true,
      });
    }

    onMoodChange('responding');
    textareaRef.current?.focus();
  };

  const sendQuestion = async (question) => {
    const text = question.trim();
    if (!text || isThinking) return;

    if (inquiryStep !== null) {
      setDraft('');
      handleInquiryAnswer(text);
      return;
    }

    const userMessage = { id: createId(), role: 'user', content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setDraft('');
    setStreamingAnswer('');
    setIsThinking(true);
    onMoodChange('thinking');

    try {
      const conversation = updatedMessages
        .filter((message) => (
          ['user', 'assistant'].includes(message.role)
          && !message.inquiryLocalOnly
        ))
        .slice(-8)
        .map(({ role, content }) => ({ role, content }));
      const answer = await zeeAI.sendMessage(text, conversation);
      addMessage({
        role: 'assistant',
        content: answer,
        relatedQuestion: text,
        suggestions: getSuggestions(text),
      });
      speakText(answer);
      onMoodChange(/award|first place|achievement|competition/i.test(answer) ? 'excited' : 'responding');
    } catch {
      const answer = getLocalPortfolioAssistantReply(text, messages);
      const fallbackNotice = hasReportedFallbackRef.current
        ? ''
        : 'Zee AI couldn’t run locally, so I’ll answer from the verified portfolio details on this page. ';
      hasReportedFallbackRef.current = true;
      const fullFallback = `${fallbackNotice}${answer}`;
      addMessage({
        role: 'assistant',
        content: fullFallback,
        relatedQuestion: text,
        suggestions: getSuggestions(text),
      });
      speakText(fullFallback);
      onMoodChange('responding');
    } finally {
      setStreamingAnswer('');
      setIsThinking(false);
      window.clearTimeout(moodTimerRef.current);
      moodTimerRef.current = window.setTimeout(() => onMoodChange('idle'), 1400);
    }
  };

  const sendQuestionRef = useRef(sendQuestion);
  sendQuestionRef.current = sendQuestion;

  useEffect(() => {
    if (isOpen && queuedPrompt && !isThinking) {
      const promptToSend = queuedPrompt;
      onConsumeQueuedPrompt?.();
      sendQuestionRef.current(promptToSend);
    }
  }, [isOpen, queuedPrompt, isThinking, onConsumeQueuedPrompt]);

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop?.();
      setIsListening(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceNotice('Voice input is not supported in this browser. You can still type your question.');
      return;
    }
    setVoiceNotice('');
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => {
        setIsListening(true);
        onMoodChange('greeting');
      };
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript.trim()) {
          setDraft(transcript);
          sendQuestionRef.current(transcript);
        }
      };
      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setVoiceNotice('Microphone permission was denied. Enable mic access in browser settings or type below.');
        } else {
          setVoiceNotice(`Voice recognition error (${event.error}). Please try again or type your question.`);
        }
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice('Could not start microphone. Please type your question.');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendQuestion(draft);
  };

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleSubmit(event);
    }
  };

  const resetConversation = useCallback(() => {
    setMessages([firstGreeting]);
    setDraft('');
    setStreamingAnswer('');
    setInquiryStep(null);
    setInquiryAnswers([]);
    hasReportedFallbackRef.current = false;
    onMoodChange('greeting');
  }, [onMoodChange]);

  const completedInquiry = [...messages].reverse().find((message) => message.inquiryAnswers);
  const completedAnswers = completedInquiry?.inquiryAnswers || inquiryAnswers;
  const inquiryMessage = createInquiryMessage(completedAnswers);
  const contactActions = completedAnswers.length ? [
    {
      label: 'Send through WhatsApp',
      href: `https://wa.me/918921685844?text=${encodeURIComponent(inquiryMessage)}`,
    },
    {
      label: 'Contact through Email',
      href: `mailto:${portfolioKnowledge.contact.email}?subject=${encodeURIComponent('Project inquiry for Sajeesh')}&body=${encodeURIComponent(inquiryMessage)}`,
    },
  ] : [];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
      id="zee-chat-window"
      className="zee-chat-window glass-panel-3d"
      role="dialog"
      aria-labelledby="zee-chat-title"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="zee-chat__header">
        <AssistantAvatar mood={isThinking ? 'thinking' : mood} className="zee-chat__avatar" />
        <div className="zee-chat__identity">
          <h2 id="zee-chat-title">Zee AI</h2>
          <p>Your Portfolio Companion</p>
        </div>
        <span className="zee-chat__status">
          <i /> {zeeAI.isModelReady ? 'Local AI ready' : zeeAI.isLoading ? 'Loading local AI' : 'Local mode'}
        </span>
        <div className="zee-chat__header-actions">
          {isSpeaking && (
            <button type="button" aria-label="Stop speaking" title="Stop speaking" onClick={stopSpeaking}>
              <i className="fa-solid fa-volume-xmark" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            aria-label={voiceEnabled ? 'Mute Zee voice' : 'Enable Zee voice responses'}
            title={voiceEnabled ? 'Voice responses ON' : 'Voice responses OFF'}
            onClick={() => {
              const next = !voiceEnabled;
              setVoiceEnabled(next);
              if (!next) stopSpeaking();
            }}
          >
            <i className={`fa-solid ${voiceEnabled ? 'fa-volume-high' : 'fa-volume-off'}`} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Clear conversation" title="Clear conversation" onClick={resetConversation} disabled={isThinking}>
            <i className="fa-solid fa-rotate-right" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Minimize assistant" title="Minimize assistant" onClick={onClose}>
            <i className="fa-solid fa-minus" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Close assistant" title="Close assistant" onClick={onClose}>
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="zee-chat__messages" ref={messagesRef} role="log" aria-live="polite" aria-relevant="additions">
        {messages.map((message) => (
          <motion.div
            key={message.id}
            className={`zee-chat__message zee-chat__message--${message.role}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
          >
            {message.role === 'assistant' && (
              <AssistantAvatar mood={message.inquiryActive ? 'greeting' : 'idle'} className="zee-chat__message-avatar" />
            )}
            <div className="zee-chat__message-content">
              <p>{message.content}</p>
              {message.showInitialQuestions && (
                <div className="zee-chat__quick-questions">
                  {initialQuestions.map((question) => (
                    <button key={question} type="button" onClick={() => sendQuestion(question)}>
                      {question}
                    </button>
                  ))}
                  <button type="button" onClick={startInquiry}>Discuss a project</button>
                </div>
              )}
              {message.relatedQuestion && (
                <>
                  <MessageActions
                    actions={getActionsForQuestion(message.relatedQuestion)}
                    onAction={startInquiry}
                    onClose={onClose}
                  />
                  <MessageSuggestions
                    suggestions={message.suggestions}
                    onQuestion={sendQuestion}
                  />
                </>
              )}
              {message.inquiryAnswers && (
                <MessageActions actions={contactActions} />
              )}
              {message.actions && <MessageActions actions={message.actions} onClose={onClose} />}
            </div>
          </motion.div>
        ))}

        <AnimatePresence>
          {isThinking && (
            <motion.div
              className="zee-chat__typing"
              role="status"
              aria-label="Zee is thinking"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <AssistantAvatar mood="thinking" className="zee-chat__message-avatar" />
              {streamingAnswer ? (
                <div className="zee-chat__message-content">
                  <p>{streamingAnswer}</p>
                </div>
              ) : (
                <span><i /><i /><i /></span>
              )}
              <span className="zee-chat__sr-only">Zee is thinking</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="zee-chat__composer">
        <p className="zee-chat__privacy">
          AI runs in this browser after initialization. Your questions are not sent to an external AI provider.
        </p>
        {!zeeAI.isModelReady && !zeeAI.isLoading && (
          <button type="button" className="zee-chat__initialize" onClick={zeeAI.initializeAI}>
            Start local AI
          </button>
        )}
        {zeeAI.isLoading && (
          <div className="zee-chat__loading-status" role="status">
            <p>{zeeAI.loadingProgress?.text || 'Preparing Zee AI…'}</p>
            {typeof zeeAI.loadingProgress?.progress === 'number' && (
              <div className="zee-chat__progress-bar">
                <div style={{ width: `${Math.round(zeeAI.loadingProgress.progress * 100)}%` }} />
              </div>
            )}
          </div>
        )}
        {voiceNotice && <p className="zee-chat__error" role="status">{voiceNotice}</p>}
        {zeeAI.error && <p className="zee-chat__error" role="alert">{zeeAI.error}</p>}
        {inquiryStep !== null && (
          <button type="button" className="zee-chat__cancel-inquiry" onClick={cancelInquiry}>
            Cancel project brief
          </button>
        )}
        <form onSubmit={handleSubmit}>
          <label className="zee-chat__sr-only" htmlFor="zee-chat-input">Ask Zee a question</label>
          <textarea
            ref={textareaRef}
            id="zee-chat-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={isListening ? 'Listening… speak now' : inquiryStep === null ? 'Ask me about Sajeesh…' : 'Type your answer…'}
            rows={2}
            maxLength={1200}
            disabled={isThinking}
          />
          <button
            type="button"
            className={`zee-chat__mic${isListening ? ' is-listening' : ''}`}
            aria-label={isListening ? 'Stop voice input' : 'Ask by voice'}
            title={isListening ? 'Listening… click to stop' : 'Ask by voice'}
            onClick={toggleVoiceInput}
            disabled={isThinking}
          >
            <i className={`fa-solid ${isListening ? 'fa-microphone-lines' : 'fa-microphone'}`} aria-hidden="true" />
          </button>
          <button
            type="submit"
            className="zee-chat__send"
            aria-label={isThinking ? 'Stop generating' : 'Send message'}
            disabled={!isThinking && !draft.trim()}
            onClick={isThinking ? (event) => {
              event.preventDefault();
              zeeAI.stopGeneration();
            } : undefined}
          >
            <i className={isThinking ? 'fa-solid fa-stop' : 'fa-solid fa-paper-plane'} aria-hidden="true" />
          </button>
        </form>
        <span className="zee-chat__hint">Enter to send · Shift + Enter for a new line</span>
      </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
