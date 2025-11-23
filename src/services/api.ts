import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// API基础配置
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// 创建axios实例
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 从localStorage获取token
    const token = localStorage.getItem('token');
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
  (response: AxiosResponse) => {
    // 处理成功响应
    if (response.data && response.data.success) {
      return response.data;
    }
    return response;
  },
  async (error) => {
    // 处理错误响应
    if (error.response) {
      const { status, data } = error.response;
      
      // 处理401错误（未授权）
      if (status === 401) {
        // 清除本地存储的token
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        
        // 如果是token过期，尝试刷新token
        if (data.message === '令牌已过期') {
          try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
              const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                refreshToken
              });
              
              if (refreshResponse.data.success) {
                const { token } = refreshResponse.data.data;
                localStorage.setItem('token', token);
                
                // 重试原始请求
                const originalRequest = error.config;
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return axios(originalRequest);
              }
            }
          } catch (refreshError) {
            // 刷新失败，跳转到登录页
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        } else {
          // 其他401错误，跳转到登录页
          window.location.href = '/login';
        }
      }
      
      // 处理其他错误
      const errorMessage = data?.message || '请求失败';
      console.error('API Error:', errorMessage);
      
      return Promise.reject({
        message: errorMessage,
        code: data?.code || status,
        data: data?.data || null
      });
    } else if (error.request) {
      // 请求已发出但没有收到响应
      console.error('Network Error:', error.message);
      return Promise.reject({
        message: '网络连接失败，请检查网络连接',
        code: 'NETWORK_ERROR',
        data: null
      });
    } else {
      // 设置请求时发生错误
      console.error('Request Setup Error:', error.message);
      return Promise.reject({
        message: '请求设置错误',
        code: 'SETUP_ERROR',
        data: null
      });
    }
  }
);

// API服务类
class ApiService {
  // 认证相关
  async login(login: string, password: string) {
    const response = await apiClient.post('/auth/login', { login, password });
    return response.data;
  }

  async register(userData: {
    username: string;
    email: string;
    password: string;
    realName: string;
    role?: string;
  }) {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  }

  async refreshToken(refreshToken: string) {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return response.data;
  }

  async getProfile() {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  }

  async updateProfile(profile: any) {
    const response = await apiClient.put('/auth/profile', { profile });
    return response.data;
  }

  async changePassword(currentPassword: string, newPassword: string) {
    const response = await apiClient.post('/auth/change-password', {
      currentPassword,
      newPassword
    });
    return response.data;
  }

  // 任务相关
  async getTasks(params?: {
    page?: number;
    limit?: number;
    status?: string;
    type?: string;
    subject?: string;
    creatorId?: string;
    assigneeId?: string;
  }) {
    const response = await apiClient.get('/tasks', { params });
    return response.data;
  }

  async getTask(id: string) {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  }

  async createTask(taskData: any) {
    const response = await apiClient.post('/tasks', taskData);
    return response.data;
  }

  async updateTask(id: string, taskData: any) {
    const response = await apiClient.put(`/tasks/${id}`, taskData);
    return response.data;
  }

  async deleteTask(id: string) {
    const response = await apiClient.delete(`/tasks/${id}`);
    return response.data;
  }

  async getTaskSubmissions(taskId: string) {
    const response = await apiClient.get(`/tasks/${taskId}/submissions`);
    return response.data;
  }

  async getUpcomingTasks(days?: number) {
    const response = await apiClient.get('/tasks/upcoming', { params: { days } });
    return response.data;
  }

  // 提交相关
  async getSubmissions(params?: {
    page?: number;
    limit?: number;
    taskId?: string;
    studentId?: string;
    status?: string;
  }) {
    const response = await apiClient.get('/submissions', { params });
    return response.data;
  }

  async getSubmission(id: string) {
    const response = await apiClient.get(`/submissions/${id}`);
    return response.data;
  }

  async createSubmission(submissionData: {
    taskId: string;
    content: string;
    attachments?: string[];
  }) {
    const response = await apiClient.post('/submissions', submissionData);
    return response.data;
  }

  async updateSubmission(id: string, submissionData: {
    content?: string;
    attachments?: string[];
  }) {
    const response = await apiClient.put(`/submissions/${id}`, submissionData);
    return response.data;
  }

  async submitSubmission(id: string) {
    const response = await apiClient.post(`/submissions/${id}/submit`);
    return response.data;
  }

  async gradeSubmission(id: string, score: number, feedback?: string) {
    const response = await apiClient.post(`/submissions/${id}/grade`, { score, feedback });
    return response.data;
  }

  // 内容相关
  async getContents(params?: {
    page?: number;
    limit?: number;
    type?: string;
    category?: string;
    authorId?: string;
    search?: string;
    tags?: string;
  }) {
    const response = await apiClient.get('/contents', { params });
    return response.data;
  }

  async getContent(id: string) {
    const response = await apiClient.get(`/contents/${id}`);
    return response.data;
  }

  async createContent(contentData: any) {
    const response = await apiClient.post('/contents', contentData);
    return response.data;
  }

  async updateContent(id: string, contentData: any) {
    const response = await apiClient.put(`/contents/${id}`, contentData);
    return response.data;
  }

  async deleteContent(id: string) {
    const response = await apiClient.delete(`/contents/${id}`);
    return response.data;
  }

  async getContentCategories() {
    const response = await apiClient.get('/contents/categories');
    return response.data;
  }

  async getPopularContents(limit?: number) {
    const response = await apiClient.get('/contents/popular', { params: { limit } });
    return response.data;
  }

  async likeContent(id: string) {
    const response = await apiClient.post(`/contents/${id}/like`);
    return response.data;
  }

  async unlikeContent(id: string) {
    const response = await apiClient.post(`/contents/${id}/unlike`);
    return response.data;
  }

  // 消息相关
  async getMessages(params?: {
    page?: number;
    limit?: number;
    type?: string;
    senderId?: string;
    receiverId?: string;
    conversationWith?: string;
  }) {
    const response = await apiClient.get('/messages', { params });
    return response.data;
  }

  async getMessage(id: string) {
    const response = await apiClient.get(`/messages/${id}`);
    return response.data;
  }

  async sendMessage(messageData: {
    receiverId: string;
    content: string;
    type?: string;
    attachments?: string[];
  }) {
    const response = await apiClient.post('/messages', messageData);
    return response.data;
  }

  async markMessageAsRead(id: string) {
    const response = await apiClient.put(`/messages/${id}/read`);
    return response.data;
  }

  async markAllMessagesAsRead(senderId?: string) {
    const response = await apiClient.put('/messages/mark-all-read', { senderId });
    return response.data;
  }

  async deleteMessage(id: string) {
    const response = await apiClient.delete(`/messages/${id}`);
    return response.data;
  }

  async getConversations() {
    const response = await apiClient.get('/messages/conversations');
    return response.data;
  }

  async getUnreadMessageCount() {
    const response = await apiClient.get('/messages/unread-count');
    return response.data;
  }

  // 积分相关
  async getPoints(params?: {
    page?: number;
    limit?: number;
  }) {
    const response = await apiClient.get('/points', { params });
    return response.data;
  }

  async getPointsStats() {
    const response = await apiClient.get('/points/stats');
    return response.data;
  }

  async awardPoints(userId: string, points: number, description: string) {
    const response = await apiClient.post('/points/award', { userId, points, description });
    return response.data;
  }

  async getPointsLeaderboard(limit?: number) {
    const response = await apiClient.get('/points/leaderboard', { params: { limit } });
    return response.data;
  }
}

// 创建API服务实例
export const apiService = new ApiService();

export default apiService;