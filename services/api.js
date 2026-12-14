import axios from 'axios';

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

export const productService = {
  async getAll(params = {}) {
    const { data } = await apiClient.get('/products', { params });
    return data;
  },
  async getByIdOrSlug(idOrSlug) {
    const { data } = await apiClient.get(`/products/${idOrSlug}`);
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/products', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await apiClient.put(`/products/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/products/${id}`);
    return data;
  },
  async addReview(id, review) {
    const { data } = await apiClient.post(`/products/${id}/reviews`, review);
    return data;
  },
};

export const categoryService = {
  async getAll() {
    const { data } = await apiClient.get('/categories');
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/categories', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await apiClient.put(`/categories/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/categories/${id}`);
    return data;
  },
};

export const orderService = {
  async getAll(params = {}) {
    const { data } = await apiClient.get('/orders', { params });
    return data;
  },
  async getById(id) {
    const { data } = await apiClient.get(`/orders/${id}`);
    return data;
  },
  async createOrder(orderPayload) {
    const { data } = await apiClient.post('/orders', orderPayload);
    return data;
  },
  async updateStatus(orderId, status) {
    const { data } = await apiClient.put(`/orders/${orderId}`, { status });
    return data;
  },
  async remove(orderId) {
    const { data } = await apiClient.delete(`/orders/${orderId}`);
    return data;
  },
};

export const couponService = {
  async getAll() {
    const { data } = await apiClient.get('/coupons');
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/coupons', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await apiClient.put(`/coupons/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/coupons/${id}`);
    return data;
  },
};

export const customerService = {
  async getAll() {
    const { data } = await apiClient.get('/customers');
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/customers', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await apiClient.put(`/customers/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/customers/${id}`);
    return data;
  },
};

export const settingService = {
  async get() {
    const { data } = await apiClient.get('/settings');
    return data;
  },
  async update(payload) {
    const { data } = await apiClient.put('/settings', payload);
    return data;
  },
};

export const authService = {
  async login(credentials) {
    const { data } = await apiClient.post('/auth/login', credentials);
    return data;
  },
  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },
  async me() {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },
  async logout() {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },
  async getUser(idOrEmail) {
    const { data } = await apiClient.get(`/users/${encodeURIComponent(idOrEmail)}`);
    return data;
  },
  async updateUser(idOrEmail, payload) {
    const { data } = await apiClient.put(`/users/${encodeURIComponent(idOrEmail)}`, payload);
    return data;
  },
};

export const inquiryService = {
  async getAll() {
    const { data } = await apiClient.get('/inquiries');
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/inquiries', payload);
    return data;
  },
};

export const seedService = {
  async seedAll() {
    const { data } = await apiClient.post('/seed');
    return data;
  },
};
