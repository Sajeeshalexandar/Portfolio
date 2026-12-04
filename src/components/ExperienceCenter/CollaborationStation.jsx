import { useEffect, useState } from 'react';
import { portfolioKnowledge, projects } from '../../data/portfolioKnowledge';

export default function CollaborationStation() {
  const portfolioUrl = typeof window !== 'undefined' ? window.location.origin : 'https://github.com/Sajeeshalexandar';
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(portfolioUrl)}`;

  const [fb, setFb] = useState({
    experience: 'Great',
    favouriteProject: projects[0]?.title || '',
    suggestions: '',
    contact: '',
    website: '',
  });
  const [fbStatus, setFbStatus] = useState(null);
  const [sending, setSending] = useState(false);
  const [perfMetrics, setPerfMetrics] = useState(null);

  useEffect(() => {
    try {
      const nav = performance.getEntriesByType('navigation')[0];
      if (nav) {
        setPerfMetrics({
          domReadyMs: Math.round(nav.domContentLoadedEventEnd - nav.startTime),
          loadMs: Math.round(nav.loadEventEnd > 0 ? nav.loadEventEnd - nav.startTime : nav.domInteractive - nav.startTime),
          protocol: nav.nextHopProtocol || 'http/1.1',
          memoryGb: navigator.deviceMemory || null,
          cores: navigator.hardwareConcurrency || null,
        });
      }
    } catch {
      // ignore
    }
  }, []);

  const downloadVCard = () => {
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${portfolioKnowledge.personal.name}`,
      'TITLE:Full Stack Developer | Python | Django | React',
      `EMAIL:${portfolioKnowledge.contact.email}`,
      `TEL:${portfolioKnowledge.contact.phone}`,
      `URL:${portfolioUrl}`,
      `X-SOCIALPROFILE;TYPE=github:${portfolioKnowledge.contact.github}`,
      `X-SOCIALPROFILE;TYPE=linkedin:${portfolioKnowledge.contact.linkedIn}`,
      'END:VCARD',
    ].join('\n');
    const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Sajeesh_Alexandar.vcf';
    a.click();
    URL.revokeObjectURL(url);
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (fb.website || !fb.suggestions.trim()) return;
    setSending(true);
    setFbStatus(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          fullname: fb.contact.trim() || 'Portfolio Visitor',
          email: fb.contact.includes('@') ? fb.contact.trim() : portfolioKnowledge.contact.email,
          subject: `[Portfolio Feedback] ${fb.experience} — Fav: ${fb.favouriteProject}`,
          message: `Overall Experience: ${fb.experience}\nFavourite Project: ${fb.favouriteProject}\nSuggestions: ${fb.suggestions.trim()}\nOptional Contact: ${fb.contact.trim() || 'Not provided'}`,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setFbStatus({ ok: true, text: 'Feedback submitted for owner review. Thank you!' });
        setFb({ experience: 'Great', favouriteProject: projects[0]?.title || '', suggestions: '', contact: '', website: '' });
      } else {
        throw new Error(data?.message || 'Submission failed');
      }
    } catch (err) {
      setFbStatus({ ok: false, text: err instanceof Error ? err.message : 'Could not send feedback right now.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="dev-collab">
      <div className="dev-hub__split">
        {/* Digital Business Card */}
        <article className="dev-compare__card dev-vcard">
          <span className="skill-tree__eyebrow">DIGITAL BUSINESS CARD</span>
          <div className="dev-vcard__top">
            <img src="/sajeesh-about.webp" alt="Sajeesh Alexandar" width="64" height="64" />
            <div>
              <h4>{portfolioKnowledge.personal.name}</h4>
              <p>Full Stack Developer | Python | Django | React</p>
            </div>
          </div>
          <ul className="dev-vcard__links">
            <li><i className="fa-solid fa-envelope" aria-hidden="true" /> {portfolioKnowledge.contact.email}</li>
            <li><i className="fa-brands fa-github" aria-hidden="true" /> github.com/Sajeeshalexandar</li>
            <li><i className="fa-brands fa-linkedin" aria-hidden="true" /> linkedin.com/in/sajeeshalexandar</li>
          </ul>
          <div className="dev-vcard__qr-row">
            <img src={qrSrc} alt={`QR code linking to ${portfolioUrl}`} width="110" height="110" loading="lazy" />
            <div>
              <button type="button" className="btn liquid-btn" onClick={downloadVCard}>
                <i className="fa-solid fa-address-card" aria-hidden="true" /> Download vCard (.vcf)
              </button>
              <p className="resume-analyzer__muted" style={{ marginTop: '0.8rem' }}>
                Scan QR to open {portfolioUrl}
              </p>
            </div>
          </div>
        </article>

        {/* Visitor Feedback */}
        <article className="dev-compare__card">
          <span className="skill-tree__eyebrow">VISITOR FEEDBACK (MODERATED)</span>
          <h4>Share Feedback</h4>
          <form className="dev-feedback-form" onSubmit={submitFeedback}>
            <input
              type="text"
              name="website"
              value={fb.website}
              onChange={(e) => setFb((p) => ({ ...p, website: e.target.value }))}
              tabIndex={-1}
              autoComplete="off"
              className="contact-honeypot"
              aria-hidden="true"
            />
            <label>
              Overall Experience
              <select value={fb.experience} onChange={(e) => setFb((p) => ({ ...p, experience: e.target.value }))}>
                <option>Great</option>
                <option>Good</option>
                <option>Needs Improvement</option>
              </select>
            </label>
            <label>
              Favourite Project
              <select value={fb.favouriteProject} onChange={(e) => setFb((p) => ({ ...p, favouriteProject: e.target.value }))}>
                {projects.map((p) => <option key={p.title}>{p.title}</option>)}
              </select>
            </label>
            <label>
              Suggestions
              <textarea
                rows={3}
                required
                placeholder="Share your thoughts or suggestions..."
                value={fb.suggestions}
                onChange={(e) => setFb((p) => ({ ...p, suggestions: e.target.value }))}
              />
            </label>
            <label>
              Optional Contact (Name / Email)
              <input
                type="text"
                placeholder="Optional"
                value={fb.contact}
                onChange={(e) => setFb((p) => ({ ...p, contact: e.target.value }))}
              />
            </label>
            <button type="submit" className="btn liquid-btn" disabled={sending}>
              {sending ? 'Submitting...' : 'Submit Feedback'}
            </button>
            {fbStatus && (
              <p className={fbStatus.ok ? 'dev-fb-ok' : 'dev-fb-err'} role="status">
                {fbStatus.text}
              </p>
            )}
          </form>
        </article>
      </div>

      {/* Live Browser Performance Dashboard */}
      <article className="dev-compare__card" style={{ marginTop: '2rem' }}>
        <span className="skill-tree__eyebrow">LIVE BROWSER TELEMETRY // REAL MEASUREMENTS ONLY</span>
        <h4>Website Performance Snapshot</h4>
        <p className="dev-arch__note">
          Measured directly from this browser session via <code>window.performance</code>. No fabricated Lighthouse scores are shown.
        </p>
        {perfMetrics ? (
          <div className="dev-perf-grid">
            <div><span>DOM Ready</span><strong>{perfMetrics.domReadyMs} ms</strong></div>
            <div><span>Page Load</span><strong>{perfMetrics.loadMs} ms</strong></div>
            <div><span>Protocol</span><strong>{perfMetrics.protocol}</strong></div>
            {perfMetrics.cores && <div><span>CPU Threads</span><strong>{perfMetrics.cores}</strong></div>}
          </div>
        ) : (
          <p className="resume-analyzer__muted">Navigation timing API unavailable in this environment.</p>
        )}
      </article>
    </div>
  );
}
