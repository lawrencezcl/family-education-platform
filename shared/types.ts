// 用户类型定义
export interface User {
  _id?: string;
  username: string;
  email: string;
  password?: string;
  role: UserRole;
  profile: UserProfile;
  status: UserStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum UserRole {
  STUDENT = 'student',
  PARENT = 'parent',
  TEACHER = 'teacher',
  ADMIN = 'admin'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}

export interface UserProfile {
  avatar?: string;
  realName: string;
  phone?: string;
  birthday?: Date;
  grade?: string;
  school?: string;
  address?: string;
  bio?: string;
}

// 任务类型定义
export interface Task {
  _id?: string;
  title: string;
  description: string;
  type: TaskType;
  subject: string;
  difficulty: TaskDifficulty;
  deadline: Date;
  creatorId: string;
  assignees: string[];
  attachments: string[];
  status: TaskStatus;
  points: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum TaskType {
  HOMEWORK = 'homework',
  PROJECT = 'project',
  QUIZ = 'quiz',
  DISCUSSION = 'discussion',
  ACTIVITY = 'activity'
}

export enum TaskDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard'
}

export enum TaskStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  OVERDUE = 'overdue'
}

// 提交作业类型定义
export interface Submission {
  _id?: string;
  taskId: string;
  studentId: string;
  content: string;
  attachments: string[];
  status: SubmissionStatus;
  score?: number;
  feedback?: string;
  submittedAt?: Date;
  gradedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum SubmissionStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  GRADED = 'graded',
  RETURNED = 'returned'
}

// 内容类型定义
export interface Content {
  _id?: string;
  title: string;
  description: string;
  type: ContentType;
  category: string;
  tags: string[];
  content: string;
  authorId: string;
  attachments: string[];
  metadata: ContentMetadata;
  status: ContentStatus;
  viewCount: number;
  likeCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum ContentType {
  ARTICLE = 'article',
  VIDEO = 'video',
  AUDIO = 'audio',
  IMAGE = 'image',
  DOCUMENT = 'document',
  INTERACTIVE = 'interactive'
}

export enum ContentStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived'
}

export interface ContentMetadata {
  duration?: number;
  size?: number;
  format?: string;
  thumbnail?: string;
  difficulty?: string;
  targetAge?: string;
}

// 消息类型定义
export interface Message {
  _id?: string;
  senderId: string;
  receiverId: string;
  type: MessageType;
  content: string;
  attachments: string[];
  isRead: boolean;
  readAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  FILE = 'file',
  SYSTEM = 'system'
}

// 积分类型定义
export interface PointRecord {
  _id?: string;
  userId: string;
  type: PointType;
  points: number;
  description: string;
  relatedId?: string;
  createdAt?: Date;
}

export enum PointType {
  TASK_COMPLETION = 'task_completion',
  CONTENT_CREATION = 'content_creation',
  LOGIN_BONUS = 'login_bonus',
  ACTIVITY_PARTICIPATION = 'activity_participation',
  ADMIN_AWARD = 'admin_award',
  CONSUMPTION = 'consumption'
}

// API响应类型定义
export interface ApiResponse<T = any> {
  success: boolean;
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

// 分页类型定义
export interface PaginationParams {
  page: number;
  limit: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// JWT载荷类型定义
export interface JwtPayload {
  userId: string;
  username: string;
  email: string;
  role: UserRole;
}

// 文件上传类型定义
export interface FileUpload {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

// 通知类型定义
export interface Notification {
  _id?: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  isRead: boolean;
  data?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum NotificationType {
  TASK_ASSIGNED = 'task_assigned',
  TASK_DEADLINE = 'task_deadline',
  SUBMISSION_GRADED = 'submission_graded',
  NEW_MESSAGE = 'new_message',
  SYSTEM_ANNOUNCEMENT = 'system_announcement'
}