const KEY = 'auth';

export function getAuth() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}
export function setAuth(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent('auth-changed', { detail: data }));
}
export function clearAuth() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent('auth-changed', { detail: null }));
}
export function authHeaders() {
  const a = getAuth();
  return a?.token ? { Authorization: `Bearer ${a.token}` } : {};
}
