import { useEffect, useMemo, useState } from 'react';
import { portfolioKnowledge, projects as staticProjects } from '../data/portfolioKnowledge';

const GITHUB_USER = 'Sajeeshalexandar';
const CACHE_KEY = 'portfolio_github_repos_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

export default function GitHubRepos() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState('All');

  useEffect(() => {
    let cancelled = false;

    async function loadRepos() {
      try {
        const cachedRaw = localStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (Date.now() - cached.timestamp < CACHE_TTL_MS && Array.isArray(cached.data)) {
            if (!cancelled) {
              setRepos(cached.data);
              setLoading(false);
            }
            return;
          }
        }
      } catch {
        // ignore storage errors
      }

      try {
        const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!res.ok) {
          throw new Error(res.status === 403 ? 'GitHub API rate limit reached. Showing verified static project links.' : `GitHub API returned ${res.status}`);
        }
        const data = await res.json();
        const publicRepos = (Array.isArray(data) ? data : [])
          .filter((r) => !r.fork)
          .map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description || 'Public repository on GitHub.',
            language: r.language || 'Other',
            stars: r.stargazers_count || 0,
            forks: r.forks_count || 0,
            updatedAt: r.updated_at,
            url: r.html_url,
            homepage: r.homepage || '',
          }));

        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: publicRepos }));
        } catch {
          // ignore
        }

        if (!cancelled) {
          setRepos(publicRepos);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to reach GitHub API.');
          setRepos(
            staticProjects
              .map((p, idx) => {
                const gh = p.links.find((l) => l.label === 'GitHub');
                const live = p.links.find((l) => l.label === 'Live Demo');
                return {
                  id: `static-${idx}`,
                  name: p.title,
                  description: p.desc,
                  language: p.tags[0] || 'Web',
                  stars: 0,
                  forks: 0,
                  updatedAt: null,
                  url: gh?.href || portfolioKnowledge.contact.github,
                  homepage: live?.href || '',
                };
              })
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRepos();
    return () => { cancelled = true; };
  }, []);

  const languages = useMemo(() => {
    const set = new Set(['All']);
    repos.forEach((r) => { if (r.language) set.add(r.language); });
    return Array.from(set);
  }, [repos]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos.filter((r) => {
      const matchesLang = langFilter === 'All' || r.language === langFilter;
      const matchesQuery = !q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
      return matchesLang && matchesQuery;
    });
  }, [repos, query, langFilter]);

  return (
    <div className="github-panel glass-panel-3d" role="region" aria-label="Public GitHub Repositories">
      <div className="github-panel__header">
        <div>
          <span className="github-panel__eyebrow">LIVE GITHUB // @{GITHUB_USER}</span>
          <h3>Public Repositories</h3>
          <p>{portfolioKnowledge.publicProfiles.githubBio}</p>
        </div>
        <a
          href={portfolioKnowledge.contact.github}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--ghost liquid-btn"
        >
          <i className="fa-brands fa-github" aria-hidden="true" />
          Open GitHub Profile
        </a>
      </div>

      <div className="github-panel__controls">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search repositories..."
          aria-label="Search GitHub repositories"
        />
        <div className="github-panel__langs">
          {languages.map((lang) => (
            <button
              key={lang}
              type="button"
              className={`timeline-filter-btn${langFilter === lang ? ' is-active' : ''}`}
              onClick={() => setLangFilter(lang)}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="github-panel__notice" role="status">{error}</p>}

      {loading ? (
        <div className="github-panel__loading" role="status">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" /> Loading public repositories…
        </div>
      ) : (
        <div className="github-panel__grid">
          {filtered.map((repo) => (
            <article key={repo.id} className="github-repo-card">
              <div className="github-repo-card__top">
                <h4>
                  <a href={repo.url} target="_blank" rel="noopener noreferrer">
                    <i className="fa-regular fa-folder-open" aria-hidden="true" />
                    {repo.name}
                  </a>
                </h4>
                <span className="github-repo-card__lang">{repo.language}</span>
              </div>
              <p>{repo.description}</p>
              <div className="github-repo-card__meta">
                <span><i className="fa-regular fa-star" aria-hidden="true" /> {repo.stars}</span>
                <span><i className="fa-solid fa-code-fork" aria-hidden="true" /> {repo.forks}</span>
                {repo.updatedAt && (
                  <span>Updated {new Date(repo.updatedAt).toLocaleDateString()}</span>
                )}
                {repo.homepage && (
                  <a href={repo.homepage} target="_blank" rel="noopener noreferrer" className="github-repo-card__live">
                    Live <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <p className="github-panel__empty">No repositories match your filter.</p>
          )}
        </div>
      )}
    </div>
  );
}
