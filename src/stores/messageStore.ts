import { create } from 'zustand';

interface Message {
  _id: string;
  senderId: string;
  receiverId: string;
  type: string;
  content: string;
  attachments: string[];
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface Conversation {
  otherUser: {
    _id: string;
    username: string;
    realName: string;
    avatar?: string;
  };
  lastMessage: Message;
  unreadCount: number;
}

interface MessageState {
  messages: Message[];
  conversations: Conversation[];
  currentConversation: Message[];
  isLoading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
  unreadCount: number;
}

interface MessageActions {
  setMessages: (messages: Message[], totalPages: number, currentPage: number) => void;
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateMessage: (messageId: string, updates: Partial<Message>) => void;
  deleteMessage: (messageId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setUnreadCount: (count: number) => void;
  clearMessages: () => void;
  loading: boolean;
  fetchMessages: (params?: any) => Promise<void>;
  fetchConversations: () => Promise<void>;
  sendMessage: (messageData: any) => Promise<void>;
  markAsRead: (messageId: string) => Promise<void>;
}

const useMessageStore = create<MessageState & MessageActions>((set, get) => ({
  // 状态
  messages: [],
  conversations: [],
  currentConversation: [],
  isLoading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,
  unreadCount: 0,
  loading: false,

  // 动作
  setMessages: (messages: Message[], totalPages: number, currentPage: number) => {
    set({ messages, totalPages, currentPage, isLoading: false, error: null });
  },

  setConversations: (conversations: Conversation[]) => {
    set({ conversations });
  },

  setCurrentConversation: (messages: Message[]) => {
    set({ currentConversation: messages });
  },

  addMessage: (message: Message) => {
    set((state) => ({
      messages: [message, ...state.messages],
      currentConversation: [...state.currentConversation, message]
    }));
  },

  updateMessage: (messageId: string, updates: Partial<Message>) => {
    set((state) => ({
      messages: state.messages.map(message => 
        message._id === messageId ? { ...message, ...updates } : message
      ),
      currentConversation: state.currentConversation.map(message => 
        message._id === messageId ? { ...message, ...updates } : message
      )
    }));
  },

  deleteMessage: (messageId: string) => {
    set((state) => ({
      messages: state.messages.filter(message => message._id !== messageId),
      currentConversation: state.currentConversation.filter(message => message._id !== messageId)
    }));
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error, isLoading: false });
  },

  setUnreadCount: (count: number) => {
    set({ unreadCount: count });
  },

  clearMessages: () => {
    set({ 
      messages: [], 
      conversations: [],
      currentConversation: [],
      totalPages: 0, 
      currentPage: 1,
      unreadCount: 0,
      error: null 
    });
  },

  fetchMessages: async (params?: any) => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await fetch(`http://localhost:3001/api/messages?${queryString}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('获取消息失败');
      }

      const data = await response.json();
      const { messages, totalPages, currentPage } = data.data;
      
      set({
        messages,
        totalPages,
        currentPage: currentPage || 1,
        isLoading: false
      });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  fetchConversations: async () => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const response = await fetch('http://localhost:3001/api/messages/conversations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('获取会话失败');
      }

      const data = await response.json();
      const conversations = data.data;
      
      set({
        conversations,
        isLoading: false
      });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  sendMessage: async (messageData: any) => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const response = await fetch('http://localhost:3001/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(messageData),
      });

      if (!response.ok) {
        throw new Error('发送消息失败');
      }

      const data = await response.json();
      const newMessage = data.data;
      
      set((state) => ({
        messages: [newMessage, ...state.messages],
        currentConversation: [...state.currentConversation, newMessage],
        isLoading: false
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  markAsRead: async (messageId: string) => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem('auth-storage') ? 
        JSON.parse(localStorage.getItem('auth-storage')!).state.token : null;
      
      const response = await fetch(`http://localhost:3001/api/messages/${messageId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('标记消息已读失败');
      }

      const data = await response.json();
      const updatedMessage = data.data;
      
      set((state) => ({
        messages: state.messages.map(message => 
          message._id === messageId ? { ...message, isRead: true, readAt: updatedMessage.readAt } : message
        ),
        currentConversation: state.currentConversation.map(message => 
          message._id === messageId ? { ...message, isRead: true, readAt: updatedMessage.readAt } : message
        ),
        isLoading: false
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  }
}));

export default useMessageStore;