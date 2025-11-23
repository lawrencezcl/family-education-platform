import mongoose, { Schema, Document, Types } from 'mongoose';
import { Content, ContentType, ContentStatus } from '../../shared/types';

const ContentSchema = new Schema<Content>({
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
    maxlength: 500
  },
  type: {
    type: String,
    enum: Object.values(ContentType),
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50000
  },
  authorId: {
    type: String,
    ref: 'User',
    required: true
  },
  attachments: [{
    type: String,
    trim: true
  }],
  metadata: {
    duration: { type: Number, min: 0 },
    size: { type: Number, min: 0 },
    format: { type: String, trim: true },
    thumbnail: { type: String, trim: true },
    difficulty: { type: String, trim: true },
    targetAge: { type: String, trim: true }
  },
  status: {
    type: String,
    enum: Object.values(ContentStatus),
    default: ContentStatus.DRAFT
  },
  viewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  likeCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// 索引配置
ContentSchema.index({ title: 'text', description: 'text', content: 'text' });
ContentSchema.index({ authorId: 1 });
ContentSchema.index({ type: 1 });
ContentSchema.index({ category: 1 });
ContentSchema.index({ tags: 1 });
ContentSchema.index({ status: 1 });
ContentSchema.index({ viewCount: -1 });
ContentSchema.index({ likeCount: -1 });
ContentSchema.index({ createdAt: -1 });

// 虚拟字段：是否已发布
ContentSchema.virtual('isPublished').get(function() {
  return (this as any).status === ContentStatus.PUBLISHED;
});

// 实例方法：发布内容
ContentSchema.methods.publish = function() {
  (this as any).status = ContentStatus.PUBLISHED;
  return (this as any).save();
};

// 实例方法：增加浏览量
ContentSchema.methods.incrementView = function() {
  (this as any).viewCount += 1;
  return (this as any).save();
};

// 实例方法：增加点赞数
ContentSchema.methods.incrementLike = function() {
  (this as any).likeCount += 1;
  return (this as any).save();
};

// 实例方法：减少点赞数
ContentSchema.methods.decrementLike = function() {
  (this as any).likeCount = Math.max(0, (this as any).likeCount - 1);
  return (this as any).save();
};

// 静态方法：获取作者的内容
ContentSchema.statics.findByAuthorId = function(authorId: string) {
  return this.find({ authorId })
    .populate('authorId', 'username profile.realName');
};

// 静态方法：按类型获取内容
ContentSchema.statics.findByType = function(type: ContentType) {
  return this.find({ type, status: ContentStatus.PUBLISHED })
    .populate('authorId', 'username profile.realName')
    .sort({ createdAt: -1 });
};

// 静态方法：按分类获取内容
ContentSchema.statics.findByCategory = function(category: string) {
  return this.find({ category, status: ContentStatus.PUBLISHED })
    .populate('authorId', 'username profile.realName')
    .sort({ createdAt: -1 });
};

// 静态方法：搜索内容
ContentSchema.statics.search = function(query: string) {
  return this.find(
    { 
      $text: { $search: query },
      status: ContentStatus.PUBLISHED
    },
    { score: { $meta: 'textScore' } }
  )
    .populate('authorId', 'username profile.realName')
    .sort({ score: { $meta: 'textScore' } });
};

// 静态方法：获取热门内容
ContentSchema.statics.findPopular = function(limit: number = 10) {
  return this.find({ status: ContentStatus.PUBLISHED })
    .populate('authorId', 'username profile.realName')
    .sort({ viewCount: -1, likeCount: -1 })
    .limit(limit);
};

export const ContentModel = mongoose.model<Content>('Content', ContentSchema);