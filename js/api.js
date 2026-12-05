/**
 * API Client for the PostgreSQL-backed Vercel Serverless API (/api/portal).
 */
window.PortalAPI = (function () {
  function getApiUrl() {
    const explicit = (window.PORTAL_CONFIG.API_URL || '').trim();
    if (explicit) return explicit;
    if (typeof window.location === 'object') {
      const p = window.location.pathname || '/';
      return p === '/test' || p.startsWith('/test/')
        ? '/test/api/portal'
        : '/api/portal';
    }
    return '/api/portal';
  }

  async function request(action, payload = {}) {
    const response = await fetch(getApiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ action }, payload)),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from server`);
    }

    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch (_) {
      throw new Error('Invalid JSON returned from /api/portal.');
    }
  }

  return {
    getApiUrl,
    request,
  };
})();
