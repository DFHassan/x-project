export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'member';
  tenantId: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  settings?: Record<string, any>;
  samlConfig?: Record<string, any>;
  isActive: boolean;
  createdAt: string;
}

export interface Chat {
  id: string;
  userMessage: string;
  aiResponse: string;
  userId: string;
  tenantId: string;
  metadata?: Record<string, any>;
  createdAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export interface AuthResponse {
  access_token: string;
  user: User;
  tenant: Tenant;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  tenantSubdomain?: string;
}

export interface CreateTenantData {
  tenant: {
    name: string;
    subdomain: string;
  };
  admin: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  };
}

export interface ChatMessage {
  id: string;
  message: string;
  isUser: boolean;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}