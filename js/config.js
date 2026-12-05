/**
 * Synexa Solutions Assessment Portal Configuration
 *
 * USE_DATABASE: true uses the built-in PostgreSQL API (/api/portal) on Vercel.
 * Leave API_URL empty ('') to auto-resolve '/test/api/portal' or '/api/portal'.
 */
window.PORTAL_CONFIG = {
  USE_DATABASE: true,
  API_URL: '',
  GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbwcpbw16SYPLBAfGYOSA9AvxtrsBF3DrolsY1dYzp7cVOrTLd1stOBchxqCle-CMXOgzg/exec',
  DEFAULT_TITLE: 'Synexa Solutions | Technical, Logical Aptitude & Workplace Mindset Assessment',
  STORAGE_PREFIX: 'synexa_portal_v4_',
};
