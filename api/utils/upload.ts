import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// 文件类型白名单
const ALLOWED_FILE_TYPES = {
  // 图片
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
  
  // 文档
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-powerpoint': ['.ppt'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'text/plain': ['.txt'],
  'text/csv': ['.csv'],
  
  // 音频
  'audio/mpeg': ['.mp3'],
  'audio/wav': ['.wav'],
  'audio/ogg': ['.ogg'],
  'audio/mp4': ['.m4a'],
  
  // 视频
  'video/mp4': ['.mp4'],
  'video/mpeg': ['.mpeg'],
  'video/quicktime': ['.mov'],
  'video/x-msvideo': ['.avi'],
  'video/webm': ['.webm']
};

// 文件大小限制 (10MB)
const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * 验证文件类型
 */
const validateFileType = (mimetype: string, originalname: string): boolean => {
  const allowedExtensions = ALLOWED_FILE_TYPES[mimetype];
  if (!allowedExtensions) {
    return false;
  }
  
  const fileExtension = path.extname(originalname).toLowerCase();
  return allowedExtensions.includes(fileExtension);
};

/**
 * 生成唯一文件名
 */
const generateFileName = (originalname: string): string => {
  const ext = path.extname(originalname);
  const name = path.basename(originalname, ext);
  const cleanName = name.replace(/[^a-zA-Z0-9]/g, '_');
  return `${uuidv4()}_${cleanName}${ext}`;
};

/**
 * 文件上传配置
 */
const storage = multer.memoryStorage();

/**
 * 文件过滤器
 */
const fileFilter = (req: any, file: any, cb: any) => {
  if (validateFileType(file.mimetype, file.originalname)) {
    cb(null, true);
  } else {
    cb(new Error(`不支持的文件类型: ${file.mimetype}`), false);
  }
};

/**
 * 创建文件上传中间件
 */
export const createUploadMiddleware = (fieldName: string = 'file', maxCount: number = 1) => {
  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: MAX_FILE_SIZE,
      files: maxCount
    }
  }).array(fieldName, maxCount);
};

/**
 * 单文件上传中间件
 */
export const singleUpload = createUploadMiddleware('file', 1);

/**
 * 多文件上传中间件
 */
export const multipleUpload = createUploadMiddleware('files', 10);

/**
 * 头像上传中间件
 */
export const avatarUpload = multer({
  storage,
  fileFilter: (req: any, file: any, cb: any) => {
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedImageTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('头像必须是图片文件 (JPEG, PNG, GIF, WebP)'), false);
    }
  },
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB 限制
  }
}).single('avatar');

/**
 * 文件信息接口
 */
export interface FileInfo {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  filename: string;
  url?: string;
}

/**
 * 处理上传的文件
 */
export const processUploadedFiles = (files: any[]): FileInfo[] => {
  if (!files || files.length === 0) {
    return [];
  }

  return files.map(file => ({
    fieldname: file.fieldname,
    originalname: file.originalname,
    encoding: file.encoding,
    mimetype: file.mimetype,
    size: file.size,
    buffer: file.buffer,
    filename: generateFileName(file.originalname)
  }));
};

/**
 * 获取文件类型分类
 */
export const getFileCategory = (mimetype: string): string => {
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype.startsWith('audio/')) return 'audio';
  if (mimetype.includes('pdf') || mimetype.includes('document')) return 'document';
  return 'other';
};

/**
 * 验证文件大小
 */
export const validateFileSize = (file: FileInfo, maxSize: number = MAX_FILE_SIZE): boolean => {
  return file.size <= maxSize;
};

export default {
  createUploadMiddleware,
  singleUpload,
  multipleUpload,
  avatarUpload,
  processUploadedFiles,
  getFileCategory,
  validateFileSize,
  validateFileType,
  generateFileName,
  ALLOWED_FILE_TYPES,
  MAX_FILE_SIZE
};