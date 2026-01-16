import { AuthResponse, LoginData, RegisterData, Note, CreateNoteData, UpdateNoteData } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';
console.log('API_BASE_URL', API_BASE_URL);
// 日志工具
const logger = {
  info: (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API Info] ${message}`, data || '');
    }
  },
  error: (message: string, error?: any) => {
    console.error(`[API Error] ${message}`, error || '');
  },
  warn: (message: string, data?: any) => {
    console.warn(`[API Warning] ${message}`, data || '');
  },
};

// API错误基类
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// 网络错误
export class NetworkError extends ApiError {
  constructor(message: string = '网络连接失败，请检查您的网络') {
    super(message, 0, 'NETWORK_ERROR');
    this.name = 'NetworkError';
  }
}

// 认证错误
export class AuthenticationError extends ApiError {
  constructor(message: string = '认证失败，请重新登录') {
    super(message, 401, 'AUTH_ERROR');
    this.name = 'AuthenticationError';
  }
}

// 处理401错误的函数
const handleUnauthorized = () => {
  logger.warn('Token expired or invalid, redirecting to login');

  // 清除localStorage中的认证信息
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  } catch (error) {
    logger.error('Failed to clear localStorage', error);
  }

  // 跳转到登录页
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
};

// 基础API请求函数
const apiRequest = async (url: string, options: RequestInit = {}) => {
  const startTime = Date.now();
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  logger.info(`Request: ${options.method || 'GET'} ${API_BASE_URL}${url}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });

    // 检查网络连接
    if (!response) {
      throw new NetworkError();
    }
  } catch (error: any) {
    // 检查是否是网络错误
    if (error instanceof TypeError && error.message.includes('fetch')) {
      logger.error('Network error', error);
      throw new NetworkError();
    }
    throw error;
  }

  // 解析响应数据
  let data: any;
  const contentType = response.headers.get('content-type');

  try {
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }
  } catch (error) {
    logger.warn('Failed to parse response body', error);
    data = null;
  }

  const duration = Date.now() - startTime;
  logger.info(`Response: ${response.status} (${duration}ms)`);

  // 处理401未授权错误（token失效）
  if (response.status === 401) {
    handleUnauthorized();
    throw new AuthenticationError(data?.error || 'Token已过期，请重新登录');
  }

  // 处理其他错误状态码
  if (!response.ok) {
    const errorMessage = data?.error || data?.message || '请求失败，请稍后重试';
    const errorCode = data?.code;

    logger.error(`API Error ${response.status}: ${errorMessage}`, {
      url,
      status: response.status,
      response: data
    });

    throw new ApiError(errorMessage, response.status, errorCode, data);
  }

  return data;
};

// 认证API
export const authApi = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    logger.info('User registration attempt', { username: data.username });
    const result = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    logger.info('User registration successful');
    return result;
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    logger.info('User login attempt', { username: data.username });
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    logger.info('User login successful');
    return result;
  },
};

// 用户API
export const usersApi = {
  getNotes: async (userId: string): Promise<Note[]> => {
    logger.info('Fetching notes for user', { userId });
    const result = await apiRequest(`/users/${userId}/notes`);
    logger.info(`Fetched ${result.length} notes for user ${userId}`);
    return result;
  },
};

// 笔记API
export const notesApi = {
  getAll: async (): Promise<Note[]> => {
    logger.info('Fetching all notes');
    const result = await apiRequest('/notes');
    logger.info(`Fetched ${result.length} notes`);
    return result;
  },

  getById: async (id: number): Promise<Note> => {
    logger.info('Fetching note by ID', { id });
    return apiRequest(`/notes/${id}`);
  },

  create: async (data: CreateNoteData): Promise<Note> => {
    logger.info('Creating new note', { title: data.title });
    const result = await apiRequest('/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    logger.info('Note created successfully', { id: result.id });
    return result;
  },

  update: async (id: number, data: UpdateNoteData): Promise<Note> => {
    logger.info('Updating note', { id, title: data.title });
    const result = await apiRequest(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    logger.info('Note updated successfully', { id });
    return result;
  },

  delete: async (id: number): Promise<void> => {
    logger.info('Deleting note', { id });
    await apiRequest(`/notes/${id}`, {
      method: 'DELETE',
    });
    logger.info('Note deleted successfully', { id });
  },

  // 搜索笔记
  search: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{ notes: Note[]; total: number }> => {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.search) query.append('search', params.search);

    const queryString = query.toString();
    logger.info('Searching notes', { params });
    return apiRequest(`/notes${queryString ? `?${queryString}` : ''}`);
  },
};

// 导出所有API
export default {
  authApi,
  usersApi,
  notesApi,
  apiRequest,
};
