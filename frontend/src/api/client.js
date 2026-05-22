const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.detail || data?.message || `Request failed: ${res.status}`;
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }
  return data;
}

export const api = {
  // Applications
  listApplications: (status) =>
    request(`/applications${status ? `?status=${encodeURIComponent(status)}` : ''}`),

  getApplication: (id) => request(`/applications/${id}`),

  createApplication: (payload) =>
    request('/applications', { method: 'POST', body: JSON.stringify(payload) }),

  updateApplication: (id, payload) =>
    request(`/applications/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Workflow 
  submitApplication: (id) =>
    request(`/applications/${id}/submit`, { method: 'POST' }),

  startReview: (id) =>
    request(`/applications/${id}/start-review`, { method: 'POST' }),

  recordDecision: (id, decision, comment) =>
    request(`/applications/${id}/decide`, {
      method: 'POST',
      body: JSON.stringify({ decision, comment }),
    }),
};
