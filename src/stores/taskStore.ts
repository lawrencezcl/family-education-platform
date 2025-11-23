import { create } from 'zustand';

interface Task {
  _id: string;
  title: string;
  description: string;
  type: string;
  subject: string;
  difficulty: string;
  deadline: string;
  creatorId: {
    _id: string;
    username: string;
    profile: {
      realName: string;
    };
  };
  assignees: Array<{
    _id: string;
    username: string;
    profile: {
      realName: string;
    };
  }>;
  attachments: string[];
  status: string;
  points: number;
  createdAt: string;
  updatedAt: string;
  isOverdue?: boolean;
}

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  isLoading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
}

interface TaskActions {
  setTasks: (tasks: Task[], totalPages: number, currentPage: number) => void;
  setCurrentTask: (task: Task | null) => void;
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearTasks: () => void;
  loading: boolean;
  createTask: (taskData: any) => Promise<void>;
  fetchTasks: (params?: any) => Promise<void>;
  updateTaskStatus: (taskId: string, status: string) => Promise<void>;
}

const useTaskStore = create<TaskState & TaskActions>((set, get) => ({
  // 状态
  tasks: [],
  currentTask: null,
  isLoading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,
  loading: false,

  // 动作
  setTasks: (tasks: Task[], totalPages: number, currentPage: number) => {
    set({ tasks, totalPages, currentPage, isLoading: false, error: null });
  },

  setCurrentTask: (task: Task | null) => {
    set({ currentTask: task });
  },

  addTask: (task: Task) => {
    set((state) => ({
      tasks: [task, ...state.tasks]
    }));
  },

  updateTask: (taskId: string, updates: Partial<Task>) => {
    set((state) => ({
      tasks: state.tasks.map(task => 
        task._id === taskId ? { ...task, ...updates } : task
      ),
      currentTask: state.currentTask && state.currentTask._id === taskId 
        ? { ...state.currentTask, ...updates } 
        : state.currentTask
    }));
  },

  deleteTask: (taskId: string) => {
    set((state) => ({
      tasks: state.tasks.filter(task => task._id !== taskId),
      currentTask: state.currentTask && state.currentTask._id === taskId 
        ? null 
        : state.currentTask
    }));
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error, isLoading: false });
  },

  clearTasks: () => {
    set({ 
      tasks: [], 
      currentTask: null, 
      totalPages: 0, 
      currentPage: 1,
      error: null 
    });
  },

  createTask: async (taskData: any) => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const response = await fetch('http://localhost:3001/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        throw new Error('创建任务失败');
      }

      const data = await response.json();
      const newTask = data.data;
      
      set((state) => ({
        tasks: [newTask, ...state.tasks],
        isLoading: false
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  fetchTasks: async (params?: any) => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await fetch(`http://localhost:3001/api/tasks?${queryString}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('获取任务失败');
      }

      const data = await response.json();
      const { tasks, totalPages, currentPage } = data.data;
      
      set({
        tasks,
        totalPages,
        currentPage: currentPage || 1,
        isLoading: false
      });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateTaskStatus: async (taskId: string, status: string) => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const response = await fetch(`http://localhost:3001/api/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('更新任务状态失败');
      }

      const data = await response.json();
      const updatedTask = data.data;
      
      set((state) => ({
        tasks: state.tasks.map(task => 
          task._id === taskId ? { ...task, status: updatedTask.status } : task
        ),
        currentTask: state.currentTask && state.currentTask._id === taskId 
          ? { ...state.currentTask, status: updatedTask.status }
          : state.currentTask,
        isLoading: false
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  }
}));

export default useTaskStore;