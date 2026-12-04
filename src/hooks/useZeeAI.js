import { useCallback, useRef, useState } from 'react';
import { buildPortfolioContext } from '../ai/knowledge/retriever';
import { buildSystemPrompt } from '../ai/prompts/systemPrompt';
import {
  getModelStatus,
  initializeModel,
  releaseModel,
  stopGeneration,
  streamModelResponse,
  supportsWebGpu,
} from '../ai/engine/modelManager';
import { getLocalPortfolioAssistantReply } from '../services/portfolioAssistantService';

export default function useZeeAI({ onStreamingAnswer } = {}) {
  const [isModelReady, setIsModelReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(null);
  const [error, setError] = useState('');
  const initializedRef = useRef(false);

  const initializeAI = useCallback(async () => {
    if (initializedRef.current) return;
    if (!supportsWebGpu()) {
      setError('This browser does not provide WebGPU. Zee will use verified portfolio answers without downloading an AI model.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      await initializeModel((report) => {
        setLoadingProgress(report);
      });
      initializedRef.current = true;
      setIsModelReady(true);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Zee AI could not initialize.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (question, previousMessages = []) => {
    if (!initializedRef.current) {
      return getLocalPortfolioAssistantReply(question, previousMessages);
    }

    const priorMessages = previousMessages
      .filter((message) => ['user', 'assistant'].includes(message.role))
      .slice(-7);
    if (priorMessages.at(-1)?.role === 'user' && priorMessages.at(-1)?.content === question) {
      priorMessages.pop();
    }
    const priorText = priorMessages
      .map((message) => message.content)
      .join(' ');
    const contextQuestion = `${priorText} ${question}`.trim();
    const context = buildPortfolioContext(contextQuestion);
    const history = priorMessages
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));
    const messages = [
      { role: 'system', content: buildSystemPrompt(context) },
      ...history,
      { role: 'user', content: question },
    ];

    return streamModelResponse(messages, (answer) => onStreamingAnswer?.(answer));
  }, [onStreamingAnswer]);

  const stop = useCallback(async () => {
    await stopGeneration();
  }, []);

  const release = useCallback(async () => {
    await releaseModel();
    initializedRef.current = false;
    setIsModelReady(false);
  }, []);

  return {
    initializeAI,
    isModelReady,
    isLoading,
    loadingProgress,
    error,
    status: getModelStatus(),
    sendMessage,
    stopGeneration: stop,
    releaseModel: release,
  };
}
