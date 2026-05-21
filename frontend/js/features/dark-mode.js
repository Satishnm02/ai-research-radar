const DarkMode = (() => {
  const KEY = 'rr_theme';

  function init() {
    const saved = localStorage.getItem(KEY) || 'dark';
    apply(saved);
  }

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(KEY, theme);
    // update toggle buttons if present
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.textContent = theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
    });
  }

  function toggle() {
    const current = localStorage.getItem(KEY) || 'dark';
    apply(current === 'dark' ? 'light' : 'dark');
  }

  return { init, toggle, apply };
})();

DarkMode.init();