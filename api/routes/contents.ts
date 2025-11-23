import { Router } from 'express';
import { ContentModel } from '../models/Content';
import { UserModel } from '../models/User';
import { successResponse, errorResponse, ErrorResponse, asyncHandler, validateRequest, calculatePagination } from '../utils/response';
import { authenticateToken, requireTeacherOrAdmin } from '../middleware/auth';
import { ContentType, ContentStatus } from '../../shared/types';

const router = Router();

/**
 * @route   GET /api/contents
 * @desc    获取内容列表
 * @access  Public
 */
router.get('/', asyncHandler(async (req: any, res: any) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      type, 
      category, 
      authorId, 
      search, 
      tags 
    } = req.query;

    // 构建查询条件
    const query: any = { status: ContentStatus.PUBLISHED };
    
    // 应用筛选条件
    if (type && Object.values(ContentType).includes(type)) {
      query.type = type;
    }
    
    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }
    
    if (authorId) {
      query.authorId = authorId;
    }
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (tags) {
      const tagArray = tags.split(',').map((tag: string) => tag.trim());
      query.tags = { $in: tagArray };
    }

    const { skip, limit: pageLimit } = calculatePagination(parseInt(page), parseInt(limit));

    // 查询内容
    const [contents, total] = await Promise.all([
      ContentModel.find(query)
        .populate('authorId', 'username profile.realName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      ContentModel.countDocuments(query)
    ]);

    const response = {
      items: contents,
      total,
      page: parseInt(page),
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit)
    };

    res.json(successResponse(response));

  } catch (error) {
    console.error('Get contents error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取内容列表失败'));
  }
}));

/**
 * @route   GET /api/contents/:id
 * @desc    获取内容详情
 * @access  Public
 */
router.get('/:id', asyncHandler(async (req: any, res: any) => {
  try {
    const content = await ContentModel.findById(req.params.id)
      .populate('authorId', 'username profile.realName');

    if (!content) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('内容不存在'));
    }

    // 只有发布状态的内容才能被公开访问
    if (content.status !== ContentStatus.PUBLISHED) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('内容不存在'));
    }

    // 增加浏览量
    await (content as any).incrementView();

    res.json(successResponse(content));

  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取内容详情失败'));
  }
}));

/**
 * @route   POST /api/contents
 * @desc    创建内容
 * @access  Private (教师或管理员)
 */
router.post('/', authenticateToken, requireTeacherOrAdmin, asyncHandler(async (req: any, res: any) => {
  try {
    const { title, description, type, category, tags, content, metadata } = req.body;

    // 验证必填字段
    const validation = validateRequest(['title', 'description', 'type', 'category', 'content'], req.body);
    if (!validation.valid) {
      return res.status(400).json(errorResponse(`缺少必填字段: ${validation.missing.join(', ')}`));
    }

    // 验证内容类型
    if (!Object.values(ContentType).includes(type)) {
      return res.status(400).json(errorResponse('无效的内容类型'));
    }

    // 创建内容
    const newContent = new ContentModel({
      title: title.trim(),
      description: description.trim(),
      type,
      category: category.trim(),
      tags: tags || [],
      content: content.trim(),
      authorId: req.user.userId,
      attachments: [],
      metadata: metadata || {},
      status: ContentStatus.PUBLISHED,
      viewCount: 0,
      likeCount: 0
    });

    const savedContent = await newContent.save();

    // 填充关联数据
    const populatedContent = await ContentModel.findById(savedContent._id)
      .populate('authorId', 'username profile.realName');

    res.status(201).json(successResponse(populatedContent, '内容创建成功'));

  } catch (error) {
    console.error('Create content error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('创建内容失败'));
  }
}));

/**
 * @route   PUT /api/contents/:id
 * @desc    更新内容
 * @access  Private (作者或管理员)
 */
router.put('/:id', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const content = await ContentModel.findById(req.params.id);

    if (!content) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('内容不存在'));
    }

    // 权限检查：只有作者或管理员可以更新
    const isAuthor = content.authorId.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权更新此内容'));
    }

    // 只能更新特定字段
    const allowedUpdates = ['title', 'description', 'category', 'tags', 'content', 'metadata'];
    const updates: any = {};

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // 更新内容
    Object.assign(content, updates);
    const updatedContent = await content.save();

    // 填充关联数据
    const populatedContent = await ContentModel.findById(updatedContent._id)
      .populate('authorId', 'username profile.realName');

    res.json(successResponse(populatedContent, '内容更新成功'));

  } catch (error) {
    console.error('Update content error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('更新内容失败'));
  }
}));

