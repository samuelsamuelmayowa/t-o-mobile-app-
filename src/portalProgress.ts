export function progressKeys(email: string) {
  const normalized = email.trim().toLowerCase();
  return [`cp_progress_${normalized}`, `stock_options_progress_${normalized}`];
}
export function validProgress(email: string, key: unknown, value: unknown): key is string {
  if (typeof key !== 'string' || !progressKeys(email).includes(key)) return false;
  if (value === null) return true;
  if (typeof value !== 'string' || value.length > 2_000_000) return false;
  try { const parsed = JSON.parse(value); return !!parsed && typeof parsed === 'object' && !Array.isArray(parsed); } catch { return false; }
}
