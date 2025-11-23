import React, { useState, useEffect } from 'react';
import useTaskStore from '../stores/taskStore';
import useAuthStore from '../stores/authStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { toast } from 'sonner';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';
import { Task, TaskStatus, TaskType } from '../../shared/types';

const TaskManagement: React.FC = () => {
  const { user } = useAuthStore();
  const { 
    tasks, 
    loading, 
    createTask, 
    updateTask, 
    deleteTask,
    fetchTasks 
  } = useTaskStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'academic' as Task['type'],
    points: 10,
    deadline: '',
    assignee: ''
  });

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = () => {
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      type: TaskType.HOMEWORK,
      points: 10,
      deadline: '',
      assignee: ''
    });
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      type: task.type,
      points: task.points,
      deadline: task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
      assignee: task.assignees[0] || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await updateTask(editingTask._id!, formData);
        toast.success('任务更新成功！');
      } else {
        await createTask(formData);
        toast.success('任务创建成功！');
      }
      setIsModalOpen(false);
    } catch (error) {
      toast.error('操作失败，请重试');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('确定要删除这个任务吗？')) {
      try {
        await deleteTask(taskId);
        toast.success('任务删除成功！');
      } catch (error) {
        toast.error('删除失败，请重试');
      }
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await updateTask(taskId, { status: newStatus });
      toast.success('任务状态更新成功！');
    } catch (error) {
      toast.error('状态更新失败，请重试');
    }
  };

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.DRAFT:
        return <Badge variant="warning">草稿</Badge>;
      case TaskStatus.PUBLISHED:
        return <Badge variant="primary">已发布</Badge>;
      case TaskStatus.IN_PROGRESS:
        return <Badge variant="primary">进行中</Badge>;
      case TaskStatus.COMPLETED:
        return <Badge variant="success">已完成</Badge>;
      case TaskStatus.OVERDUE:
        return <Badge variant="danger">已逾期</Badge>;
      default:
        return <Badge variant="default">未知</Badge>;
    }
  };

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETED:
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case TaskStatus.IN_PROGRESS:
        return <ClockIcon className="w-5 h-5 text-blue-500" />;
      case TaskStatus.OVERDUE:
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">任务管理</h1>
              <p className="text-sm text-gray-600">管理和跟踪学习任务</p>
            </div>
            <Button onClick={handleCreateTask} variant="primary">
              <PlusIcon className="w-4 h-4 mr-2" />
              创建任务
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">加载中...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <Card key={task._id} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(task.status as TaskStatus)}
                    <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(task.status as TaskStatus)}
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleEditTask(task as any)}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDeleteTask(task._id!)}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 mb-4">{task.description}</p>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">类型：</span>
                    <span className="font-medium">
                      {task.type === 'academic' ? '学术' : 
                       task.type === 'behavioral' ? '行为' : 
                       task.type === 'creative' ? '创意' : '其他'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">积分：</span>
                    <span className="font-medium text-blue-600">{task.points}</span>
                  </div>
                  {task.deadline && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">截止日期：</span>
                      <span className="font-medium">
                        {new Date(task.deadline).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {task.assignees && task.assignees.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">分配给：</span>
                      <span className="font-medium">{task.assignees.map(a => a.username).join(', ')}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex space-x-2">
                    {task.status === TaskStatus.PUBLISHED && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleStatusChange(task._id!, TaskStatus.IN_PROGRESS)}
                      >
                        开始任务
                      </Button>
                    )}
                    {task.status === TaskStatus.IN_PROGRESS && (
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => handleStatusChange(task._id!, TaskStatus.COMPLETED)}
                      >
                        完成任务
                      </Button>
                    )}
                    {task.status !== TaskStatus.COMPLETED && task.status !== TaskStatus.OVERDUE && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleStatusChange(task._id!, TaskStatus.OVERDUE)}
                      >
                        取消任务
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {tasks.length === 0 && !loading && (
          <div className="text-center py-12">
            <ClipboardDocumentListIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无任务</h3>
            <p className="text-gray-600 mb-4">还没有创建任何任务，开始创建您的第一个任务吧！</p>
            <Button onClick={handleCreateTask} variant="primary">
              <PlusIcon className="w-4 h-4 mr-2" />
              创建任务
            </Button>
          </div>
        )}
      </div>

      {/* Task Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {editingTask ? '编辑任务' : '创建任务'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                任务标题
              </label>
              <Input
                id="title"
                name="title"
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="请输入任务标题"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                任务描述
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="请输入任务描述"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                  任务类型
                </label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as Task['type'] }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="academic">学术</option>
                  <option value="behavioral">行为</option>
                  <option value="creative">创意</option>
                  <option value="other">其他</option>
                </select>
              </div>

              <div>
                <label htmlFor="points" className="block text-sm font-medium text-gray-700 mb-1">
                  积分奖励
                </label>
                <Input
                  id="points"
                  name="points"
                  type="number"
                  required
                  min="1"
                  value={formData.points}
                  onChange={(e) => setFormData(prev => ({ ...prev, points: parseInt(e.target.value) }))}
                  placeholder="积分"
                />
              </div>
            </div>

            <div>
              <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">
                截止日期
              </label>
              <Input
                id="deadline"
                name="deadline"
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsModalOpen(false)}
              >
                取消
              </Button>
              <Button type="submit" variant="primary">
                {editingTask ? '更新' : '创建'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default TaskManagement;