import axios from 'axios';

/**
 * Production-ready Axios client configured for future Node.js / Express + MongoDB backend.
 * Set NEXT_PUBLIC_API_URL (e.g., http://localhost:5000/api) to switch from local persistence
 * to live backend REST endpoints seamlessly.
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = window.localStorage.getItem('mv_auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Service methods structured identically to standard Express + Mongoose REST controllers
 */
export const productService = {
  async getAll(params = {}) {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.get('/products', { params });
      return data;
    }
    return null; // Handled by StoreContext hydrated store when running standalone frontend
  },
  async getBySlug(slug) {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.get(`/products/${slug}`);
      return data;
    }
    return null;
  },
  async create(payload) {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.post('/products', payload);
      return data;
    }
    return payload;
  },
  async update(id, payload) {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.put(`/products/${id}`, payload);
      return data;
    }
    return { id, ...payload };
  },
  async remove(id) {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.delete(`/products/${id}`);
      return data;
    }
    return { deleted: id };
  },
};

export const orderService = {
  async createOrder(orderPayload) {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.post('/orders', orderPayload);
      return data;
    }
    return orderPayload;
  },
  async getMyOrders() {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.get('/orders/my-orders');
      return data;
    }
    return [];
  },
};

export const authService = {
  async login(credentials) {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.post('/auth/login', credentials);
      return data;
    }
    return credentials;
  },
  async register(userData) {
    if (process.env.NEXT_PUBLIC_API_URL) {
      const { data } = await apiClient.post('/auth/register', userData);
      return data;
    }
    return userData;
  },
};
