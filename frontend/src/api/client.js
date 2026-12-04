/* ==========================================================================
   CarCareX API Client Adapter
   ========================================================================== */

// Determine API base URL: Use VITE_API_URL if configured.
// When running in production on Vercel or any non-localhost host without VITE_API_URL set,
// automatically fall back to the live Render backend URL so requests don't hit Vercel's SPA HTML rewrite.
const PRODUCTION_BACKEND_URL = 'https://carcarex-backend.onrender.com';

const resolveApiBase = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
    return `${envUrl.replace(/\/+$/, '')}/api`;
  }

  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    const host = window.location.hostname;
    const isLocalhost = host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';
    if (!isLocalhost) {
      return `${PRODUCTION_BACKEND_URL}/api`;
    }
  }

  return '/api';
};

const API_BASE = resolveApiBase();
const SWR_MEM_CACHE = new Map();

const getCacheScope = () => {
  try {
    const raw = localStorage.getItem('carcarex_user');
    if (!raw) return 'anon';
    const parsed = JSON.parse(raw);
    return String(parsed?.id || parsed?._id || 'anon');
  } catch {
    return 'anon';
  }
};

export const API = {
  getCached: (key) => {
    const scoped = `${getCacheScope()}:${key}`;
    if (SWR_MEM_CACHE.has(scoped)) return SWR_MEM_CACHE.get(scoped);
    try {
      const raw = sessionStorage.getItem(`ccx_swr_${scoped}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      SWR_MEM_CACHE.set(scoped, parsed);
      return parsed;
    } catch {
      return null;
    }
  },

  setCached: (key, value) => {
    const scoped = `${getCacheScope()}:${key}`;
    SWR_MEM_CACHE.set(scoped, value);
    try {
      sessionStorage.setItem(`ccx_swr_${scoped}`, JSON.stringify(value));
    } catch {}
  },

  // Save credentials
  setSession: (token, user) => {
    localStorage.setItem('carcarex_token', token);
    localStorage.setItem('carcarex_user', JSON.stringify(user));
  },

  // Clear credentials
  clearSession: () => {
    SWR_MEM_CACHE.clear();
    try {
      Object.keys(sessionStorage)
        .filter((k) => k.startsWith('ccx_swr_'))
        .forEach((k) => sessionStorage.removeItem(k));
    } catch {}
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
      const contentType = response.headers.get('content-type') || '';

      let resData;
      if (contentType.includes('application/json')) {
        resData = await response.json().catch(() => ({}));
      } else {
        const text = await response.text().catch(() => '');
        try {
          resData = JSON.parse(text);
        } catch {
          resData = { message: text || `HTTP ${response.status}` };
          if (contentType.includes('text/html') || text.trim().startsWith('<')) {
            throw new Error(`Endpoint ${endpoint} returned HTML instead of JSON. Ensure backend API connection.`);
          }
        }
      }

      if (!response.ok) {
        if (response.status === 401) {
          API.clearSession();
          window.dispatchEvent(new CustomEvent('auth-expired'));
        }
        const err = new Error(resData?.message || `Request failed with status ${response.status}`);
        err.status = response.status;
        err.data = resData;
        throw err;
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

  fetchBlob: async (endpoint) => {
    const token = API.getToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'GET',
      headers,
    });
    if (!response.ok) {
      if (response.status === 401) {
        API.clearSession();
        window.dispatchEvent(new CustomEvent('auth-expired'));
      }
      const errData = await response.json().catch(() => ({}));
      const err = new Error(errData?.message || `Download failed with status ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.blob();
  },
};

export default API;
