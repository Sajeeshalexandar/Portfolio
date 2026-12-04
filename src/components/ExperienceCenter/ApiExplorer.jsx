import { useState } from 'react';

const ENDPOINTS = [
  {
    id: 'health',
    method: 'GET',
    label: 'Portfolio Health Check (Live)',
    url: '/api/health',
    mode: 'live',
    description: 'Calls the live portfolio serverless endpoint /api/health.',
  },
  {
    id: 'github',
    method: 'GET',
    label: 'GitHub Public Profile (Live)',
    url: 'https://api.github.com/users/Sajeeshalexandar',
    mode: 'live',
    description: 'Calls GitHub public REST API for @Sajeeshalexandar.',
  },
  {
    id: 'mock-projects',
    method: 'GET',
    label: 'Projects Resource (Simulated Demo)',
    url: '/mock/api/v1/projects?tech=django',
    mode: 'mock',
    sampleResponse: {
      source: 'SIMULATED_MOCK_RESPONSE',
      filter: 'django',
      count: 1,
      results: [{ title: 'Hospital Management SaaS', stack: ['Python', 'Django', 'REST API'] }],
    },
    description: 'Clearly labeled simulated REST response demonstrating query filtering.',
  },
  {
    id: 'mock-create',
    method: 'POST',
    label: 'Create Demo Consultation (Simulated)',
    url: '/mock/api/v1/consultations',
    mode: 'mock',
    sampleBody: '{\n  "patient": "Demo Patient",\n  "doctor": "Dr. R. Menon"\n}',
    sampleResponse: {
      source: 'SIMULATED_MOCK_RESPONSE',
      status: 'created',
      id: 204,
      message: 'Simulated POST request succeeded locally without mutating any server.',
    },
    description: 'Clearly labeled simulated POST demonstration.',
  },
];

export default function ApiExplorer() {
  const [selectedId, setSelectedId] = useState('health');
  const endpoint = ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0];
  const [bodyText, setBodyText] = useState(endpoint.sampleBody || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSelect = (id) => {
    const ep = ENDPOINTS.find((e) => e.id === id) || ENDPOINTS[0];
    setSelectedId(id);
    setBodyText(ep.sampleBody || '');
    setResult(null);
  };

  const execute = async () => {
    setLoading(true);
    const start = performance.now();
    if (endpoint.mode === 'mock') {
      window.setTimeout(() => {
        setResult({
          status: endpoint.method === 'POST' ? 201 : 200,
          duration: Math.round(performance.now() - start),
          body: JSON.stringify(endpoint.sampleResponse, null, 2),
        });
        setLoading(false);
      }, 160);
      return;
    }

    try {
      const res = await fetch(endpoint.url, { headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      setResult({
        status: res.status,
        duration: Math.round(performance.now() - start),
        body: JSON.stringify(data, null, 2),
      });
    } catch (err) {
      setResult({
        status: 'ERR',
        duration: Math.round(performance.now() - start),
        body: JSON.stringify({ error: err instanceof Error ? err.message : 'Request failed' }, null, 2),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dev-api">
      <div className="dev-api__controls">
        <select aria-label="Select API endpoint" value={selectedId} onChange={(e) => handleSelect(e.target.value)}>
          {ENDPOINTS.map((ep) => (
            <option key={ep.id} value={ep.id}>
              [{ep.method}] {ep.label}
            </option>
          ))}
        </select>
        <button type="button" className="btn liquid-btn" onClick={execute} disabled={loading}>
          {loading ? 'Running...' : 'Send Request'}
        </button>
        <button type="button" className="btn btn--ghost liquid-btn" onClick={() => setResult(null)}>
          Reset
        </button>
      </div>

      <p className="dev-arch__note">
        <strong>{endpoint.method}</strong> <code>{endpoint.url}</code> — {endpoint.description}
      </p>

      {endpoint.method === 'POST' && (
        <textarea
          className="dev-api__body"
          rows={4}
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          aria-label="Request JSON body"
        />
      )}

      {result && (
        <div className="dev-api__response">
          <div className="dev-api__response-bar">
            <span>Status: <strong>{result.status}</strong></span>
            <span>Duration: <strong>{result.duration} ms</strong></span>
            <button
              type="button"
              className="timeline-filter-btn"
              onClick={() => navigator.clipboard?.writeText(result.body)}
            >
              Copy JSON
            </button>
          </div>
          <pre>{result.body}</pre>
        </div>
      )}
    </div>
  );
}
