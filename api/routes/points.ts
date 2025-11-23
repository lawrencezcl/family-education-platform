import { Router } from 'express';
import { PointRecordModel } from '../models/PointRecord';
import { UserModel } from '../models/User';
import { successResponse, errorResponse, ErrorResponse, asyncHandler, calculatePagination } from '../utils/response';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/**
 * @route   GET /api/points
 * @desc    获取用户的积分记录
 * @access  Private
 */
router.get('/', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user.userId;

    const { skip, limit: pageLimit } = calculatePagination(parseInt(page), parseInt(limit));

    // 获取积分记录
    const [records, total] = await Promise.all([
      PointRecordModel.find({ userId })
        .populate('userId', 'username profile.realName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      PointRecordModel.countDocuments({ userId })
    ]);

    // 获取用户总积分
    const userPoints = await (PointRecordModel as any).getUserPoints(userId);

    const response = {
      items: records,
      total,
      page: parseInt(page),
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
      totalPoints: userPoints.totalPoints
    };

    res.json(successResponse(response));

  } catch (error) {
    console.error('Get points error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取积分记录失败'));
  }
}));

/**
 * @route   GET /api/points/stats
 * @desc    获取用户的积分统计
 * @access  Private
 */
router.get('/stats', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const userId = req.user.userId;

    // 获取总积分和记录数
    const userPoints = await (PointRecordModel as any).getUserPoints(userId);

    // 获取按类型统计的积分
    const pointsByType = await (PointRecordModel as any).getPointsByType(userId);

    const stats = {
      totalPoints: userPoints.totalPoints,
      recordCount: userPoints.recordCount,
      pointsByType
    };

    res.json(successResponse(stats));

  } catch (error) {
    console.error('Get points stats error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取积分统计失败'));
  }
}));

/**
 * @route   POST /api/points/award
 * @desc    管理员给用户奖励积分
 * @access  Private (管理员)
 */
router.post('/award', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { userId, points, description } = req.body;

    // 验证权限
    if (req.user.role !== 'admin') {
      return res.status(403).json(ErrorResponse.FORBIDDEN('只有管理员可以奖励积分'));
    }

    // 验证参数
    if (!userId || points === undefined) {
      return res.status(400).json(errorResponse('用户ID和积分数为必填项'));
    }

    if (points <= 0 || points > 1000) {
      return res.status(400).json(errorResponse('奖励积分必须在1-1000之间'));
    }

    if (!description || description.trim().length < 5) {
      return res.status(400).json(errorResponse('奖励描述必须至少5个字符'));
    }

    // 检查用户是否存在
    const user = await UserModel.findById(userId);
    if (!user) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('用户不存在'));
    }

    // 创建积分记录
    const pointRecord = new PointRecordModel({
      userId,
      type: 'admin_award',
      points,
      description: description.trim(),
      relatedId: null
    });

    const savedRecord = await pointRecord.save();

    // 填充关联数据
    const populatedRecord = await PointRecordModel.findById(savedRecord._id)
      .populate('userId', 'username profile.realName');

    res.status(201).json(successResponse(populatedRecord, '积分奖励成功'));

  } catch (error) {
    console.error('Award points error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('奖励积分失败'));
  }
}));

/**
 * @route   GET /api/points/leaderboard
 * @desc    获取积分排行榜
 * @access  Private
 */
router.get('/leaderboard', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { limit = 20 } = req.query;
    const limitNum = parseInt(limit);

    if (limitNum < 1 || limitNum > 100) {
      return res.status(400).json(errorResponse('限制数量必须在1-100之间'));
    }

    // 获取积分排行榜
    const leaderboard = await PointRecordModel.aggregate([
      {
        $group: {
          _id: '$userId',
          totalPoints: { $sum: '$points' }
        }
      },
      {
        $match: {
          totalPoints: { $gt: 0 }
        }
      },
      {
        $sort: { totalPoints: -1 }
      },
      {
        $limit: limitNum
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $project: {
          userId: '$_id',
          username: '$user.username',
          realName: '$user.profile.realName',
          avatar: '$user.profile.avatar',
          totalPoints: 1,
          _id: 0
        }
      }
    ]);

    res.json(successResponse(leaderboard));

  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取排行榜失败'));
  }
}));

export default router;