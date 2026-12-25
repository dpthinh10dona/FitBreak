import { API_BASE_URL } from './config';

let csrfRequest, refreshRequest;
let generation = 0;
let owner = '';

export function clearSession() {
  generation++;
  owner = '';
  localStorage.removeItem('user');
  sessionStorage.removeItem('fitbreak.access_token');
  for (const key of ['access_token', 'token']) {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
}

export function bindSession(id) {
  clearSession();
  owner = id;
  localStorage.setItem('user', JSON.stringify({ id }));
}

function csrf() {
  if (!csrfRequest) {
    csrfRequest = fetch(API_BASE_URL + '/session/csrf', {
      credentials: 'include', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(45000),
    }).then(async res => {
      if (!res.ok) throw new Error('auth_unavailable');
      return (await res.json()).csrf;
    }).catch(error => { csrfRequest = null; throw error; });
  }
  return csrfRequest;
}

async function send(url, config, retry = true) {
  const mutation = !['GET', 'HEAD'].includes(config.method || 'GET');
  if (mutation) config.headers.set('X-CSRF-Token', await csrf());
  const response = await fetch(url, config);
  if (mutation && retry && response.status === 403 &&
      (await response.clone().json().catch(() => ({}))).detail === 'csrf') {
    csrfRequest = null;
    return send(url, config, false);
  }
  return response;
}

export async function apiFetch(url, options = {}) {
  const { timeout, signal, ...request } = options;
  const endpoint = new URL(url, window.location.href);
  if (endpoint.origin !== new URL(API_BASE_URL).origin) throw new Error('Unexpected API origin');
  const longRequest = /\/(chatbot\/ask|food-suggest)$/.test(endpoint.pathname);
  const deadline = AbortSignal.timeout(timeout ?? (longRequest ? 65000 : 45000));
  const headers = new Headers(request.headers);
  if (owner) headers.set('X-Fitbreak-User', owner);
  const config = { ...request, headers, credentials: 'include', redirect: 'error',
    signal: signal ? AbortSignal.any([signal, deadline]) : deadline };
  const version = generation;
  const response = await send(url, config);
  if (response.status !== 401 || !localStorage.getItem('user') ||
      /^\/(auth\/|login|register|session\/(logout|refresh))/.test(endpoint.pathname)) return response;

  if (!refreshRequest) {
    const refresh = async () => {
      if (version !== generation) return false;
      const res = await send(API_BASE_URL + '/session/refresh', {
        method: 'POST', headers: new Headers(), credentials: 'include', signal: AbortSignal.timeout(15000),
      });
      if (!res.ok && res.status !== 401) throw new Error('auth_unavailable');
      return res.ok;
    };
    refreshRequest = (navigator.locks ? navigator.locks.request('fitbreak-session-refresh', refresh) : refresh())
      .finally(() => { refreshRequest = null; });
  }
  if (!await refreshRequest || version !== generation) return response;
  return send(url, config);
}

export async function account(path, body) {
  const response = await apiFetch(API_BASE_URL + path, body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  } : {});
  if (response.status === 429) throw new Error('rate_limit');
  const result = await response.json();
  if (!response.ok) throw new Error(typeof result.detail === 'string' ? result.detail : 'invalid_request');
  return result;
}
