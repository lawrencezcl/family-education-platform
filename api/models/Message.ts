import mongoose, { Schema, Document, Types } from 'mongoose';
import { Message, MessageType } from '../../shared/types';

const MessageSchema = new Schema<Message>({
  senderId: {
    type: String,
    ref: 'User',
    required: true
  },
  receiverId: {
    type: String,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: Object.values(MessageType),
    default: MessageType.TEXT
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  attachments: [{
    type: String,
    trim: true
  }],
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  }
}, {
  timestamps: true
});

// 索引配置
MessageSchema.index({ senderId: 1 });
MessageSchema.index({ receiverId: 1 });
MessageSchema.index({ isRead: 1 });
MessageSchema.index({ createdAt: -1 });
MessageSchema.index({ senderId: 1, receiverId: 1 });

// 实例方法：标记为已读
MessageSchema.methods.markAsRead = function() {
  (this as any).isRead = true;
  (this as any).readAt = new Date();
  return (this as any).save();
};

// 静态方法：获取用户的消息
MessageSchema.statics.findByUserId = function(userId: string, type: 'sent' | 'received' = 'received') {
  const query = type === 'sent' 
    ? { senderId: userId }
    : { receiverId: userId };
  
  return this.find(query)
    .populate('senderId receiverId', 'username profile.realName')
    .sort({ createdAt: -1 });
};

// 静态方法：获取两个用户之间的对话
MessageSchema.statics.findConversation = function(userId1: string, userId2: string) {
  return this.find({
    $or: [
      { senderId: userId1, receiverId: userId2 },
      { senderId: userId2, receiverId: userId1 }
    ]
  })
    .populate('senderId receiverId', 'username profile.realName')
    .sort({ createdAt: 1 });
};

// 静态方法：获取未读消息数量
MessageSchema.statics.getUnreadCount = function(userId: string) {
  return this.countDocuments({ receiverId: userId, isRead: false });
};

// 静态方法：批量标记为已读
MessageSchema.statics.markAllAsRead = function(userId: string, senderId?: string) {
  const query: any = { receiverId: userId, isRead: false };
  if (senderId) {
    query.senderId = senderId;
  }
  
  return this.updateMany(query, {
    isRead: true,
    readAt: new Date()
  });
};

export const MessageModel = mongoose.model<Message>('Message', MessageSchema);