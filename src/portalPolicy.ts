import { WEBSITE_URL } from './api';

export const PORTAL_ORIGIN = new URL(WEBSITE_URL).origin;
export const ENTRY_URL = `${PORTAL_ORIGIN}/mobile-entry`;
export function isFirstParty(url: string) {
  try { return new URL(url).origin === PORTAL_ORIGIN; } catch { return false; }
}
export function isEntryPage(url: string) {
  try { const parsed = new URL(url); return parsed.origin === PORTAL_ORIGIN && parsed.pathname === '/mobile-entry'; } catch { return false; }
}
export function portalUrl(path: string) {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) throw new Error('Invalid portal path');
  const url = new URL(path, PORTAL_ORIGIN);
  if (url.origin !== PORTAL_ORIGIN) throw new Error('Invalid portal origin');
  return url.toString();
}
export function bootstrapScript(token: string, email: string, path: string, progress: Record<string, string> = {}) {
  portalUrl(path);
  const payload = JSON.stringify({ token, email, path, progress });
  return `if (window.location.origin === ${JSON.stringify(PORTAL_ORIGIN)} && window.location.pathname === '/mobile-entry' && typeof window.receiveMobileSession === 'function') { window.receiveMobileSession(${payload}); } true;`;
}
