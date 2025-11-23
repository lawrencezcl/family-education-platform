import { ApiResponse } from '../../shared/types';

/**
 * 创建成功响应
 */
export const successResponse = <T>(data: T, message: string = 'Success'): ApiResponse<T> => ({
  success: true,
  code: 200,
  message,
  data,
  timestamp: Date.now()
});

/**
 * 创建错误响应
 */
export const errorResponse = (message: string, code: number = 400, data?: any): ApiResponse => ({
  success: false,
  code,
  message,
  data,
  timestamp: Date.now()
});

/**
 * 创建分页响应
 */
export const paginatedResponse = <T>(items: T[], total: number, page: number, limit: number): any => ({
  items,
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit)
});

/**
 * 常见错误响应
 */
export const ErrorResponse = {
  BAD_REQUEST: (message: string = 'Bad Request') => errorResponse(message, 400),
  UNAUTHORIZED: (message: string = 'Unauthorized') => errorResponse(message, 401),
  FORBIDDEN: (message: string = 'Forbidden') => errorResponse(message, 403),
  NOT_FOUND: (message: string = 'Not Found') => errorResponse(message, 404),
  CONFLICT: (message: string = 'Conflict') => errorResponse(message, 409),
  VALIDATION_ERROR: (message: string = 'Validation Error') => errorResponse(message, 422),
  INTERNAL_ERROR: (message: string = 'Internal Server Error') => errorResponse(message, 500)
};

/**
 * 异步请求包装器
 */
export const asyncHandler = (fn: Function) => (req: any, res: any, next: any) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * 验证请求参数
 */
export const validateRequest = (requiredFields: string[], body: any): { valid: boolean; missing: string[] } => {
  const missing = requiredFields.filter(field => !body[field] || body[field].toString().trim() === '');
  return {
    valid: missing.length === 0,
    missing
  };
};

/**
 * 清理对象中的空值
 */
export const cleanObject = (obj: any): any => {
  const cleaned: any = {};
  Object.keys(obj).forEach(key => {
    if (obj[key] !== null && obj[key] !== undefined && obj[key] !== '') {
      cleaned[key] = obj[key];
    }
  });
  return cleaned;
};

/**
 * 生成随机ID
 */
export const generateId = (prefix: string = ''): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 9);
  return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`;
};

/**
 * 格式化日期
 */
export const formatDate = (date: Date | string, format: string = 'YYYY-MM-DD HH:mm:ss'): string => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

/**
 * 计算分页参数
 */
export const calculatePagination = (page: number = 1, limit: number = 10): { skip: number; limit: number } => {
  const validatedPage = Math.max(1, page);
  const validatedLimit = Math.min(100, Math.max(1, limit)); // 限制每页最大100条
  const skip = (validatedPage - 1) * validatedLimit;
  
  return { skip, limit: validatedLimit };
};

export default {
  successResponse,
  errorResponse,
  paginatedResponse,
  ErrorResponse,
  asyncHandler,
  validateRequest,
  cleanObject,
  generateId,
  formatDate,
  calculatePagination
};