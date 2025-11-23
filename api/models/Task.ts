import mongoose, { Schema, Document } from 'mongoose';
import { Task, TaskType, TaskDifficulty, TaskStatus } from '../../shared/types';

const TaskSchema = new Schema<Task>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  type: {
    type: String,
    enum: Object.values(TaskType),
    required: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  difficulty: {
    type: String,
    enum: Object.values(TaskDifficulty),
    default: TaskDifficulty.MEDIUM
  },
  deadline: {
    type: Date,
    required: true
  },
  creatorId: {
    type: String,
    ref: 'User',
    required: true
  },
  assignees: [{
    type: String,
    ref: 'User'
  }],
  attachments: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: Object.values(TaskStatus),
    default: TaskStatus.DRAFT
  },
  points: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// 索引配置
TaskSchema.index({ creatorId: 1 });
TaskSchema.index({ assignees: 1 });
TaskSchema.index({ status: 1 });
TaskSchema.index({ type: 1 });
TaskSchema.index({ subject: 1 });
TaskSchema.index({ deadline: 1 });
TaskSchema.index({ createdAt: -1 });

// 虚拟字段：参与人数
TaskSchema.virtual('participantCount').get(function() {
  return this.assignees.length;
});

// 虚拟字段：是否已过期
TaskSchema.virtual('isOverdue').get(function() {
  return this.deadline < new Date() && this.status !== TaskStatus.COMPLETED;
});

// 实例方法：检查用户是否是参与者
TaskSchema.methods.isParticipant = function(userId: string): boolean {
  return this.assignees.some((assignee: string) => assignee === userId);
};

// 实例方法：检查用户是否是创建者
TaskSchema.methods.isCreator = function(userId: string): boolean {
  return this.creatorId === userId;
};

// 静态方法：获取用户的任务
TaskSchema.statics.findByUserId = function(userId: string, role: string = 'assignee') {
  const query = role === 'creator' 
    ? { creatorId: userId }
    : { assignees: userId };
  
  return this.find(query).populate('creatorId assignees', 'username profile.realName');
};

// 静态方法：获取即将到期的任务
TaskSchema.statics.findUpcoming = function(days: number = 7) {
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + days);
  
  return this.find({
    deadline: { $lte: deadline },
    status: { $in: [TaskStatus.PUBLISHED, TaskStatus.IN_PROGRESS] }
  }).populate('creatorId assignees', 'username profile.realName');
};

export const TaskModel = mongoose.model<Task>('Task', TaskSchema);