/**
 * @route   DELETE /api/contents/:id
 * @desc    删除内容
 * @access  Private (作者或管理员)
 */
router.delete('/:id', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const content = await ContentModel.findById(req.params.id);

    if (!content) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('内容不存在'));
    }

    // 权限检查：只有作者或管理员可以删除
    const isAuthor = content.authorId.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权删除此内容'));
    }

    await ContentModel.findByIdAndDelete(req.params.id);

    res.json(successResponse(null, '内容删除成功'));

  } catch (error) {
    console.error('Delete content error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('删除内容失败'));
  }
}));

/**
 * @route   POST /api/contents/:id/like
 * @desc    点赞内容
 * @access  Private
 */
router.post('/:id/like', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const content = await ContentModel.findById(req.params.id);

    if (!content) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('内容不存在'));
    }

    if (content.status !== ContentStatus.PUBLISHED) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('内容不存在'));
    }

    // 增加点赞数
    await (content as any).incrementLike();

    res.json(successResponse({ likeCount: content.likeCount }, '点赞成功'));

  } catch (error) {
    console.error('Like content error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('点赞失败'));
  }
}));

/**
 * @route   POST /api/contents/:id/unlike
 * @desc    取消点赞内容
 * @access  Private
 */
router.post('/:id/unlike', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const content = await ContentModel.findById(req.params.id);

    if (!content) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('内容不存在'));
    }

    if (content.status !== ContentStatus.PUBLISHED) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('内容不存在'));
    }

    // 减少点赞数
    await (content as any).decrementLike();

    res.json(successResponse({ likeCount: content.likeCount }, '取消点赞成功'));

  } catch (error) {
    console.error('Unlike content error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('取消点赞失败'));
  }
}));

/**
 * @route   GET /api/contents/categories
 * @desc    获取内容分类列表
 * @access  Public
 */
router.get('/categories', asyncHandler(async (req: any, res: any) => {
  try {
    const categories = await ContentModel.distinct('category', { status: ContentStatus.PUBLISHED });
    
    res.json(successResponse(categories));

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取分类列表失败'));
  }
}));

/**
 * @route   GET /api/contents/popular
 * @desc    获取热门内容
 * @access  Public
 */
router.get('/popular', asyncHandler(async (req: any, res: any) => {
  try {
    const { limit = 10 } = req.query;
    const limitNum = parseInt(limit);

    if (limitNum < 1 || limitNum > 50) {
      return res.status(400).json(errorResponse('限制数量必须在1-50之间'));
    }

    const popularContents = await (ContentModel as any).findPopular(limitNum);

    res.json(successResponse(popularContents));

  } catch (error) {
    console.error('Get popular contents error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取热门内容失败'));
  }
}));

/**
 * @route   GET /api/contents/author/:authorId
 * @desc    获取作者的内容列表
 * @access  Public
 */
router.get('/author/:authorId', asyncHandler(async (req: any, res: any) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { authorId } = req.params;

    const { skip, limit: pageLimit } = calculatePagination(parseInt(page), parseInt(limit));

    // 查询作者的内容（只显示已发布的内容）
    const [contents, total] = await Promise.all([
      ContentModel.find({ authorId, status: ContentStatus.PUBLISHED })
        .populate('authorId', 'username profile.realName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      ContentModel.countDocuments({ authorId, status: ContentStatus.PUBLISHED })
    ]);

    const response = {
      items: contents,
      total,
      page: parseInt(page),
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit)
    };

    res.json(successResponse(response));

  } catch (error) {
    console.error('Get author contents error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取作者内容列表失败'));
  }
}));

export default router;