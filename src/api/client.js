import { addSentryBreadcrumb, captureClientError } from '../utils/sentry';

const PROD_API_URL = 'https://nexis-social-platform.onrender.com';
const TOKEN_STORAGE_KEY = 'nexis_android_access_token';

export function getStoredAccessToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAccessToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getApiBaseUrl() {
  const envUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  if (typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.()) {
    return PROD_API_URL;
  }
  return PROD_API_URL;
}

export function resolveApiUrl(path) {
  if (!path || /^https?:\/\//i.test(path)) return path;
  const base = getApiBaseUrl();
  return base ? `${base}${path.startsWith('/') ? '' : '/'}${path}` : path;
}

let refreshPromise = null;

async function tryRefreshToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(resolveApiUrl('/api/auth/refresh'), {
      method: 'POST',
      credentials: 'include',
    })
      .then(async (res) => {
        if (!res.ok) return false;
        const data = await res.json().catch(() => ({}));
        if (data?.accessToken) setStoredAccessToken(data.accessToken);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiFetch(path, options = {}, retry = true) {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers.has('Content-Type') && options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getStoredAccessToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const method = (options.method || 'GET').toUpperCase();
  let res;
  try {
    res = await fetch(resolveApiUrl(path), {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch (netErr) {
    captureClientError(netErr, { route: `${method} ${path}`, statusCode: 0, level: 'error' });
    throw netErr;
  }

  addSentryBreadcrumb('http', `${method} ${path}`, { status: res.status }, res.ok ? 'info' : 'warning');

  if (res.status === 401 && retry && !path.startsWith('/api/auth/refresh') && !path.startsWith('/api/auth/login')) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      return apiFetch(path, options, false);
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    if (res.status >= 500) {
      captureClientError(err, { route: `${method} ${path}`, statusCode: res.status, level: 'error' });
    }
    throw err;
  }

  if (data?.accessToken) {
    setStoredAccessToken(data.accessToken);
  }
  if (path === '/api/auth/logout') {
    setStoredAccessToken('');
  }

  return data;
}
