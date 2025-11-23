import { Router } from 'express';
import { SubmissionModel } from '../models/Submission';
import { TaskModel } from '../models/Task';
import { UserModel } from '../models/User';
import { PointRecordModel } from '../models/PointRecord';
import { successResponse, errorResponse, ErrorResponse, asyncHandler, validateRequest } from '../utils/response';
import { authenticateToken, requireStudent } from '../middleware/auth';
import { SubmissionStatus, PointType } from '../../shared/types';

const router = Router();

/**
 * @route   GET /api/submissions
 * @desc    获取提交列表
 * @access  Private
 */
router.get('/', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { taskId, studentId, status } = req.query;

    // 构建查询条件
    const query: any = {};
    
    // 学生只能查看自己的提交
    if (req.user.role === 'student') {
      query.studentId = req.user.userId;
    }
    
    // 应用筛选条件
    if (taskId) {
      query.taskId = taskId;
    }
    
    if (studentId && (req.user.role === 'teacher' || req.user.role === 'admin')) {
      query.studentId = studentId;
    }
    
    if (status && Object.values(SubmissionStatus).includes(status)) {
      query.status = status;
    }

    const submissions = await SubmissionModel.find(query)
      .populate('studentId', 'username profile.realName')
      .populate('taskId', 'title subject points')
      .sort({ createdAt: -1 });

    res.json(successResponse(submissions));

  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取提交列表失败'));
  }
}));

/**
 * @route   GET /api/submissions/:id
 * @desc    获取提交详情
 * @access  Private
 */
router.get('/:id', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const submission = await SubmissionModel.findById(req.params.id)
      .populate('studentId', 'username profile.realName')
      .populate('taskId', 'title subject creatorId');

    if (!submission) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('提交不存在'));
    }

    // 权限检查
    const isOwner = (submission as any).studentId === req.user.userId;
    const isTeacher = req.user.role === 'teacher';
    const isAdmin = req.user.role === 'admin';
    const isTaskCreator = (submission as any).taskId.creatorId.toString() === req.user.userId;

    if (!isOwner && !isTeacher && !isAdmin && !isTaskCreator) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权查看此提交'));
    }

    res.json(successResponse(submission));

  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('获取提交详情失败'));
  }
}));

/**
 * @route   POST /api/submissions
 * @desc    创建提交（学生提交作业）
 * @access  Private (学生)
 */
router.post('/', authenticateToken, requireStudent, asyncHandler(async (req: any, res: any) => {
  try {
    const { taskId, content, attachments } = req.body;

    // 验证必填字段
    const validation = validateRequest(['taskId', 'content'], req.body);
    if (!validation.valid) {
      return res.status(400).json(errorResponse(`缺少必填字段: ${validation.missing.join(', ')}`));
    }

    // 检查任务是否存在
    const task = await TaskModel.findById(taskId);
    if (!task) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('任务不存在'));
    }

    // 检查学生是否被分配到该任务
    const isAssigned = (task as any).assignees.some((assignee: string) => 
      assignee === req.user.userId
    );
    
    if (!isAssigned) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('您未被分配到该任务'));
    }

    // 检查任务是否已过期
    if ((task as any).deadline < new Date()) {
      return res.status(400).json(errorResponse('该任务已过期，无法提交'));
    }

    // 检查是否已有提交
    const existingSubmission = await SubmissionModel.findOne({
      taskId,
      studentId: req.user.userId
    });

    if (existingSubmission && (existingSubmission as any).status !== SubmissionStatus.DRAFT) {
      return res.status(400).json(errorResponse('您已经提交过该任务'));
    }

    let submission;
    
    if (existingSubmission) {
      // 更新草稿
      (existingSubmission as any).content = content.trim();
      (existingSubmission as any).attachments = attachments || [];
      submission = await (existingSubmission as any).save();
    } else {
      // 创建新提交
      const newSubmission = new SubmissionModel({
        taskId,
        studentId: req.user.userId,
        content: content.trim(),
        attachments: attachments || [],
        status: SubmissionStatus.DRAFT
      });
      
      submission = await (newSubmission as any).save();
    }

    // 填充关联数据
    const populatedSubmission = await SubmissionModel.findById((submission as any)._id)
      .populate('studentId', 'username profile.realName')
      .populate('taskId', 'title subject');

    res.status(201).json(successResponse(populatedSubmission, '提交创建成功'));

  } catch (error) {
    console.error('Create submission error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('创建提交失败'));
  }
}));

/**
 * @route   PUT /api/submissions/:id
 * @desc    更新提交
 * @access  Private (学生)
 */
