import { create } from 'zustand';

interface Content {
  _id: string;
  title: string;
  description: string;
  type: string;
  category: string;
  tags: string[];
  content: string;
  authorId: {
    _id: string;
    username: string;
    profile: {
      realName: string;
    };
  };
  attachments: string[];
  metadata: {
    duration?: number;
    size?: number;
    format?: string;
    thumbnail?: string;
    difficulty?: string;
    targetAge?: string;
  };
  status: string;
  viewCount: number;
  likeCount: number;
  createdAt: string;
  updatedAt: string;
}

interface ContentState {
  contents: Content[];
  currentContent: Content | null;
  categories: string[];
  isLoading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
}

interface ContentActions {
  setContents: (contents: Content[], totalPages: number, currentPage: number) => void;
  setCurrentContent: (content: Content | null) => void;
  setCategories: (categories: string[]) => void;
  addContent: (content: Content) => void;
  updateContent: (contentId: string, updates: Partial<Content>) => void;
  deleteContent: (contentId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearContents: () => void;
  loading: boolean;
  createContent: (contentData: any) => Promise<void>;
  fetchContents: (params?: any) => Promise<void>;
}

const useContentStore = create<ContentState & ContentActions>((set) => ({
  // 状态
  contents: [],
  currentContent: null,
  categories: [],
  isLoading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,
  loading: false,

  // 动作
  setContents: (contents: Content[], totalPages: number, currentPage: number) => {
    set({ contents, totalPages, currentPage, isLoading: false, error: null });
  },

  setCurrentContent: (content: Content | null) => {
    set({ currentContent: content });
  },

  setCategories: (categories: string[]) => {
    set({ categories });
  },

  addContent: (content: Content) => {
    set((state) => ({
      contents: [content, ...state.contents]
    }));
  },

  updateContent: (contentId: string, updates: Partial<Content>) => {
    set((state) => ({
      contents: state.contents.map(content => 
        content._id === contentId ? { ...content, ...updates } : content
      ),
      currentContent: state.currentContent && state.currentContent._id === contentId 
        ? { ...state.currentContent, ...updates } 
        : state.currentContent
    }));
  },

  deleteContent: (contentId: string) => {
    set((state) => ({
      contents: state.contents.filter(content => content._id !== contentId),
      currentContent: state.currentContent && state.currentContent._id === contentId 
        ? null 
        : state.currentContent
    }));
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error, isLoading: false });
  },

  clearContents: () => {
    set({ 
      contents: [], 
      currentContent: null, 
      categories: [],
      totalPages: 0, 
      currentPage: 1,
      error: null 
    });
  },

  createContent: async (contentData: any) => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const response = await fetch('http://localhost:3001/api/contents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(contentData),
      });

      if (!response.ok) {
        throw new Error('创建内容失败');
      }

      const data = await response.json();
      const newContent = data.data;
      
      set((state) => ({
        contents: [newContent, ...state.contents],
        isLoading: false
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  fetchContents: async (params?: any) => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await fetch(`http://localhost:3001/api/contents?${queryString}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('获取内容失败');
      }

      const data = await response.json();
      const { contents, totalPages, currentPage } = data.data;
      
      set({
        contents,
        totalPages,
        currentPage: currentPage || 1,
        isLoading: false
      });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  }
}));

export default useContentStore;