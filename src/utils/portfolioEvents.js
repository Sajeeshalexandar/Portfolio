export const PORTFOLIO_EVENTS = {
  OPEN_ZEE: 'portfolio:open-zee',
  OPEN_TERMINAL: 'portfolio:open-terminal',
  START_TOUR: 'portfolio:start-tour',
  THEME_CHANGE: 'portfolio:theme-change',
  OPEN_SEARCH: 'portfolio:open-search',
  OPEN_A11Y: 'portfolio:open-a11y',
  OPEN_STATION: 'portfolio:open-station',
  A11Y_CHANGE: 'portfolio:a11y-change',
};

export function openZeeAI(prompt = '') {
  window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.OPEN_ZEE, { detail: { prompt } }));
}

export function openDevTerminal() {
  window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.OPEN_TERMINAL));
}

export function openGlobalSearch() {
  window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.OPEN_SEARCH));
}

export function openA11ySimulator() {
  window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.OPEN_A11Y));
}

export function openExperienceStation(stationId = 'playground') {
  window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.OPEN_STATION, { detail: { stationId } }));
  document.getElementById('experience-center')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function startPortfolioTour(modeId = 'recruiter') {
  window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.START_TOUR, { detail: { modeId } }));
}

export function getSavedTheme() {
  try {
    const saved = localStorage.getItem('portfolio-theme');
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyPortfolioTheme(theme) {
  const next = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem('portfolio-theme', next);
  } catch {
    // ignore storage restriction
  }
  window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENTS.THEME_CHANGE, { detail: { theme: next } }));
  return next;
}
