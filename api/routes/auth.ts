import { Router } from 'express';
import { UserModel } from '../models/User';
import { generateToken, generateRefreshToken, hashPassword, verifyPassword, verifyRefreshToken } from '../utils/auth';
import { successResponse, errorResponse, ErrorResponse, asyncHandler, validateRequest } from '../utils/response';
import { UserRole } from '../../shared/types';

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    用户注册
 * @access  Public
 */
router.post('/register', asyncHandler(async (req: any, res: any) => {
  const { username, email, password, role, realName } = req.body;

  // 验证必填字段
  const validation = validateRequest(['username', 'email', 'password', 'realName'], req.body);
  if (!validation.valid) {
    return res.status(400).json(errorResponse(`缺少必填字段: ${validation.missing.join(', ')}`));
  }

  // 验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json(errorResponse('邮箱格式不正确'));
  }

  // 验证用户名格式
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  if (!usernameRegex.test(username)) {
    return res.status(400).json(errorResponse('用户名必须是3-20个字符，只能包含字母、数字和下划线'));
  }

  // 验证密码长度
  if (password.length < 6) {
    return res.status(400).json(errorResponse('密码长度至少为6位'));
  }

  // 验证角色有效性
  const validRoles = Object.values(UserRole);
  const userRole = role || UserRole.STUDENT;
  if (!validRoles.includes(userRole)) {
    return res.status(400).json(errorResponse('无效的用户角色'));
  }

  try {
    // 检查用户名是否已存在
    const existingUser = await UserModel.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(409).json(errorResponse('用户名已存在'));
      }
      if (existingUser.email === email) {
        return res.status(409).json(errorResponse('邮箱已被注册'));
      }
    }

    // 加密密码
    const hashedPassword = await hashPassword(password);

    // 创建用户
    const newUser = new UserModel({
      username,
      email,
      password: hashedPassword,
      role: userRole,
      profile: {
        realName: realName.trim(),
        avatar: '',
        phone: '',
        grade: '',
        school: '',
        address: '',
        bio: ''
      }
    });

    const savedUser = await newUser.save();

    // 生成令牌
    const tokenPayload = {
      userId: savedUser._id.toString(),
      username: savedUser.username,
      email: savedUser.email,
      role: savedUser.role
    };

    const token = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(savedUser._id.toString());

    // 返回用户信息（不包含密码）
    const userResponse = {
      _id: savedUser._id,
      username: savedUser.username,
      email: savedUser.email,
      role: savedUser.role,
      profile: savedUser.profile,
      status: savedUser.status,
      createdAt: savedUser.createdAt
    };

    res.status(201).json(successResponse({
      user: userResponse,
      token,
      refreshToken
    }, '用户注册成功'));

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('注册过程中发生错误'));
  }
}));

/**
 * @route   POST /api/auth/login
 * @desc    用户登录
 * @access  Public
 */
router.post('/login', asyncHandler(async (req: any, res: any) => {
  const { login, password } = req.body; // login可以是用户名或邮箱

  // 验证必填字段
  if (!login || !password) {
    return res.status(400).json(errorResponse('用户名/邮箱和密码为必填项'));
  }

  try {
    // 查找用户
    const user = await UserModel.findOne({
      $or: [{ username: login }, { email: login }]
    });

    if (!user) {
      return res.status(401).json(errorResponse('用户名/邮箱或密码错误'));
    }

    // 检查用户状态
    if (user.status !== 'active') {
      return res.status(403).json(errorResponse('账户已被禁用，请联系管理员'));
    }

    // 验证密码
    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json(errorResponse('用户名/邮箱或密码错误'));
    }

    // 生成令牌
    const tokenPayload = {
      userId: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role
    };

    const token = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(user._id.toString());

    // 返回用户信息（不包含密码）
    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      profile: user.profile,
      status: user.status,
      createdAt: user.createdAt
    };

    res.json(successResponse({
      user: userResponse,
      token,
      refreshToken
    }, '登录成功'));

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('登录过程中发生错误'));
  }
}));

/**
 * @route   POST /api/auth/refresh
 * @desc    刷新访问令牌
 * @access  Public
 */
router.post('/refresh', asyncHandler(async (req: any, res: any) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json(errorResponse('刷新令牌为必填项'));
  }

  try {
    // 验证刷新令牌
    const decoded = verifyRefreshToken(refreshToken);
    
    // 查找用户
    const user = await UserModel.findById(decoded.userId);
    if (!user) {
      return res.status(401).json(errorResponse('用户不存在'));
    }

    // 检查用户状态
    if (user.status !== 'active') {
      return res.status(403).json(errorResponse('账户已被禁用'));
    }

    // 生成新的访问令牌
    const tokenPayload = {
      userId: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role
    };

    const newToken = generateToken(tokenPayload);

    res.json(successResponse({
      token: newToken
    }, '令牌刷新成功'));

  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json(errorResponse('无效的刷新令牌'));
  }
}));

/**
 * @route   GET /api/auth/profile
 * @desc    获取当前用户信息
 * @access  Private
 */
router.get('/profile', asyncHandler(async (req: any, res: any) => {
  try {
    const user = await UserModel.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('用户不存在'));
    }

    // 返回用户信息（不包含密码）
    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      profile: user.profile,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    res.json(successResponse(userResponse));

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取用户信息失败'));
  }
}));

/**
 * @route   PUT /api/auth/profile
 * @desc    更新用户信息
 * @access  Private
 */
router.put('/profile', asyncHandler(async (req: any, res: any) => {
  const { profile } = req.body;

  if (!profile) {
    return res.status(400).json(errorResponse('用户信息为必填项'));
  }

  try {
    const user = await UserModel.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('用户不存在'));
    }

    // 更新用户信息
    if (profile.realName) (user as any).profile.realName = profile.realName.trim();
    if (profile.phone !== undefined) (user as any).profile.phone = profile.phone;
    if (profile.birthday !== undefined) (user as any).profile.birthday = profile.birthday;
    if (profile.grade !== undefined) (user as any).profile.grade = profile.grade;
    if (profile.school !== undefined) (user as any).profile.school = profile.school;
    if (profile.address !== undefined) (user as any).profile.address = profile.address;
    if (profile.bio !== undefined) (user as any).profile.bio = profile.bio;
    if (profile.avatar !== undefined) (user as any).profile.avatar = profile.avatar;

    const updatedUser = await (user as any).save();

    // 返回更新后的用户信息
    const userResponse = {
      _id: updatedUser._id,
      username: updatedUser.username,
      email: updatedUser.email,
      role: updatedUser.role,
      profile: updatedUser.profile,
      status: updatedUser.status,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt
    };

    res.json(successResponse(userResponse, '用户信息更新成功'));

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('更新用户信息失败'));
  }
}));

/**
 * @route   POST /api/auth/change-password
 * @desc    修改密码
 * @access  Private
 */
router.post('/change-password', asyncHandler(async (req: any, res: any) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json(errorResponse('当前密码和新密码为必填项'));
  }

  if (newPassword.length < 6) {
    return res.status(400).json(errorResponse('新密码长度至少为6位'));
  }

  try {
    const user = await UserModel.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('用户不存在'));
    }

    // 验证当前密码
    const isCurrentPasswordValid = await verifyPassword(currentPassword, (user as any).password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json(errorResponse('当前密码错误'));
    }

    // 加密新密码
    const hashedNewPassword = await hashPassword(newPassword);
    
    // 更新密码
    (user as any).password = hashedNewPassword;
    await (user as any).save();

    res.json(successResponse(null, '密码修改成功'));

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('修改密码失败'));
  }
}));

export default router;
