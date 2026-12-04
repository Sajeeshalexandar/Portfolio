const MODEL_ID = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
let engine = null;
let status = 'idle';

export function getModelStatus() {
  return status;
}

export function supportsWebGpu() {
  return typeof navigator !== 'undefined' && 'gpu' in navigator;
}

export async function initializeModel(onProgress) {
  if (engine) return engine;
  if (!supportsWebGpu()) {
    status = 'unsupported';
    throw new Error('This browser does not provide WebGPU. Zee can still use the verified local portfolio answers.');
  }

  status = 'loading';
  const webllm = await import('@mlc-ai/web-llm');
  engine = await webllm.CreateMLCEngine(MODEL_ID, {
    initProgressCallback(report) {
      onProgress?.({
        text: report.text,
        progress: typeof report.progress === 'number' ? report.progress : null,
      });
    },
  });
  status = 'ready';
  return engine;
}

export async function streamModelResponse(messages, onChunk) {
  if (!engine) throw new Error('Initialize Zee AI before generating a response.');

  const stream = await engine.chat.completions.create({
    messages,
    temperature: 0.35,
    top_p: 0.9,
    max_tokens: 360,
    stream: true,
  });

  let response = '';
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    if (content) {
      response += content;
      onChunk(response);
    }
  }
  return response.trim();
}

export async function stopGeneration() {
  if (!engine) return;
  await engine.interruptGenerate();
}

export async function releaseModel() {
  if (!engine) return;
  await engine.unload();
  engine = null;
  status = 'idle';
}
