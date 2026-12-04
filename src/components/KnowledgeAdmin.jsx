import { useMemo, useState } from 'react';
import './knowledgeAdmin.css';

const emptyStats = {
  visited: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  failed: 0,
};

export default function KnowledgeAdmin() {
  const [password, setPassword] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState('website');
  const [maxPages, setMaxPages] = useState(5);
  const [pages, setPages] = useState([]);
  const [failures, setFailures] = useState([]);
  const [discoveredLinks, setDiscoveredLinks] = useState([]);
  const [approved, setApproved] = useState([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const stats = useMemo(() => ({
    ...emptyStats,
    pending: pages.filter((page) => page.metadata.approvalStatus === 'pending').length,
    approved: approved.length,
    failed: failures.length,
  }), [pages, approved, failures]);

  const login = (event) => {
    event.preventDefault();
    if (!password.trim()) {
      setStatus('Enter the owner password.');
      return;
    }
    setAuthorized(true);
    setStatus('');
  };

  const extract = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus('Extracting public source…');
    try {
      const response = await fetch('/api/knowledge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${password}`,
        },
        body: JSON.stringify({ url: url.trim(), platform, maxPages }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error || 'Extraction failed.');

      setPages(payload.pages.map((page) => ({
        ...page,
        source: { ...page.source, platform },
      })));
      setFailures(payload.failures || []);
      setDiscoveredLinks(payload.discoveredLinks || []);
      setStatus(`Extracted ${payload.pages.length} page${payload.pages.length === 1 ? '' : 's'}. Review before approval.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Extraction failed.');
    } finally {
      setBusy(false);
    }
  };

  const setApproval = (contentUrl, decision) => {
    const updatedPage = pages.find((page) => page.content.contentUrl === contentUrl);
    if (!updatedPage) return;
    const nextPage = {
      ...updatedPage,
      metadata: {
        ...updatedPage.metadata,
        approvalStatus: decision,
        verificationStatus: decision === 'approved' ? 'owner-approved' : 'rejected',
      },
    };
    setPages((current) => current.map((page) => (
      page.content.contentUrl === contentUrl ? nextPage : page
    )));
    if (decision === 'approved') {
      setApproved((current) => [
        ...current.filter((page) => page.content.contentUrl !== contentUrl),
        nextPage,
      ]);
    } else {
      setApproved((current) => current.filter((page) => page.content.contentUrl !== contentUrl));
    }
  };

  const approveAll = () => {
    const approvedPages = pages
      .filter((page) => page.metadata.approvalStatus === 'pending')
      .map((page) => ({
        ...page,
        metadata: { ...page.metadata, approvalStatus: 'approved', verificationStatus: 'owner-approved' },
      }));
    setPages((current) => current.map((page) => (
      page.metadata.approvalStatus === 'pending'
        ? { ...page, metadata: { ...page.metadata, approvalStatus: 'approved', verificationStatus: 'owner-approved' } }
        : page
    )));
    setApproved((current) => {
      const combined = [...current, ...approvedPages];
      return combined.filter((page, index, array) => (
        array.findIndex((item) => item.content.contentUrl === page.content.contentUrl) === index
      ));
    });
  };

  const exportKnowledge = () => {
    const blob = new Blob([JSON.stringify({ approvedKnowledge: approved }, null, 2)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = 'approvedKnowledge.json';
    anchor.click();
    URL.revokeObjectURL(downloadUrl);
  };

  if (!authorized) {
    return (
      <main className="knowledge-admin knowledge-admin--login">
        <form className="knowledge-admin__panel" onSubmit={login}>
          <span className="knowledge-admin__eyebrow">PRIVATE // ZEE KNOWLEDGE CONTROL</span>
          <h1>Owner access</h1>
          <label htmlFor="owner-password">Owner password</label>
          <input
            id="owner-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
          />
          <button type="submit">Unlock dashboard</button>
          {status && <p role="alert">{status}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="knowledge-admin">
      <header className="knowledge-admin__header">
        <div>
          <span className="knowledge-admin__eyebrow">PRIVATE // ZEE KNOWLEDGE CONTROL</span>
          <h1>Public knowledge ingestion</h1>
        </div>
        <button type="button" onClick={() => setAuthorized(false)}>Lock dashboard</button>
      </header>

      <section className="knowledge-admin__stats" aria-label="Knowledge statistics">
        {Object.entries(stats).map(([label, value]) => (
          <article key={label}><span>{label}</span><strong>{value}</strong></article>
        ))}
      </section>

      <section className="knowledge-admin__panel">
        <h2>Add public source</h2>
        <form className="knowledge-admin__source-form" onSubmit={extract}>
          <label htmlFor="source-url">Public URL</label>
          <input
            id="source-url"
            type="url"
            placeholder="https://github.com/Sajeeshalexandar"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            required
          />
          <label htmlFor="source-platform">Platform</label>
          <select id="source-platform" value={platform} onChange={(event) => setPlatform(event.target.value)}>
            <option value="website">Website</option>
            <option value="github">GitHub</option>
            <option value="linkedin">LinkedIn</option>
            <option value="instagram">Instagram</option>
            <option value="youtube">YouTube</option>
            <option value="blog">Blog</option>
          </select>
          <label htmlFor="page-limit">Maximum same-domain pages</label>
          <input
            id="page-limit"
            type="number"
            min="1"
            max="12"
            value={maxPages}
            onChange={(event) => setMaxPages(Number(event.target.value))}
          />
          <button type="submit" disabled={busy}>{busy ? 'Extracting…' : 'Discover and extract'}</button>
        </form>
        {status && <p className="knowledge-admin__status" role="status">{status}</p>}
      </section>

      {pages.length > 0 && (
        <section className="knowledge-admin__review">
          <div className="knowledge-admin__section-heading">
            <h2>Review extracted content</h2>
            <button type="button" onClick={approveAll}>Approve pending</button>
          </div>
          {pages.map((page) => (
            <article className="knowledge-admin__page" key={page.content.contentUrl}>
              <div>
                <span className={`knowledge-admin__badge knowledge-admin__badge--${page.metadata.approvalStatus}`}>
                  {page.metadata.approvalStatus}
                </span>
                <h3>{page.content.title || 'Untitled page'}</h3>
                <a href={page.content.contentUrl} target="_blank" rel="noopener noreferrer">{page.content.contentUrl}</a>
              </div>
              <p>{page.content.description || page.content.body.slice(0, 600)}</p>
              <details>
                <summary>Extracted text</summary>
                <pre>{page.content.body}</pre>
              </details>
              <div className="knowledge-admin__actions">
                <button type="button" onClick={() => setApproval(page.content.contentUrl, 'approved')}>Approve</button>
                <button type="button" onClick={() => setApproval(page.content.contentUrl, 'rejected')}>Reject</button>
              </div>
            </article>
          ))}
        </section>
      )}

      {(discoveredLinks.length > 0 || failures.length > 0) && (
        <section className="knowledge-admin__lists">
          {discoveredLinks.length > 0 && (
            <article>
              <h2>Discovered links</h2>
              {discoveredLinks.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label || link.href}</a>
              ))}
            </article>
          )}
          {failures.length > 0 && (
            <article>
              <h2>Failed extractions</h2>
              {failures.map((failure) => (
                <p key={`${failure.url}-${failure.reason}`}><strong>{failure.url}</strong>: {failure.reason}</p>
              ))}
            </article>
          )}
        </section>
      )}

      {approved.length > 0 && (
        <section className="knowledge-admin__export">
          <h2>{approved.length} approved item(s)</h2>
          <button type="button" onClick={exportKnowledge}>Export approvedKnowledge.json</button>
        </section>
      )}
    </main>
  );
}
