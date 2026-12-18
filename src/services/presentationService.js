const request = async (url, options = {}) => {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || 'Request failed');
  return response.status === 204 ? null : response.json();
};

export const presentationService = {
  list: () => request('/api/presentations'),
  create: (presentation) => request('/api/presentations', { method: 'POST', body: JSON.stringify(presentation) }),
  update: (id, presentation) => request(`/api/presentations/${id}`, { method: 'PUT', body: JSON.stringify(presentation) }),
  remove: (id) => request(`/api/presentations/${id}`, { method: 'DELETE' }),
  generate: (payload) => request('/api/presentations/generate', { method: 'POST', body: JSON.stringify(payload) })
};
