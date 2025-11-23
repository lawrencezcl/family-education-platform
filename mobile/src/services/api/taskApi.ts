import { apiClient } from './apiClient';
import { Task, TaskStatus, TaskType, TaskPriority } from '../../../../../shared/types';

export interface GetTasksParams {
  status?: TaskStatus;
  type?: TaskType;
  assigneeId?: string;
  creatorId?: string;
  priority?: TaskPriority;
  limit?: number;
  page?: number;
}

export interface GetTasksResponse {
  success: boolean;
  data: Task[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface GetTaskResponse {
  success: boolean;
  data: Task;
}

export interface CreateTaskData {
  title: string;
  description: string;
  type: TaskType;
  points: number;
  deadline?: string;
  assigneeId?: string;
  priority?: TaskPriority;
}

export const taskApi = {
  getTasks: async (params: GetTasksParams = {}): Promise<GetTasksResponse> => {
    const response = await apiClient.get('/tasks', { params });
    return response.data;
  },

  getTask: async (taskId: string): Promise<GetTaskResponse> => {
    const response = await apiClient.get(`/tasks/${taskId}`);
    return response.data;
  },

  createTask: async (taskData: CreateTaskData): Promise<GetTaskResponse> => {
    const response = await apiClient.post('/tasks', taskData);
    return response.data;
  },

  updateTask: async (taskId: string, taskData: Partial<Task>): Promise<GetTaskResponse> => {
    const response = await apiClient.put(`/tasks/${taskId}`, taskData);
    return response.data;
  },

  deleteTask: async (taskId: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/tasks/${taskId}`);
    return response.data;
  },

  updateTaskStatus: async (taskId: string, status: TaskStatus): Promise<GetTaskResponse> => {
    const response = await apiClient.patch(`/tasks/${taskId}/status`, { status });
    return response.data;
  },

  submitTask: async (taskId: string, submission: string): Promise<{ success: boolean; data: any }> => {
    const response = await apiClient.post(`/tasks/${taskId}/submit`, { submission });
    return response.data;
  },

  getMyTasks: async (params: GetTasksParams = {}): Promise<GetTasksResponse> => {
    const response = await apiClient.get('/tasks/my-tasks', { params });
    return response.data;
  }
};