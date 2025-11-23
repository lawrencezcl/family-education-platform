import { apiClient } from './apiClient';
import { Content, ContentCategory, ContentStatus } from '../../../../../shared/types';

export interface GetContentsParams {
  category?: ContentCategory;
  status?: ContentStatus;
  authorId?: string;
  limit?: number;
  page?: number;
}

export interface GetContentsResponse {
  success: boolean;
  data: Content[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface GetContentResponse {
  success: boolean;
  data: Content;
}

export const contentApi = {
  getContents: async (params: GetContentsParams = {}): Promise<GetContentsResponse> => {
    const response = await apiClient.get('/contents', { params });
    return response.data;
  },

  getContent: async (contentId: string): Promise<GetContentResponse> => {
    const response = await apiClient.get(`/contents/${contentId}`);
    return response.data;
  },

  createContent: async (contentData: Partial<Content>): Promise<GetContentResponse> => {
    const response = await apiClient.post('/contents', contentData);
    return response.data;
  },

  updateContent: async (contentId: string, contentData: Partial<Content>): Promise<GetContentResponse> => {
    const response = await apiClient.put(`/contents/${contentId}`, contentData);
    return response.data;
  },

  deleteContent: async (contentId: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/contents/${contentId}`);
    return response.data;
  },

  likeContent: async (contentId: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post(`/contents/${contentId}/like`);
    return response.data;
  },

  commentOnContent: async (contentId: string, comment: string): Promise<{ success: boolean; data: any }> => {
    const response = await apiClient.post(`/contents/${contentId}/comments`, { comment });
    return response.data;
  }
};