const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

const request = async (path, options = {}) => {
  const { headers = {}, ...rest } = options;
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include', // Sends & receives secure HttpOnly JWT cookie
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const err = new Error(payload?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.details = payload?.details;
    throw err;
  }

  return payload;
};

export const checkHealth = () => request('/health');

export const registerUser = (data) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(data) });

export const loginUser = (data) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(data) });

export const logoutUser = () => request('/auth/logout', { method: 'POST' });

export const fetchCurrentUser = () => request('/auth/me');

export const updateProfile = (data) =>
  request('/auth/me', { method: 'PUT', body: JSON.stringify(data) });

export const changePassword = (data) =>
  request('/auth/change-password', { method: 'PUT', body: JSON.stringify(data) });

export const deleteAccount = (password) =>
  request('/auth/me', { method: 'DELETE', body: JSON.stringify({ password }) });

export const fetchAllUsers = () => request('/auth/users');

export const updateUserRole = (id, role) =>
  request(`/auth/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });

export const adminDeleteUser = (id) =>
  request(`/auth/users/${id}`, { method: 'DELETE' });
