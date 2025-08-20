import axios from 'axios';
import type { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token and tenant context
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        const tenantId = localStorage.getItem('tenantId');
        if (tenantId) {
          config.headers['X-Tenant-ID'] = tenantId;
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('tenantId');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    tenantSubdomain?: string;
  }) {
    const response = await this.api.post('/auth/register', userData);
    return response.data;
  }

  async createTenant(tenantData: {
    tenant: { name: string; subdomain: string };
    admin: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
    };
  }) {
    const response = await this.api.post('/auth/create-tenant', tenantData);
    return response.data;
  }

  async getProfile() {
    const response = await this.api.get('/auth/profile');
    return response.data;
  }

  async logout() {
    const response = await this.api.post('/auth/logout');
    return response.data;
  }

  // Chat endpoints
  async sendMessage(message: string, metadata?: any) {
    const response = await this.api.post('/chat', {
      userMessage: message,
      metadata,
    });
    return response.data;
  }

  async getChatHistory(limit?: number) {
    const response = await this.api.get('/chat', {
      params: { limit },
    });
    return response.data;
  }

  async deleteChat(chatId: string) {
    const response = await this.api.delete(`/chat/${chatId}`);
    return response.data;
  }

  async getChatStats() {
    const response = await this.api.get('/chat/stats');
    return response.data;
  }

  // Tenant endpoints
  async getTenants() {
    const response = await this.api.get('/tenants');
    return response.data;
  }

  async getTenant(id: string) {
    const response = await this.api.get(`/tenants/${id}`);
    return response.data;
  }

  async updateTenant(id: string, data: any) {
    const response = await this.api.patch(`/tenants/${id}`, data);
    return response.data;
  }

  async updateTenantSettings(id: string, settings: any) {
    const response = await this.api.patch(`/tenants/${id}/settings`, settings);
    return response.data;
  }

  async updateSamlConfig(id: string, samlConfig: any) {
    const response = await this.api.patch(`/tenants/${id}/saml`, samlConfig);
    return response.data;
  }

  // User endpoints
  async getUsers() {
    const response = await this.api.get('/users');
    return response.data;
  }

  async getUser(id: string) {
    const response = await this.api.get(`/users/${id}`);
    return response.data;
  }

  async createUser(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }) {
    const response = await this.api.post('/users', userData);
    return response.data;
  }

  async updateUser(id: string, data: any) {
    const response = await this.api.patch(`/users/${id}`, data);
    return response.data;
  }

  async deleteUser(id: string) {
    const response = await this.api.delete(`/users/${id}`);
    return response.data;
  }

  async changePassword(id: string, passwordData: {
    currentPassword: string;
    newPassword: string;
  }) {
    const response = await this.api.post(`/users/${id}/change-password`, passwordData);
    return response.data;
  }

  async getUserStats() {
    const response = await this.api.get('/users/stats');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;