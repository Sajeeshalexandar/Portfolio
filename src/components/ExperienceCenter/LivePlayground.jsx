import { useMemo, useState } from 'react';

const TEMPLATES = {
  card: {
    label: 'Glassmorphism Card',
    html: `<div class="card">\n  <span class="tag">SA.DEV // SANDBOX</span>\n  <h2>Interactive Preview</h2>\n  <p>Edit HTML, CSS, or JS to test live in an isolated iframe.</p>\n  <button id="pingBtn">Ping Counter: 0</button>\n</div>`,
    css: `body {\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  background: #090e16;\n  font-family: system-ui, sans-serif;\n  color: #eaf0f6;\n}\n.card {\n  padding: 24px;\n  border-radius: 16px;\n  background: rgba(16, 23, 34, 0.85);\n  border: 1px solid rgba(127, 169, 216, 0.35);\n  max-width: 320px;\n}\n.tag { font-size: 11px; color: #7fa9d8; letter-spacing: 0.08em; }\nbutton {\n  margin-top: 12px;\n  padding: 10px 16px;\n  border-radius: 999px;\n  border: none;\n  background: #7fa9d8;\n  color: #090e16;\n  font-weight: 600;\n  cursor: pointer;\n}`,
    js: `let count = 0;\nconst btn = document.getElementById('pingBtn');\nbtn?.addEventListener('click', () => {\n  count += 1;\n  btn.textContent = 'Ping Counter: ' + count;\n});`,
  },
  apiCard: {
    label: 'Responsive Grid',
    html: `<section class="grid">\n  <article>Python + Django</article>\n  <article>React + Vite</article>\n  <article>REST APIs</article>\n</section>`,
    css: `body { margin: 16px; background: #090e16; color: #eaf0f6; font-family: system-ui, sans-serif; }\n.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 12px; }\narticle { padding: 16px; border-radius: 10px; border: 1px solid #7fa9d8; text-align: center; }`,
    js: `console.log('Grid template ready');`,
  },
};

export default function LivePlayground() {
  const [templateKey, setTemplateKey] = useState('card');
  const [html, setHtml] = useState(TEMPLATES.card.html);
  const [css, setCss] = useState(TEMPLATES.card.css);
  const [js, setJs] = useState(TEMPLATES.card.js);
  const [activeTab, setActiveTab] = useState('html');
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const srcDoc = useMemo(() => (
    `<!DOCTYPE html><html><head><style>${css}</style></head><body>${html}<script>${js}<` + `/script></body></html>`
  ), [html, css, js]);

  const loadTemplate = (key) => {
    setTemplateKey(key);
    setHtml(TEMPLATES[key].html);
    setCss(TEMPLATES[key].css);
    setJs(TEMPLATES[key].js);
  };

  const handleCopy = async () => {
    const bundle = `<!-- HTML -->\n${html}\n\n/* CSS */\n${css}\n\n// JS\n${js}`;
    try {
      await navigator.clipboard.writeText(bundle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div className={`dev-lab${expanded ? ' is-expanded' : ''}`}>
      <div className="dev-lab__toolbar">
        <div className="dev-lab__tabs">
          {['html', 'css', 'js'].map((lang) => (
            <button
              key={lang}
              type="button"
              className={`timeline-filter-btn${activeTab === lang ? ' is-active' : ''}`}
              onClick={() => setActiveTab(lang)}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="dev-lab__actions">
          <select
            aria-label="Choose playground template"
            value={templateKey}
            onChange={(e) => loadTemplate(e.target.value)}
          >
            {Object.entries(TEMPLATES).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <button type="button" className="timeline-filter-btn" onClick={() => loadTemplate(templateKey)}>
            Reset
          </button>
          <button type="button" className="timeline-filter-btn" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
          <button type="button" className="timeline-filter-btn" onClick={() => setExpanded((e) => !e)}>
            {expanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      <div className={`dev-hub__split${expanded ? ' is-stacked' : ''}`}>
        <div className="dev-lab__editor">
          {activeTab === 'html' && (
            <textarea aria-label="HTML editor" value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false} />
          )}
          {activeTab === 'css' && (
            <textarea aria-label="CSS editor" value={css} onChange={(e) => setCss(e.target.value)} spellCheck={false} />
          )}
          {activeTab === 'js' && (
            <textarea aria-label="JavaScript editor" value={js} onChange={(e) => setJs(e.target.value)} spellCheck={false} />
          )}
        </div>
        <div className="dev-lab__preview">
          <span className="dev-lab__sandbox-badge">ISOLATED SANDBOXED IFRAME</span>
          <iframe
            title="Live Code Playground Preview"
            sandbox="allow-scripts"
            srcDoc={srcDoc}
          />
        </div>
      </div>
    </div>
  );
}
