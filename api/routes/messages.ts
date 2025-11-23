import { Router } from 'express';
import { MessageModel } from '../models/Message';
import { UserModel } from '../models/User';
import { successResponse, errorResponse, ErrorResponse, asyncHandler, validateRequest, calculatePagination } from '../utils/response';
import { authenticateToken } from '../middleware/auth';
import { MessageType } from '../../shared/types';

const router = Router();

/**
 * @route   GET /api/messages
 * @desc    获取消息列表
 * @access  Private
 */
router.get('/', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      type, 
      senderId, 
      receiverId,
      conversationWith 
    } = req.query;

    // 构建查询条件
    const query: any = {};
    
    // 用户只能查看自己发送或接收的消息
    if (conversationWith) {
      // 获取与特定用户的对话
      query.$or = [
        { senderId: req.user.userId, receiverId: conversationWith },
        { senderId: conversationWith, receiverId: req.user.userId }
      ];
    } else {
      // 获取所有相关的消息
      query.$or = [
        { senderId: req.user.userId },
        { receiverId: req.user.userId }
      ];
    }
    
    // 应用筛选条件
    if (type && Object.values(MessageType).includes(type)) {
      query.type = type;
    }
    
    if (senderId && req.user.role === 'admin') {
      query.senderId = senderId;
    }
    
    if (receiverId && req.user.role === 'admin') {
      query.receiverId = receiverId;
    }

    const { skip, limit: pageLimit } = calculatePagination(parseInt(page), parseInt(limit));

    // 查询消息
    const [messages, total] = await Promise.all([
      MessageModel.find(query)
        .populate('senderId', 'username profile.realName')
        .populate('receiverId', 'username profile.realName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      MessageModel.countDocuments(query)
    ]);

    // 获取未读消息数量
    const unreadCount = await (MessageModel as any).getUnreadCount(req.user.userId);

    const response = {
      items: messages,
      total,
      page: parseInt(page),
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
      unreadCount
    };

    res.json(successResponse(response));

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取消息列表失败'));
  }
}));

/**
 * @route   GET /api/messages/:id
 * @desc    获取消息详情
 * @access  Private
 */
router.get('/:id', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const message = await MessageModel.findById(req.params.id)
      .populate('senderId', 'username profile.realName')
      .populate('receiverId', 'username profile.realName');

    if (!message) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('消息不存在'));
    }

    // 权限检查：只能查看自己发送或接收的消息
    const isSender = message.senderId === req.user.userId;
    const isReceiver = message.receiverId === req.user.userId;

    if (!isSender && !isReceiver) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权查看此消息'));
    }

    // 如果是接收者，标记为已读
    if (isReceiver && !message.isRead) {
      await (message as any).markAsRead();
    }

    res.json(successResponse(message));

  } catch (error) {
    console.error('Get message error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取消息详情失败'));
  }
}));

/**
 * @route   POST /api/messages
 * @desc    发送消息
 * @access  Private
 */
router.post('/', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { receiverId, content, type = MessageType.TEXT, attachments = [] } = req.body;

    // 验证必填字段
    const validation = validateRequest(['receiverId', 'content'], req.body);
    if (!validation.valid) {
      return res.status(400).json(errorResponse(`缺少必填字段: ${validation.missing.join(', ')}`));
    }

    // 检查接收者是否存在
    const receiver = await UserModel.findById(receiverId);
    if (!receiver) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('接收者不存在'));
    }

    // 不能给自己发送消息
    if (receiverId === req.user.userId) {
      return res.status(400).json(errorResponse('不能给自己发送消息'));
    }

    // 验证消息类型
    if (!Object.values(MessageType).includes(type)) {
      return res.status(400).json(errorResponse('无效的消息类型'));
    }

    // 创建消息
    const newMessage = new MessageModel({
      senderId: req.user.userId,
      receiverId,
      type,
      content: content.trim(),
      attachments,
      isRead: false
    });

    const savedMessage = await newMessage.save();

    // 填充关联数据
    const populatedMessage = await MessageModel.findById(savedMessage._id)
      .populate('senderId', 'username profile.realName')
      .populate('receiverId', 'username profile.realName');

    res.status(201).json(successResponse(populatedMessage, '消息发送成功'));

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('发送消息失败'));
  }
}));

/**
 * @route   PUT /api/messages/:id/read
 * @desc    标记消息为已读
 * @access  Private
 */
router.put('/:id/read', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const message = await MessageModel.findById(req.params.id);

    if (!message) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('消息不存在'));
    }

    // 权限检查：只能标记自己接收的消息为已读
    if (message.receiverId.toString() !== req.user.userId) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权标记此消息'));
    }

    // 如果已经是已读，直接返回
    if (message.isRead) {
      return res.json(successResponse(message, '消息已经是已读状态'));
    }

    // 标记为已读
    await (message as any).markAsRead();

    res.json(successResponse(message, '消息已标记为已读'));

  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('标记消息为已读失败'));
  }
}));

/**
 * @route   PUT /api/messages/mark-all-read
 * @desc    批量标记消息为已读
 * @access  Private
 */
router.put('/mark-all-read', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { senderId } = req.body;

    // 批量标记为已读
    const result = await (MessageModel as any).markAllAsRead(req.user.userId, senderId);

    res.json(successResponse({ 
      modifiedCount: result.modifiedCount 
    }, '批量标记已读成功'));

  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('批量标记已读失败'));
  }
}));

/**
 * @route   DELETE /api/messages/:id
 * @desc    删除消息
 * @access  Private
 */
router.delete('/:id', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const message = await MessageModel.findById(req.params.id);

    if (!message) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('消息不存在'));
    }

    // 权限检查：只能删除自己发送或接收的消息
    const isSender = message.senderId.toString() === req.user.userId;
    const isReceiver = message.receiverId.toString() === req.user.userId;

    if (!isSender && !isReceiver) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权删除此消息'));
    }

    await MessageModel.findByIdAndDelete(req.params.id);

    res.json(successResponse(null, '消息删除成功'));

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('删除消息失败'));
  }
}));

/**
 * @route   GET /api/messages/conversations
 * @desc    获取对话列表
 * @access  Private
 */
router.get('/conversations', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    // 获取用户参与的所有对话
    const conversations = await MessageModel.aggregate([
      {
        $match: {
          $or: [
            { senderId: req.user.userId },
            { receiverId: req.user.userId }
          ]
        }
      },
      {
        $addFields: {
          otherUserId: {
            $cond: [
              { $eq: ['$senderId', req.user.userId] },
              '$receiverId',
              '$senderId'
            ]
          }
        }
      },
      {
        $group: {
          _id: '$otherUserId',
          lastMessage: { $last: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$receiverId', req.user.userId] },
                    { $eq: ['$isRead', false] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'otherUser'
        }
      },
      {
        $unwind: '$otherUser'
      },
      {
        $project: {
          otherUser: {
            _id: 1,
            username: 1,
            'profile.realName': 1,
            'profile.avatar': 1
          },
          lastMessage: 1,
          unreadCount: 1
        }
      },
      {
        $sort: { 'lastMessage.createdAt': -1 }
      }
    ]);

    res.json(successResponse(conversations));

  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取对话列表失败'));
  }
}));

/**
 * @route   GET /api/messages/unread-count
 * @desc    获取未读消息数量
 * @access  Private
 */
router.get('/unread-count', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const unreadCount = await (MessageModel as any).getUnreadCount(req.user.userId);

    res.json(successResponse({ unreadCount }));

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取未读消息数量失败'));
  }
}));

export default router;