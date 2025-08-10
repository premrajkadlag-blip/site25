/* FILE: script.js
   Minimal, robust theme toggle + helpers.
   - Single source of truth: document.documentElement.dataset.theme
   - Persists theme to localStorage ('site-theme')
   - Respects prefers-color-scheme on first load
   - Keyboard accessible toggle (Space/Enter)
   - Cross-tab sync via storage event
   - Hero image reveal handler and footer year injection
*/

/* Immediately invoked to minimize global scope pollution */
(function () {
  const THEME_KEY = 'site-theme';
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');

  // Read stored theme safely (try/catch for privacy modes)
  function readStoredTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function writeStoredTheme(val) {
    try { localStorage.setItem(THEME_KEY, val); } catch (e) { /* ignore */ }
  }

  // Apply theme to document
  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.setAttribute('data-theme', 'light');
    }
    // update toggle accessible state if it exists
    if (toggle) {
      toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      if (!toggle.hasAttribute('role')) toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
    }
  }

  // Initialize theme: stored > OS preference > default light
  (function initTheme() {
    const stored = readStoredTheme();
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored || (prefersDark ? 'dark' : 'light');
    applyTheme(initial);
  })();

  // Toggle UI handlers
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      writeStoredTheme(next);
    });

    // Keyboard support
    toggle.addEventListener('keydown', (ev) => {
      if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        toggle.click();
      }
    });
  }

  // Cross-tab sync
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY) {
      const val = e.newValue || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      applyTheme(val);
    }
  });

  // Hero image reveal: remove blur placeholder on image load
  (function heroImageHandler() {
    const img = document.getElementById('hero-photo');
    if (!img) return;
    if (img.complete) {
      img.classList.add('loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('loaded'));
      img.addEventListener('error', () => img.classList.add('loaded'));
    }
  })();

  // Footer year
  (function setFooterYear() {
    const el = document.getElementById('yr');
    if (el) el.textContent = new Date().getFullYear();
  })();

})();
