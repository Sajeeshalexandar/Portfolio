export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-card glass-panel-3d">
        <span className="section-kicker">ERR_404 // ROUTE NOT FOUND</span>
        <h1>404</h1>
        <p>
          The requested coordinate does not exist in Sajeesh Alexandar&apos;s portfolio.
        </p>
        <div className="not-found-actions">
          <a href="/" className="btn liquid-btn">
            <i className="fa-solid fa-house" aria-hidden="true" /> Return to Portfolio
          </a>
          <a href="/#projects1" className="btn btn--ghost liquid-btn">
            Explore Projects
          </a>
        </div>
      </div>
    </main>
  );
}
