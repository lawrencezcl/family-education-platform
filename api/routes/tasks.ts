import { Router } from 'express';
import { TaskModel } from '../models/Task';
import { SubmissionModel } from '../models/Submission';
import { UserModel } from '../models/User';
import { successResponse, errorResponse, ErrorResponse, asyncHandler, validateRequest, calculatePagination } from '../utils/response';
import { authenticateToken, requireTeacherOrAdmin } from '../middleware/auth';
import { TaskStatus, TaskType } from '../../shared/types';

const router = Router();

/**
 * @route   GET /api/tasks
 * @desc    获取任务列表
 * @access  Private
 */
router.get('/', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      type, 
      subject, 
      creatorId, 
      assigneeId 
    } = req.query;

    // 构建查询条件
    const query: any = {};
    
    // 如果用户是学生，只显示分配给他们的任务
    if (req.user.role === 'student') {
      query.assignees = req.user.userId;
    }
    
    // 如果用户是家长，显示分配给其孩子的任务
    if (req.user.role === 'parent') {
      // 这里需要实现家长-孩子关系逻辑
      // 暂时显示所有任务
    }
    
    // 应用筛选条件
    if (status && Object.values(TaskStatus).includes(status)) {
      query.status = status;
    }
    
    if (type && Object.values(TaskType).includes(type)) {
      query.type = type;
    }
    
    if (subject) {
      query.subject = { $regex: subject, $options: 'i' };
    }
    
    if (creatorId) {
      query.creatorId = creatorId;
    }
    
    if (assigneeId) {
      query.assignees = assigneeId;
    }

    const { skip, limit: pageLimit } = calculatePagination(parseInt(page), parseInt(limit));

    // 查询任务
    const [tasks, total] = await Promise.all([
      TaskModel.find(query)
        .populate('creatorId', 'username profile.realName')
        .populate('assignees', 'username profile.realName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      TaskModel.countDocuments(query)
    ]);

    const response = {
      items: tasks,
      total,
      page: parseInt(page),
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit)
    };

    res.json(successResponse(response));

  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取任务列表失败'));
  }
}));

/**
 * @route   GET /api/tasks/:id
 * @desc    获取任务详情
 * @access  Private
 */
router.get('/:id', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const task = await TaskModel.findById(req.params.id)
      .populate('creatorId', 'username profile.realName')
      .populate('assignees', 'username profile.realName') as any;

    if (!task) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('任务不存在'));
    }

    // 权限检查：只有创建者、参与者或管理员可以查看
    const isCreator = task.creatorId._id.toString() === req.user.userId;
    const isAssignee = task.assignees.some((assignee: any) => assignee._id.toString() === req.user.userId);
    const isAdmin = req.user.role === 'admin';
    const isTeacher = req.user.role === 'teacher';

    if (!isCreator && !isAssignee && !isAdmin && !isTeacher) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权查看此任务'));
    }

    res.json(successResponse(task));

  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取任务详情失败'));
  }
}));

/**
 * @route   POST /api/tasks
 * @desc    创建任务
 * @access  Private (教师或管理员)
 */
router.post('/', authenticateToken, requireTeacherOrAdmin, asyncHandler(async (req: any, res: any) => {
  try {
    const { title, description, type, subject, difficulty, deadline, assignees, points } = req.body;

    // 验证必填字段
    const validation = validateRequest(['title', 'description', 'type', 'subject', 'deadline'], req.body);
    if (!validation.valid) {
      return res.status(400).json(errorResponse(`缺少必填字段: ${validation.missing.join(', ')}`));
    }

    // 验证任务类型
    if (!Object.values(TaskType).includes(type)) {
      return res.status(400).json(errorResponse('无效的任务类型'));
    }

    // 验证截止日期
    const deadlineDate = new Date(deadline);
    if (deadlineDate <= new Date()) {
      return res.status(400).json(errorResponse('截止日期必须是未来的时间'));
    }

    // 验证分配的用户是否存在且是学生
    if (assignees && assignees.length > 0) {
      const students = await UserModel.find({ 
        _id: { $in: assignees }, 
        role: 'student' 
      });
      
      if (students.length !== assignees.length) {
        return res.status(400).json(errorResponse('部分分配的用户不存在或不是学生'));
      }
    }

    // 创建任务
    const newTask = new TaskModel({
      title: title.trim(),
      description: description.trim(),
      type,
      subject: subject.trim(),
      difficulty: difficulty || 'medium',
      deadline: deadlineDate,
      creatorId: req.user.userId,
      assignees: assignees || [],
      attachments: [],
      status: TaskStatus.PUBLISHED,
      points: points || 0
    });

    const savedTask = await (newTask as any).save();

    // 填充关联数据
    const populatedTask = await TaskModel.findById((savedTask as any)._id)
      .populate('creatorId', 'username profile.realName')
      .populate('assignees', 'username profile.realName');

    res.status(201).json(successResponse(populatedTask, '任务创建成功'));

  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('创建任务失败'));
  }
}));

