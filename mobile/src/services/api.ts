import axios from 'axios';
import { UserRole } from '../../../../shared/types';

const API_BASE_URL = 'http://localhost:3001/api';

// 创建axios实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  async (config) => {
    // 这里可以添加token等认证信息
    const token = await getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // 处理未授权情况
      // 可以在这里触发登出操作
    }
    return Promise.reject(error);
  }
);

// 获取存储的token
async function getStoredToken(): Promise<string | null> {
  try {
    const SecureStore = require('expo-secure-store');
    return await SecureStore.getItemAsync('auth_token');
  } catch {
    return null;
  }
}

// 认证相关API
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  
  register: (username: string, email: string, password: string, role: UserRole) =>
    apiClient.post('/auth/register', { username, email, password, role }),
  
  logout: () =>
    apiClient.post('/auth/logout'),
  
  refreshToken: () =>
    apiClient.post('/auth/refresh'),
};

// 任务相关API
export const taskAPI = {
  getTasks: (params?: { status?: string; assignee?: string; page?: number; limit?: number }) =>
    apiClient.get('/tasks', { params }),
  
  getTask: (id: string) =>
    apiClient.get(`/tasks/${id}`),
  
  createTask: (data: any) =>
    apiClient.post('/tasks', data),
  
  updateTask: (id: string, data: any) =>
    apiClient.put(`/tasks/${id}`, data),
  
  deleteTask: (id: string) =>
    apiClient.delete(`/tasks/${id}`),
  
  submitTask: (id: string, data: { content: string; attachments?: any[] }) =>
    apiClient.post(`/tasks/${id}/submit`, data),
  
  getTaskSubmissions: (id: string) =>
    apiClient.get(`/tasks/${id}/submissions`),
};

// 内容相关API
export const contentAPI = {
  getContents: (params?: { category?: string; author?: string; page?: number; limit?: number }) =>
    apiClient.get('/contents', { params }),
  
  getContent: (id: string) =>
    apiClient.get(`/contents/${id}`),
  
  createContent: (data: any) =>
    apiClient.post('/contents', data),
  
  updateContent: (id: string, data: any) =>
    apiClient.put(`/contents/${id}`, data),
  
  deleteContent: (id: string) =>
    apiClient.delete(`/contents/${id}`),
  
  likeContent: (id: string) =>
    apiClient.post(`/contents/${id}/like`),
  
  commentContent: (id: string, data: { content: string }) =>
    apiClient.post(`/contents/${id}/comments`, data),
};

// 消息相关API
export const messageAPI = {
  getMessages: (params?: { type?: string; status?: string; page?: number; limit?: number }) =>
    apiClient.get('/messages', { params }),
  
  getMessage: (id: string) =>
    apiClient.get(`/messages/${id}`),
  
  createMessage: (data: any) =>
    apiClient.post('/messages', data),
  
  updateMessage: (id: string, data: any) =>
    apiClient.put(`/messages/${id}`, data),
  
  deleteMessage: (id: string) =>
    apiClient.delete(`/messages/${id}`),
  
  markAsRead: (id: string) =>
    apiClient.put(`/messages/${id}/read`),
  
  getUnreadCount: () =>
    apiClient.get('/messages/unread-count'),
};

// 用户相关API
export const userAPI = {
  getProfile: () =>
    apiClient.get('/users/profile'),
  
  updateProfile: (data: any) =>
    apiClient.put('/users/profile', data),
  
  getChildren: () =>
    apiClient.get('/users/children'),
  
  addChild: (data: any) =>
    apiClient.post('/users/children', data),
  
  getPoints: () =>
    apiClient.get('/users/points'),
  
  getPointsHistory: () =>
    apiClient.get('/users/points/history'),
};

// 文件上传API
export const fileAPI = {
  uploadFile: (file: any) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return apiClient.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  uploadImage: (image: any) => {
    const formData = new FormData();
    formData.append('image', image);
    
    return apiClient.post('/files/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default apiClient;