import mongoose, { Schema, Document, Types } from 'mongoose';
import { PointRecord, PointType } from '../../shared/types';

const PointRecordSchema = new Schema<PointRecord>({
  userId: {
    type: String,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: Object.values(PointType),
    required: true
  },
  points: {
    type: Number,
    required: true,
    min: -1000,
    max: 1000
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  relatedId: {
    type: String
  }
}, {
  timestamps: true
});

// 索引配置
PointRecordSchema.index({ userId: 1 });
PointRecordSchema.index({ type: 1 });
PointRecordSchema.index({ createdAt: -1 });
PointRecordSchema.index({ userId: 1, createdAt: -1 });

// 静态方法：获取用户的积分记录
PointRecordSchema.statics.findByUserId = function(userId: string, limit: number = 50) {
  return this.find({ userId })
    .populate('userId', 'username profile.realName')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// 静态方法：获取用户的积分统计
PointRecordSchema.statics.getUserPoints = async function(userId: string) {
  const result = await this.aggregate([
    { $match: { userId: userId } },
    {
      $group: {
        _id: null,
        totalPoints: { $sum: '$points' },
        recordCount: { $sum: 1 }
      }
    }
  ]);
  
  return result.length > 0 ? result[0] : { totalPoints: 0, recordCount: 0 };
};

// 静态方法：按类型获取积分统计
PointRecordSchema.statics.getPointsByType = async function(userId: string) {
  return this.aggregate([
    { $match: { userId: userId } },
    {
      $group: {
        _id: '$type',
        totalPoints: { $sum: '$points' },
        count: { $sum: 1 }
      }
    },
    {
      $project: {
        type: '$_id',
        totalPoints: 1,
        count: 1,
        _id: 0
      }
    }
  ]);
};

export const PointRecordModel = mongoose.model<PointRecord>('PointRecord', PointRecordSchema);