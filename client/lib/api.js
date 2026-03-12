/**
 * API layer: all backend calls go through here.
 * - getToken/setToken: store auth token in localStorage.
 * - fetchApi: adds base URL, auth header, and parses JSON.
 * - api: grouped methods for auth, categories, products, cart, orders.
 */
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const AUTH_TOKEN_KEY = 'flipkart_clone_token';

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setToken(token) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
  else localStorage.removeItem(AUTH_TOKEN_KEY);
}

async function fetchApi(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

export const api = {
  auth: {
    login: (email, password) => fetchApi('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (name, email, password) => fetchApi('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
    me: () => fetchApi('/auth/me'),
    logout: () => fetchApi('/auth/logout', { method: 'POST' }),
  },
  categories: () => fetchApi('/categories'),
  products: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetchApi('/products' + (q ? '?' + q : ''));
  },
  product: (id) => fetchApi(`/products/${id}`),
  cart: {
    list: () => fetchApi('/cart'),
    add: (product_id, quantity = 1) => fetchApi('/cart', { method: 'POST', body: JSON.stringify({ product_id, quantity }) }),
    update: (id, quantity) => fetchApi(`/cart/${id}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
    remove: (id) => fetchApi(`/cart/${id}`, { method: 'DELETE' }),
  },
  wishlist: {
    list: () => fetchApi('/wishlist'),
    add: (product_id) => fetchApi('/wishlist', { method: 'POST', body: JSON.stringify({ product_id }) }),
    remove: (id) => fetchApi(`/wishlist/${id}`, { method: 'DELETE' }),
  },
  orders: {
    list: () => fetchApi('/orders'),
    get: (id) => fetchApi(`/orders/${id}`),
    create: (body) => fetchApi('/orders', { method: 'POST', body: JSON.stringify(body) }),
  },
};
