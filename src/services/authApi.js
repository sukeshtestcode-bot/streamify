const TOKEN_KEY = 'streamallfy_auth_token_v7';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const authApi = {
  login: (identifier, password) =>
    apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  register: (payload) =>
    apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest('/api/auth/me'),
  updateMe: (payload) =>
    apiRequest('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  changePassword: (currentPassword, newPassword) =>
    apiRequest('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

export const adminApi = {
  listUsers: () => apiRequest('/api/admin/users'),
  createUser: (payload) =>
    apiRequest('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateUser: (id, payload) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  resetPassword: (id, payload) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}/reset-password`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  sendEmail: (id, payload) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}/email`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  sendSms: (id, payload) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}/sms`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMessaging: () => apiRequest('/api/admin/messaging'),
  saveMessaging: (payload) =>
    apiRequest('/api/admin/messaging', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  provisionEthereal: () =>
    apiRequest('/api/admin/messaging/provision-ethereal', {
      method: 'POST',
    }),
  verifySmtp: () =>
    apiRequest('/api/admin/messaging/verify', {
      method: 'POST',
    }),
};
