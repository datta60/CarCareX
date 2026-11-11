/* ==========================================================================
   CarCareX API Client Adapter
   ========================================================================== */

// Determine API base URL: Use VITE_API_URL in production if configured,
// otherwise default to '/api' to leverage Vite's local dev proxy.
const rawApiUrl = import.meta.env.VITE_API_URL;
const API_BASE = rawApiUrl
  ? `${rawApiUrl.replace(/\/+$/, '')}/api`
  : '/api';

export const API = {
  // Save credentials
  setSession: (token, user) => {
    localStorage.setItem('carcarex_token', token);
    localStorage.setItem('carcarex_user', JSON.stringify(user));
  },

  // Clear credentials
  clearSession: () => {
    localStorage.removeItem('carcarex_token');
    localStorage.removeItem('carcarex_user');
  },

  // Retrieve JWT token
  getToken: () => {
    return localStorage.getItem('carcarex_token');
  },

  // Retrieve user payload
  getUser: () => {
    const userStr = localStorage.getItem('carcarex_user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  // Generic request handler
  request: async (endpoint, method = 'GET', data = null) => {
    const token = API.getToken();
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      method,
      headers,
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, config);
      const resData = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401) {
          API.clearSession();
          window.dispatchEvent(new CustomEvent('auth-expired'));
        }
        throw new Error(resData.message || `Request failed with status ${response.status}`);
      }

      return resData;
    } catch (error) {
      console.error(`API Error on ${method} ${endpoint}:`, error);
      throw error;
    }
  },

  get: (endpoint) => API.request(endpoint, 'GET'),
  post: (endpoint, data) => API.request(endpoint, 'POST', data),
  put: (endpoint, data) => API.request(endpoint, 'PUT', data),
  delete: (endpoint) => API.request(endpoint, 'DELETE'),
};

export default API;
