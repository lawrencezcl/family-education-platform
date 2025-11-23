import mongoose, { Schema, Document } from 'mongoose';
import { Submission, SubmissionStatus } from '../../shared/types';

const SubmissionSchema = new Schema<Submission>({
  taskId: {
    type: String,
    ref: 'Task',
    required: true
  },
  studentId: {
    type: String,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 10000
  },
  attachments: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: Object.values(SubmissionStatus),
    default: SubmissionStatus.DRAFT
  },
  score: {
    type: Number,
    min: 0,
    max: 100
  },
  feedback: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  submittedAt: {
    type: Date
  },
  gradedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// 索引配置
SubmissionSchema.index({ taskId: 1 });
SubmissionSchema.index({ studentId: 1 });
SubmissionSchema.index({ status: 1 });
SubmissionSchema.index({ taskId: 1, studentId: 1 }, { unique: true });
SubmissionSchema.index({ createdAt: -1 });

// 虚拟字段：是否已提交
SubmissionSchema.virtual('isSubmitted').get(function() {
  return this.status !== SubmissionStatus.DRAFT;
});

// 虚拟字段：是否已评分
SubmissionSchema.virtual('isGraded').get(function() {
  return this.status === SubmissionStatus.GRADED;
});

// 实例方法：提交作业
SubmissionSchema.methods.submit = function() {
  this.status = SubmissionStatus.SUBMITTED;
  this.submittedAt = new Date();
  return this.save();
};

// 实例方法：评分
SubmissionSchema.methods.grade = function(score: number, feedback: string) {
  this.status = SubmissionStatus.GRADED;
  this.score = score;
  this.feedback = feedback;
  this.gradedAt = new Date();
  return this.save();
};

// 静态方法：获取任务的提交
SubmissionSchema.statics.findByTaskId = function(taskId: string) {
  return this.find({ taskId })
    .populate('studentId', 'username profile.realName')
    .populate('taskId', 'title subject');
};

// 静态方法：获取学生的提交
SubmissionSchema.statics.findByStudentId = function(studentId: string) {
  return this.find({ studentId })
    .populate('taskId', 'title subject deadline')
    .populate('studentId', 'username profile.realName');
};

// 静态方法：获取待评分的提交
SubmissionSchema.statics.findPendingGrading = function() {
  return this.find({ status: SubmissionStatus.SUBMITTED })
    .populate('studentId', 'username profile.realName')
    .populate('taskId', 'title subject');
};

export const SubmissionModel = mongoose.model<Submission>('Submission', SubmissionSchema);