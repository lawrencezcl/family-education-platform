import React, { useEffect } from 'react';
import useAuthStore from '../stores/authStore';
import useTaskStore from '../stores/taskStore';
import useContentStore from '../stores/contentStore';
import useMessageStore from '../stores/messageStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { Link } from 'react-router-dom';
import { 
  BookOpenIcon, 
  ClipboardDocumentListIcon, 
  ChatBubbleLeftRightIcon,
  TrophyIcon,
  UserGroupIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';

const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { tasks, fetchTasks } = useTaskStore();
  const { contents, fetchContents } = useContentStore();
  const { messages, fetchMessages } = useMessageStore();

  useEffect(() => {
    fetchTasks();
    fetchContents();
    fetchMessages();
  }, [fetchTasks, fetchContents, fetchMessages]);

  const pendingTasks = tasks.filter(task => task.status === 'pending').length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const unreadMessages = messages.filter(msg => !msg.isRead).length;

  const stats = [
    {
      title: '待完成任务',
      value: pendingTasks,
      icon: ClipboardDocumentListIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      title: '已完成任务',
      value: completedTasks,
      icon: TrophyIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: '未读消息',
      value: unreadMessages,
      icon: ChatBubbleLeftRightIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: '学习资源',
      value: contents.length,
      icon: BookOpenIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  const quickActions = [
    {
      title: '创建任务',
      description: '为孩子创建新的学习任务',
      icon: ClipboardDocumentListIcon,
      link: '/tasks/create',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      title: '浏览资源',
      description: '查看教育内容和学习材料',
      icon: BookOpenIcon,
      link: '/content',
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      title: '发送消息',
      description: '与老师或其他家长沟通',
      icon: ChatBubbleLeftRightIcon,
      link: '/messages',
      color: 'bg-purple-500 hover:bg-purple-600'
    },
    {
      title: '查看进度',
      description: '查看孩子的学习进度',
      icon: CalendarDaysIcon,
      link: '/progress',
      color: 'bg-orange-500 hover:bg-orange-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">家庭共育合伙人</h1>
              <p className="text-sm text-gray-600">欢迎回来，{user?.username}！</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="primary">{user?.role === 'parent' ? '家长' : user?.role === 'teacher' ? '教师' : '管理员'}</Badge>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user?.username?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="p-6">
                <div className="flex items-center">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">快速操作</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Link key={index} to={action.link}>
                  <Card className="p-6 hover:shadow-md transition-shadow cursor-pointer">
                    <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-3`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
                    <p className="text-sm text-gray-600">{action.description}</p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">最近任务</h2>
              <Link to="/tasks" className="text-blue-600 hover:text-blue-500 text-sm font-medium">
                查看全部
              </Link>
            </div>
            <Card className="p-4">
              {tasks.slice(0, 3).length > 0 ? (
                <div className="space-y-3">
                  {tasks.slice(0, 3).map((task) => (
                    <div key={task._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <h3 className="font-medium text-gray-900">{task.title}</h3>
                        <p className="text-sm text-gray-600">{task.description}</p>
                      </div>
                      <Badge 
                        variant={task.status === 'completed' ? 'success' : task.status === 'in_progress' ? 'warning' : 'default'}
                      >
                        {task.status === 'completed' ? '已完成' : task.status === 'in_progress' ? '进行中' : '待开始'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">暂无任务</p>
              )}
            </Card>
          </div>

          {/* Recent Messages */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">最近消息</h2>
              <Link to="/messages" className="text-blue-600 hover:text-blue-500 text-sm font-medium">
                查看全部
              </Link>
            </div>
            <Card className="p-4">
              {messages.slice(0, 3).length > 0 ? (
                <div className="space-y-3">
                  {messages.slice(0, 3).map((message) => (
                    <div key={message._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-medium text-gray-900">{message.senderId}</h3>
                          {!message.isRead && <Badge variant="primary">新</Badge>}
                        </div>
                        <p className="text-sm text-gray-600 truncate">{message.content}</p>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(message.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">暂无消息</p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;