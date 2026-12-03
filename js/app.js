/**
 * Main Application Bootstrap & View Router
 */
window.PortalApp = (function () {
  const VIEWS = [
    'view-login',
    'view-instructions',
    'view-exam',
    'view-submitted',
    'view-admin',
  ];

  function showView(viewId) {
    VIEWS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', id !== viewId);
    });

    const isAdmin = viewId === 'view-admin';
    const isExam = viewId === 'view-exam';
    document.body.classList.toggle('exam-active', isExam);
    document.getElementById('nav-admin-btn').classList.toggle('hidden', isAdmin || isExam);
    document.getElementById('nav-candidate-btn').classList.toggle('hidden', !isAdmin);
    const siteLink = document.getElementById('company-site-link');
    const footer = document.getElementById('company-footer');
    if (siteLink) siteLink.classList.toggle('hidden', isExam);
    if (footer) footer.classList.toggle('hidden', isExam);
  }

  function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast${type === 'error' ? ' toast-error' : type === 'success' ? ' toast-success' : type === 'warn' ? ' toast-warn' : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3800);
  }

  function updateConnectionBadge() {
    const badge = document.getElementById('connection-badge');
    const hint = document.getElementById('demo-hint-box');
    const isDemo = window.PortalAPI.isDemoMode();

    if (isDemo) {
      badge.textContent = 'Local Demo Mode';
      badge.className = 'badge badge-demo';
      if (hint) hint.classList.remove('hidden');
    } else {
      badge.textContent = 'Google Apps Script Live';
      badge.className = 'badge badge-live';
      if (hint) hint.classList.add('hidden');
    }
  }

  async function refreshPublicConfig() {
    try {
      const res = await window.PortalAPI.request('getPublicConfig');
      if (!res.ok) return;
      const cfg = res.config || {};
      document.getElementById('brand-title').textContent =
        cfg.examTitle || window.PORTAL_CONFIG.DEFAULT_TITLE;
      document.title = cfg.examTitle || window.PORTAL_CONFIG.DEFAULT_TITLE;
      document.getElementById('overview-duration').textContent = `${
        cfg.durationMinutes || 60
      } mins`;
      document.getElementById('overview-questions').textContent = String(
        res.questionCount ?? '—'
      );
      document.getElementById('overview-marks').textContent = String(
        res.totalMarks ?? '—'
      );
    } catch (err) {
      toast('Could not load exam configuration: ' + err.message, 'error');
    }
  }

  const THEME_KEY = 'synexa_portal_theme';

  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem(THEME_KEY, resolved);
    } catch (_) {}

    const icon = document.getElementById('theme-toggle-icon');
    const label = document.getElementById('theme-toggle-label');
    if (icon) icon.textContent = resolved === 'light' ? '🌙' : '☀️';
    if (label) label.textContent = resolved === 'light' ? 'Dark' : 'Light';
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'light' ? 'dark' : 'light');
  }

  async function init() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(currentTheme);

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
    }

    window.PortalProctor.bindUI();
    window.PortalExam.bindUI();
    window.PortalAdmin.bindUI();

    document
      .getElementById('nav-admin-btn')
      .addEventListener('click', () => {
        showView('view-admin');
      });

    document
      .getElementById('nav-candidate-btn')
      .addEventListener('click', () => {
        showView('view-login');
      });

    updateConnectionBadge();
    await refreshPublicConfig();

    if (window.location.hash === '#admin') {
      showView('view-admin');
    } else {
      showView('view-login');
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    showView,
    toast,
    updateConnectionBadge,
    refreshPublicConfig,
  };
})();
