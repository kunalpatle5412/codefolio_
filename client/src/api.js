async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(path, {
    method,
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  me: () => request('/api/auth/me'),
  register: (body) => request('/api/auth/register', { method: 'POST', body }),
  login: (body) => request('/api/auth/login', { method: 'POST', body }),
  logout: () => request('/api/auth/logout', { method: 'POST', body: {} }),
  save: (body) => request('/api/me', { method: 'PUT', body }),
  publish: () => request('/api/me/publish', { method: 'POST', body: {} }),
  unpublish: () => request('/api/me/unpublish', { method: 'POST', body: {} }),
  plan: (enabled) => request('/api/me/plan', { method: 'POST', body: { enabled } }),
  setDomain: (host) => request('/api/me/domain', { method: 'PUT', body: { host } }),
  verifyDomain: (token) => request('/api/me/domain/verify', { method: 'POST', body: { token } }),
  clearDomain: () => request('/api/me/domain', { method: 'DELETE' }),
  portfolio: (username) => request(`/api/public/${encodeURIComponent(username)}`),
  simulatedHost: (host) => request(`/api/public/host/${encodeURIComponent(host)}`),
  contact: (username, body) => request(`/api/public/${encodeURIComponent(username)}/contact`, { method: 'POST', body }),
};
