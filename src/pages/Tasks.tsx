import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';
import useTaskStore from '@/stores/taskStore';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { UserRole, TaskStatus } from '../../shared/types';
import { toast } from 'sonner';

const Tasks: React.FC = () => {
  const { user } = useAuthStore();
  const { tasks, fetchTasks, updateTaskStatus, createTask, isLoading } = useTaskStore();
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    deadline: '',
    points: 10,
    priority: 'medium' as any,
    assignedTo: ''
  });

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const canCreateTask = user?.role === UserRole.PARENT || user?.role === UserRole.TEACHER;

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newTask.title || !newTask.deadline) {
      toast.error('请填写任务标题和截止日期');
      return;
    }

    try {
      await createTask({
        title: newTask.title,
        description: newTask.description,
        deadline: new Date(newTask.deadline),
        points: newTask.points,
        priority: newTask.priority,
        status: TaskStatus.DRAFT,
        assignedTo: newTask.assignedTo,
        createdBy: user!._id!
      });
      
      toast.success('任务创建成功！');
      setShowCreateModal(false);
      setNewTask({
        title: '',
        description: '',
        deadline: '',
        points: 10,
        priority: 'medium',
        assignedTo: ''
      });
    } catch (error) {
      toast.error('创建任务失败，请重试');
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      toast.success('任务状态已更新');
    } catch (error) {
      toast.error('更新任务状态失败');
    }
  };

  const getStatusBadge = (status: TaskStatus) => {
    const variants = {
      [TaskStatus.DRAFT]: 'warning' as const,
      [TaskStatus.PUBLISHED]: 'info' as const,
      [TaskStatus.IN_PROGRESS]: 'info' as const,
      [TaskStatus.COMPLETED]: 'success' as const,
      [TaskStatus.OVERDUE]: 'danger' as const
    };
    
    const labels = {
      [TaskStatus.DRAFT]: '草稿',
      [TaskStatus.PUBLISHED]: '已发布',
      [TaskStatus.IN_PROGRESS]: '进行中',
      [TaskStatus.COMPLETED]: '已完成',
      [TaskStatus.OVERDUE]: '已逾期'
    };

    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, string> = {
      'high': 'danger',
      'medium': 'warning',
      'low': 'info'
    };
    
    const labels: Record<string, string> = {
      'high': '高',
      'medium': '中',
      'low': '低'
    };

    return <Badge variant={variants[priority] as any}>{labels[priority]}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">任务管理</h1>
              <p className="text-gray-600">管理和跟踪您的学习任务</p>
            </div>
            <div className="flex items-center space-x-4">
              {canCreateTask && (
                <Button
                  variant="primary"
                  onClick={() => setShowCreateModal(true)}
                >
                  创建任务
                </Button>
              )}
              <Link to="/dashboard">
                <Button variant="outline">
                  返回首页
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { key: 'all', label: '全部任务' },
                { key: 'pending', label: '待完成' },
                { key: 'completed', label: '已完成' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key as any)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    filter === tab.key
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tasks Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                  <div className="flex space-x-2">
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                    <div className="h-6 bg-gray-200 rounded w-12"></div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTasks.map(task => (
              <Card key={task._id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                  <div className="flex space-x-2">
                    {getStatusBadge(task.status as TaskStatus)}
                    {getPriorityBadge((task as any).priority || 'medium')}
                  </div>
                </div>
                
                <p className="text-gray-600 mb-4 line-clamp-3">{task.description}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">截止日期:</span>
                    <span className="font-medium">{new Date(task.deadline).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">奖励积分:</span>
                    <span className="font-medium text-indigo-600">{task.points}</span>
                  </div>
                  {task.assignees && task.assignees.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">分配给:</span>
                      <span className="font-medium">{task.assignees.map(a => a.username).join(', ')}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  {task.status === TaskStatus.DRAFT && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleStatusChange(task._id!, TaskStatus.IN_PROGRESS)}
                    >
                      开始任务
                    </Button>
                  )}
                  {task.status === TaskStatus.IN_PROGRESS && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleStatusChange(task._id!, TaskStatus.COMPLETED)}
                    >
                      完成任务
                    </Button>
                  )}
                  <Link to={`/tasks/${task._id}`}>
                    <Button variant="outline" size="sm">
                      查看详情
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">暂无任务</h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' ? '还没有创建任何任务' : 
               filter === 'pending' ? '没有待完成的任务' : '没有已完成的任务'}
            </p>
            {canCreateTask && filter === 'all' && (
              <Button
                variant="primary"
                onClick={() => setShowCreateModal(true)}
              >
                创建第一个任务
              </Button>
            )}
          </Card>
        )}
      </div>

      {/* Create Task Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="创建新任务"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              任务标题 *
            </label>
            <input
              type="text"
              id="title"
              value={newTask.title}
              onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              任务描述
            </label>
            <textarea
              id="description"
              value={newTask.description}
              onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">
                截止日期 *
              </label>
              <input
                type="date"
                id="deadline"
                value={newTask.deadline}
                onChange={(e) => setNewTask(prev => ({ ...prev, deadline: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label htmlFor="points" className="block text-sm font-medium text-gray-700 mb-1">
                奖励积分
              </label>
              <input
                type="number"
                id="points"
                value={newTask.points}
                onChange={(e) => setNewTask(prev => ({ ...prev, points: parseInt(e.target.value) }))}
                min="1"
                max="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                优先级
              </label>
              <select
                id="priority"
                value={newTask.priority}
                onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
              </select>
            </div>

            <div>
              <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700 mb-1">
                分配给
              </label>
              <input
                type="text"
                id="assignedTo"
                value={newTask.assignedTo}
                onChange={(e) => setNewTask(prev => ({ ...prev, assignedTo: e.target.value }))}
                placeholder="用户名（可选）"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCreateModal(false)}
            >
              取消
            </Button>
            <Button type="submit" variant="primary">
              创建任务
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Tasks;