/**
 * @route   PUT /api/tasks/:id
 * @desc    更新任务
 * @access  Private (创建者或管理员)
 */
router.put('/:id', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const task = await TaskModel.findById(req.params.id);

    if (!task) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('任务不存在'));
    }

    // 权限检查：只有创建者或管理员可以更新
    const isCreator = (task as any).creatorId === req.user.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAdmin) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权更新此任务'));
    }

    // 只能更新特定字段
    const allowedUpdates = ['title', 'description', 'difficulty', 'deadline', 'points'];
    const updates: any = {};

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // 验证截止日期
    if (updates.deadline) {
      const deadlineDate = new Date(updates.deadline);
      if (deadlineDate <= new Date()) {
        return res.status(400).json(errorResponse('截止日期必须是未来的时间'));
      }
      updates.deadline = deadlineDate;
    }

    // 更新任务
    Object.assign(task, updates);
    const updatedTask = await (task as any).save();

    // 填充关联数据
    const populatedTask = await TaskModel.findById((updatedTask as any)._id)
      .populate('creatorId', 'username profile.realName')
      .populate('assignees', 'username profile.realName');

    res.json(successResponse(populatedTask, '任务更新成功'));

  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('更新任务失败'));
  }
}));

/**
 * @route   DELETE /api/tasks/:id
 * @desc    删除任务
 * @access  Private (创建者或管理员)
 */
router.delete('/:id', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const task = await TaskModel.findById(req.params.id);

    if (!task) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('任务不存在'));
    }

    // 权限检查：只有创建者或管理员可以删除
    const isCreator = (task as any).creatorId === req.user.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAdmin) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权删除此任务'));
    }

    // 检查是否有相关的提交
    const submissionCount = await SubmissionModel.countDocuments({ taskId: req.params.id });
    if (submissionCount > 0) {
      return res.status(400).json(errorResponse('该任务已有学生提交，无法删除'));
    }

    await TaskModel.findByIdAndDelete(req.params.id);

    res.json(successResponse(null, '任务删除成功'));

  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('删除任务失败'));
  }
}));

/**
 * @route   GET /api/tasks/:id/submissions
 * @desc    获取任务的提交列表
 * @access  Private (创建者或管理员)
 */
router.get('/:id/submissions', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const task = await TaskModel.findById(req.params.id);

    if (!task) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('任务不存在'));
    }

    // 权限检查：只有创建者或管理员可以查看提交
    const isCreator = (task as any).creatorId === req.user.userId;
    const isAdmin = req.user.role === 'admin';
    const isTeacher = req.user.role === 'teacher';

    if (!isCreator && !isAdmin && !isTeacher) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权查看此任务的提交'));
    }

    const submissions = await SubmissionModel.find({ taskId: req.params.id })
      .populate('studentId', 'username profile.realName')
      .populate('taskId', 'title subject')
      .sort({ createdAt: -1 });

    res.json(successResponse(submissions));

  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取提交列表失败'));
  }
}));

/**
 * @route   GET /api/tasks/upcoming
 * @desc    获取即将到期的任务
 * @access  Private
 */
router.get('/upcoming', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { days = 7 } = req.query;
    const daysNum = parseInt(days);

    if (daysNum < 1 || daysNum > 30) {
      return res.status(400).json(errorResponse('天数必须在1-30之间'));
    }

    // 获取即将到期的任务
    const upcomingTasks = await (TaskModel as any).findUpcoming(daysNum);

    // 过滤用户有权限查看的任务
    let filteredTasks = upcomingTasks;
    
    if (req.user.role === 'student') {
      filteredTasks = upcomingTasks.filter(task => 
        task.assignees.some((assignee: any) => assignee._id.toString() === req.user.userId)
      );
    }

    res.json(successResponse(filteredTasks));

  } catch (error) {
    console.error('Get upcoming tasks error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取即将到期的任务失败'));
  }
}));

export default router;