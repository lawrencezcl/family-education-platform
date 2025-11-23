import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractTokenFromHeader } from '../utils/auth';
import { UserModel } from '../models/User';
import { errorResponse, ErrorResponse } from '../utils/response';

/**
 * JWT认证中间件
 */
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json(ErrorResponse.UNAUTHORIZED('未提供认证令牌'));
    }

    const token = extractTokenFromHeader(authHeader);
    const decoded = verifyToken(token);

    // 查找用户
    const user = await UserModel.findById(decoded.userId);
    if (!user) {
      return res.status(401).json(ErrorResponse.UNAUTHORIZED('用户不存在'));
    }

    // 检查用户状态
    if ((user as any).status !== 'active') {
      return res.status(403).json(ErrorResponse.FORBIDDEN('账户已被禁用'));
    }

    // 将用户信息添加到请求对象
    req.user = {
      userId: (user as any)._id.toString(),
      username: (user as any).username,
      email: (user as any).email,
      role: (user as any).role
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    
    if (error.message === 'jwt expired') {
      return res.status(401).json(ErrorResponse.UNAUTHORIZED('令牌已过期'));
    }
    
    if (error.message === 'invalid token') {
      return res.status(401).json(ErrorResponse.UNAUTHORIZED('无效的令牌'));
    }
    
    return res.status(401).json(ErrorResponse.UNAUTHORIZED('认证失败'));
  }
};

/**
 * 角色权限中间件
 */
export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json(ErrorResponse.UNAUTHORIZED('未认证'));
    }

    const userRole = req.user.role;
    const hasPermission = roles.includes(userRole);

    if (!hasPermission) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('权限不足'));
    }

    next();
  };
};

/**
 * 可选认证中间件（用于需要认证但不强制的情况）
 */
export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return next(); // 没有令牌，继续处理
    }

    const token = extractTokenFromHeader(authHeader);
    const decoded = verifyToken(token);

    // 查找用户
    const user = await UserModel.findById(decoded.userId);
    if (user && (user as any).status === 'active') {
      req.user = {
        userId: (user as any)._id.toString(),
        username: (user as any).username,
        email: (user as any).email,
        role: (user as any).role
      };
    }

    next();
  } catch (error) {
    // 令牌无效，但不阻止请求继续
    next();
  }
};

/**
 * 管理员权限中间件
 */
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json(ErrorResponse.UNAUTHORIZED('未认证'));
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json(ErrorResponse.FORBIDDEN('需要管理员权限'));
  }

  next();
};

/**
 * 教师或管理员权限中间件
 */
export const requireTeacherOrAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json(ErrorResponse.UNAUTHORIZED('未认证'));
  }

  const allowedRoles = ['teacher', 'admin'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json(ErrorResponse.FORBIDDEN('需要教师或管理员权限'));
  }

  next();
};

/**
 * 家长或管理员权限中间件
 */
export const requireParentOrAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json(ErrorResponse.UNAUTHORIZED('未认证'));
  }

  const allowedRoles = ['parent', 'admin'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json(ErrorResponse.FORBIDDEN('需要家长或管理员权限'));
  }

  next();
};

/**
 * 学生权限中间件
 */
export const requireStudent = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json(ErrorResponse.UNAUTHORIZED('未认证'));
  }

  if (req.user.role !== 'student') {
    return res.status(403).json(ErrorResponse.FORBIDDEN('需要学生权限'));
  }

  next();
};

export default {
  authenticateToken,
  requireRole,
  optionalAuth,
  requireAdmin,
  requireTeacherOrAdmin,
  requireParentOrAdmin,
  requireStudent
};