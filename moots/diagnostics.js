/* Local diagnostics for Profile Studio. Logs stay in this browser. */
(() => {
  const storageKey = 'profile-studio-diagnostics-v1';
  const maxEntries = 120;
  let entries = [];
  try { entries = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { entries = []; }

  function safeDetails(details) {
    try { return JSON.parse(JSON.stringify(details)); }
    catch { return { note: 'Details could not be serialized.' }; }
  }

  function log(event, details = {}) {
    entries.push({ time: new Date().toISOString(), event, details: safeDetails(details) });
    if (entries.length > maxEntries) entries = entries.slice(-maxEntries);
    try { localStorage.setItem(storageKey, JSON.stringify(entries)); } catch { /* Storage may be disabled or full. */ }
  }

  function download() {
    const blob = new Blob([JSON.stringify({ app: 'Profile Studio', exportedAt: new Date().toISOString(), entries }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `profile-studio-log-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.profileStudioDiagnostics = { log, download };
  window.addEventListener('error', event => log('window-error', { message: event.message, file: event.filename, line: event.lineno, column: event.colno }));
  window.addEventListener('unhandledrejection', event => log('unhandled-rejection', { reason: String(event.reason?.stack || event.reason) }));
  window.addEventListener('DOMContentLoaded', () => {
    log('app-start', { url: location.pathname, viewport: { width: innerWidth, height: innerHeight }, userAgent: navigator.userAgent });
    document.querySelector('#downloadLogsBtn')?.addEventListener('click', download);
  }, { once: true });
})();
