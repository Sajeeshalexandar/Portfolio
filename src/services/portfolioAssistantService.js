export async function getPortfolioAssistantReply(messages, { signal } = {}) {
  const response = await fetch('/api/assistant', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ messages }),
    signal,
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The assistant returned an invalid response. Please try again.');
  }

  if (!response.ok) {
    const error = new Error(payload?.error || 'The assistant could not respond right now.');
    error.status = response.status;
    throw error;
  }

  if (typeof payload?.answer !== 'string' || !payload.answer.trim()) {
    throw new Error('The assistant returned an empty response. Please try again.');
  }

  return payload.answer.trim();
}