router.put('/:id', authenticateToken, requireStudent, asyncHandler(async (req: any, res: any) => {
  try {
    const { content, attachments } = req.body;

    const submission = await SubmissionModel.findById(req.params.id).populate('taskId', 'deadline') as any;

    if (!submission) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('提交不存在'));
    }

    // 权限检查：只能更新自己的提交
    if (submission.studentId.toString() !== req.user.userId) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权更新此提交'));
    }

    // 检查提交状态
    if (submission.status !== SubmissionStatus.DRAFT) {
      return res.status(400).json(errorResponse('只能更新草稿状态的提交'));
    }

    // 检查任务是否已过期
    const task = await TaskModel.findById(submission.taskId);
    if (task && (task as any).deadline < new Date()) {
      return res.status(400).json(errorResponse('该任务已过期，无法更新提交'));
    }

    // 更新提交
    if (content !== undefined) submission.content = content.trim();
    if (attachments !== undefined) submission.attachments = attachments;

    const updatedSubmission = await (submission as any).save();

    // 填充关联数据
    const populatedSubmission = await SubmissionModel.findById((updatedSubmission as any)._id)
      .populate('studentId', 'username profile.realName')
      .populate('taskId', 'title subject');

    res.json(successResponse(populatedSubmission, '提交更新成功'));

  } catch (error) {
    console.error('Update submission error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('更新提交失败'));
  }
}));

/**
 * @route   POST /api/submissions/:id/submit
 * @desc    正式提交作业
 * @access  Private (学生)
 */
router.post('/:id/submit', authenticateToken, requireStudent, asyncHandler(async (req: any, res: any) => {
  try {
    const submission = await SubmissionModel.findById(req.params.id).populate('taskId', 'deadline') as any;

    if (!submission) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('提交不存在'));
    }

    // 权限检查：只能提交自己的作业
    if (submission.studentId.toString() !== req.user.userId) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权提交此作业'));
    }

    // 检查提交状态
    if (submission.status !== SubmissionStatus.DRAFT) {
      return res.status(400).json(errorResponse('该作业已经提交过了'));
    }

    // 检查任务是否已过期
    const task = await TaskModel.findById(submission.taskId);
    if (task && (task as any).deadline < new Date()) {
      return res.status(400).json(errorResponse('该任务已过期，无法提交'));
    }

    // 提交作业
    await (submission as any).submit();

    // 填充关联数据
    const populatedSubmission = await SubmissionModel.findById((submission as any)._id)
      .populate('studentId', 'username profile.realName')
      .populate('taskId', 'title subject');

    res.json(successResponse(populatedSubmission, '作业提交成功'));

  } catch (error) {
    console.error('Submit submission error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('提交作业失败'));
  }
}));

/**
 * @route   POST /api/submissions/:id/grade
 * @desc    评分提交（教师或管理员）
 * @access  Private (教师或管理员)
 */
router.post('/:id/grade', authenticateToken, asyncHandler(async (req: any, res: any) => {
  try {
    const { score, feedback } = req.body;

    if (score === undefined || score < 0 || score > 100) {
      return res.status(400).json(errorResponse('评分必须在0-100之间'));
    }

    const submission = await SubmissionModel.findById(req.params.id).populate('taskId', 'creatorId points title') as any;

    if (!submission) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('提交不存在'));
    }

    // 检查任务权限
    const task = await TaskModel.findById(submission.taskId) as any;
    if (!task) {
      return res.status(404).json(ErrorResponse.NOT_FOUND('关联任务不存在'));
    }

    // 权限检查：只有任务的创建者、教师或管理员可以评分
    const isTaskCreator = (task.creatorId as any).toString() === req.user.userId;
    const isTeacher = req.user.role === 'teacher';
    const isAdmin = req.user.role === 'admin';

    if (!isTaskCreator && !isTeacher && !isAdmin) {
      return res.status(403).json(ErrorResponse.FORBIDDEN('无权评分此提交'));
    }

    // 检查提交状态
    if (submission.status !== 'submitted') {
      return res.status(400).json(errorResponse('只能对已提交的作业进行评分'));
    }

    // 评分
    await (submission as any).grade(score, feedback || '');

    // 如果任务有积分，给学生增加积分
    if (task.points > 0) {
      const earnedPoints = Math.round((score / 100) * task.points);
      
      const pointRecord = new PointRecordModel({
        userId: submission.studentId,
        type: PointType.TASK_COMPLETION,
        points: earnedPoints,
        description: `完成任务 "${task.title}" 获得 ${earnedPoints} 积分`,
        relatedId: submission._id
      });
      
      await (pointRecord as any).save();
    }

    // 填充关联数据
    const populatedSubmission = await SubmissionModel.findById(submission._id)
      .populate('studentId', 'username profile.realName')
      .populate('taskId', 'title subject');

    res.json(successResponse(populatedSubmission, '评分成功'));

  } catch (error) {
    console.error('Grade submission error:', error);
    res.status(500).json(ErrorResponse.INTERNAL_ERROR('评分失败'));
  }
}));

export default router;