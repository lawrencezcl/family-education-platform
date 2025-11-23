import { apiClient } from './apiClient';
import { Message } from '../../../../../shared/types';

export interface GetMessagesParams {
  page?: number;
  limit?: number;
  conversationId?: string;
  senderId?: string;
  receiverId?: string;
}

export interface GetMessagesResponse {
  success: boolean;
  data: Message[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface GetMessageResponse {
  success: boolean;
  data: Message;
}

export interface SendMessageData {
  receiverId: string;
  content: string;
  conversationId?: string;
  attachmentUrl?: string;
  attachmentName?: string;
}

export const messageApi = {
  getMessages: async (params: GetMessagesParams = {}): Promise<GetMessagesResponse> => {
    const response = await apiClient.get('/messages', { params });
    return response.data;
  },

  getMessage: async (messageId: string): Promise<GetMessageResponse> => {
    const response = await apiClient.get(`/messages/${messageId}`);
    return response.data;
  },

  sendMessage: async (messageData: SendMessageData): Promise<GetMessageResponse> => {
    const response = await apiClient.post('/messages', messageData);
    return response.data;
  },

  updateMessage: async (messageId: string, content: string): Promise<GetMessageResponse> => {
    const response = await apiClient.put(`/messages/${messageId}`, { content });
    return response.data;
  },

  deleteMessage: async (messageId: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/messages/${messageId}`);
    return response.data;
  },

  markAsRead: async (messageId: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.patch(`/messages/${messageId}/read`);
    return response.data;
  },

  getConversations: async (params: { page?: number; limit?: number } = {}): Promise<any> => {
    const response = await apiClient.get('/messages/conversations', { params });
    return response.data;
  },

  getConversationMessages: async (conversationId: string, params: { page?: number; limit?: number } = {}): Promise<GetMessagesResponse> => {
    const response = await apiClient.get(`/messages/conversations/${conversationId}`, { params });
    return response.data;
  }
};