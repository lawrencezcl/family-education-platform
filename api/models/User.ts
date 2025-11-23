import mongoose, { Schema, Document } from 'mongoose';
import { User, UserRole, UserStatus } from '../../shared/types';

// 用户资料子文档模式
const UserProfileSchema = new Schema({
  avatar: { type: String, default: '' },
  realName: { type: String, required: true },
  phone: { type: String, default: '' },
  birthday: { type: Date },
  grade: { type: String, default: '' },
  school: { type: String, default: '' },
  address: { type: String, default: '' },
  bio: { type: String, default: '' }
}, { _id: false });

// 用户主文档模式
const UserSchema = new Schema<User>({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20,
    match: /^[a-zA-Z0-9_]+$/
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.STUDENT,
    required: true
  },
  profile: {
    type: UserProfileSchema,
    required: true
  },
  status: {
    type: String,
    enum: Object.values(UserStatus),
    default: UserStatus.ACTIVE
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      return ret;
    }
  }
});

// 索引配置
UserSchema.index({ username: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ status: 1 });
UserSchema.index({ createdAt: -1 });

// 静态方法
UserSchema.statics.findByUsername = function(username: string) {
  return this.findOne({ username });
};

UserSchema.statics.findByEmail = function(email: string) {
  return this.findOne({ email });
};

// 实例方法
UserSchema.methods.toPublicJSON = function() {
  const userObject = this.toJSON();
  delete userObject.password;
  return userObject;
};

export const UserModel = mongoose.model<User>('User', UserSchema);