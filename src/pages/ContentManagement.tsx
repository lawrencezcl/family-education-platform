import React, { useState, useEffect } from 'react';
import useContentStore from '../stores/contentStore';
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
  BookOpenIcon,
  VideoCameraIcon,
  DocumentTextIcon,
  PlayIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { Content, ContentType } from '../../shared/types';

const ContentManagement: React.FC = () => {
  const { user } = useAuthStore();
  const { 
    contents, 
    loading, 
    createContent, 
    updateContent, 
    deleteContent,
    fetchContents 
  } = useContentStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<Content | null>(null);
  const [viewingContent, setViewingContent] = useState<Content | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'article' as ContentType,
    content: '',
    mediaUrl: '',
    tags: '',
    targetAge: { min: 3, max: 18 },
    difficulty: 'beginner'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<ContentType | 'all'>('all');

  useEffect(() => {
    fetchContents();
  }, [fetchContents]);

  const handleCreateContent = () => {
    setEditingContent(null);
    setFormData({
      title: '',
      description: '',
      type: ContentType.ARTICLE,
      content: '',
      mediaUrl: '',
      tags: '',
      targetAge: { min: 3, max: 18 },
      difficulty: 'beginner'
    });
    setIsModalOpen(true);
  };

  const handleEditContent = (content: Content) => {
    setEditingContent(content);
    setFormData({
      title: content.title,
      description: content.description,
      type: content.type,
      content: content.content,
      mediaUrl: content.metadata?.thumbnail || '',
      tags: content.tags.join(', '),
      targetAge: content.metadata?.targetAge ? JSON.parse(content.metadata.targetAge) : { min: 3, max: 18 },
      difficulty: content.metadata?.difficulty || 'beginner'
    });
    setIsModalOpen(true);
  };

  const handleViewContent = (content: Content) => {
    setViewingContent(content);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const contentData = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      };

      if (editingContent) {
        await updateContent(editingContent._id!, contentData);
        toast.success('内容更新成功！');
      } else {
        await createContent(contentData);
        toast.success('内容创建成功！');
      }
      setIsModalOpen(false);
    } catch (error) {
      toast.error('操作失败，请重试');
    }
  };

  const handleDeleteContent = async (contentId: string) => {
    if (window.confirm('确定要删除这个内容吗？')) {
      try {
        await deleteContent(contentId);
        toast.success('内容删除成功！');
      } catch (error) {
        toast.error('删除失败，请重试');
      }
    }
  };

  const getTypeIcon = (type: ContentType) => {
    switch (type) {
      case 'video':
        return <VideoCameraIcon className="w-5 h-5" />;
      case 'article':
        return <DocumentTextIcon className="w-5 h-5" />;
      case 'interactive':
        return <PlayIcon className="w-5 h-5" />;
      default:
        return <BookOpenIcon className="w-5 h-5" />;
    }
  };

  const getTypeBadge = (type: ContentType) => {
    switch (type) {
      case 'video':
        return <Badge variant="primary">视频</Badge>;
      case 'article':
        return <Badge variant="success">文章</Badge>;
      case 'interactive':
        return <Badge variant="warning">互动</Badge>;
      default:
        return <Badge variant="default">其他</Badge>;
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return <Badge variant="success">初级</Badge>;
      case 'intermediate':
        return <Badge variant="warning">中级</Badge>;
      case 'advanced':
        return <Badge variant="danger">高级</Badge>;
      default:
        return <Badge variant="default">未知</Badge>;
    }
  };

  const filteredContents = contents.filter(content => {
    const matchesSearch = content.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         content.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         content.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = selectedType === 'all' || content.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">学习资源</h1>
              <p className="text-sm text-gray-600">浏览和管理教育内容</p>
            </div>
            {(user?.role === 'teacher' || user?.role === 'admin') && (
              <Button onClick={handleCreateContent} variant="primary">
                <PlusIcon className="w-4 h-4 mr-2" />
                创建内容
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter */}
        <Card className="p-6 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="搜索内容标题、描述或标签..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as ContentType | 'all')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">所有类型</option>
                <option value="article">文章</option>
                <option value="video">视频</option>
                <option value="interactive">互动</option>
              </select>
            </div>
          </div>
        </Card>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">加载中...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredContents.map((content) => (
              <Card key={content._id} className="p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    {getTypeIcon(content.type as ContentType)}
                    <h3 className="text-lg font-semibold text-gray-900">{content.title}</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getTypeBadge(content.type as ContentType)}
                    {(user?.role === 'teacher' || user?.role === 'admin') && (
                      <div className="flex space-x-1">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleEditContent(content as any)}
                        >
                          <PencilIcon className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleDeleteContent(content._id!)}
                        >
                          <TrashIcon className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-gray-600 mb-4 line-clamp-3">{content.description}</p>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-500">难度：</span>
                    {getDifficultyBadge(content.metadata?.difficulty || 'medium')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">适合年龄：</span>
                    <span className="font-medium">{content.metadata?.targetAge || '3-18'}岁</span>
                  </div>
                  {content.tags.length > 0 && (
                    <div>
                      <span className="text-gray-500">标签：</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {content.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" size="sm">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <span className="text-xs text-gray-500">
                    {new Date(content.createdAt).toLocaleDateString()}
                  </span>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleViewContent(content as any)}
                  >
                    <EyeIcon className="w-4 h-4 mr-1" />
                    查看
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {filteredContents.length === 0 && !loading && (
          <div className="text-center py-12">
            <BookOpenIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无内容</h3>
            <p className="text-gray-600 mb-4">还没有找到匹配的内容，尝试调整搜索条件或创建新内容。</p>
            {(user?.role === 'teacher' || user?.role === 'admin') && (
              <Button onClick={handleCreateContent} variant="primary">
                <PlusIcon className="w-4 h-4 mr-2" />
                创建内容
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Content Modal */}
      <Modal isOpen={!!viewingContent} onClose={() => setViewingContent(null)}>
        {viewingContent && (
          <div className="p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-semibold text-gray-900">{viewingContent.title}</h2>
              <div className="flex items-center space-x-2">
                {getTypeBadge(viewingContent.type)}
                {getDifficultyBadge(viewingContent.metadata?.difficulty || 'beginner')}
              </div>
            </div>

            <p className="text-gray-600 mb-6">{viewingContent.description}</p>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">内容详情</h3>
              <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: viewingContent.content }} />
            </div>

            {viewingContent.metadata?.thumbnail && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">媒体资源</h3>
                <div className="bg-gray-100 rounded-lg p-4">
                  <a 
                    href={viewingContent.metadata?.thumbnail} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-500 underline"
                  >
                    查看媒体文件
                  </a>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center text-sm text-gray-500">
              <span>适合年龄：{viewingContent.metadata?.targetAge ? JSON.parse(viewingContent.metadata.targetAge).min : 3}-{viewingContent.metadata?.targetAge ? JSON.parse(viewingContent.metadata.targetAge).max : 18}岁</span>
              <span>创建时间：{new Date(viewingContent.createdAt).toLocaleDateString()}</span>
            </div>

            {viewingContent.tags.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">标签</h4>
                <div className="flex flex-wrap gap-2">
                  {viewingContent.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Create/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {editingContent ? '编辑内容' : '创建内容'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                内容标题
              </label>
              <Input
                id="title"
                name="title"
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="请输入内容标题"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                内容描述
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="请输入内容描述"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                rows={2}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                  内容类型
                </label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as Content['type'] }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="article">文章</option>
                  <option value="video">视频</option>
                  <option value="interactive">互动</option>
                </select>
              </div>

              <div>
                <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-1">
                  难度等级
                </label>
                <select
                  id="difficulty"
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="beginner">初级</option>
                  <option value="intermediate">中级</option>
                  <option value="advanced">高级</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="targetAgeMin" className="block text-sm font-medium text-gray-700 mb-1">
                  最小年龄
                </label>
                <Input
                  id="targetAgeMin"
                  name="targetAgeMin"
                  type="number"
                  min="1"
                  max="18"
                  value={formData.targetAge.min}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    targetAge: { ...prev.targetAge, min: parseInt(e.target.value) }
                  }))}
                  required
                />
              </div>

              <div>
                <label htmlFor="targetAgeMax" className="block text-sm font-medium text-gray-700 mb-1">
                  最大年龄
                </label>
                <Input
                  id="targetAgeMax"
                  name="targetAgeMax"
                  type="number"
                  min="1"
                  max="18"
                  value={formData.targetAge.max}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    targetAge: { ...prev.targetAge, max: parseInt(e.target.value) }
                  }))}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                内容正文
              </label>
              <textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="请输入内容正文（支持HTML格式）"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                rows={6}
                required
              />
            </div>

            <div>
              <label htmlFor="mediaUrl" className="block text-sm font-medium text-gray-700 mb-1">
                媒体链接（可选）
              </label>
              <Input
                id="mediaUrl"
                name="mediaUrl"
                type="url"
                value={formData.mediaUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, mediaUrl: e.target.value }))}
                placeholder="请输入媒体文件链接"
              />
            </div>

            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                标签（用逗号分隔）
              </label>
              <Input
                id="tags"
                name="tags"
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="例如：数学, 小学, 基础"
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
                {editingContent ? '更新' : '创建'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default ContentManagement;