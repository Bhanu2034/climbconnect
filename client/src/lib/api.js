const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'Request failed');
  return payload.data;
}

export const api = {
  riders: () => request('/riders'),
  dashboard: (id) => request(`/riders/${id}/dashboard`),
  routes: () => request('/routes'),
  route: (id) => request(`/routes/${id}`),
  leaderboard: (id) => request(`/segments/${id}/leaderboard`),
  stats: () => request('/stats')
};
