import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useContentStore from '@/stores/contentStore';
import useAuthStore from '@/stores/authStore';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { UserRole, ContentType } from '../../shared/types';

const Content: React.FC = () => {
  const { user } = useAuthStore();
  const { contents, fetchContents, isLoading } = useContentStore();
  const [filter, setFilter] = useState<'all' | string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchContents();
  }, [fetchContents]);

  const canCreateContent = user?.role === UserRole.TEACHER || user?.role === UserRole.ADMIN;

  const filteredContents = contents.filter(content => {
    const matchesCategory = filter === 'all' || content.category === filter;
    const matchesSearch = content.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         content.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCategoryBadge = (category: string) => {
    const variants: Record<string, string> = {
      'math': 'blue',
      'science': 'green',
      'language': 'purple',
      'art': 'pink',
      'history': 'orange',
      'geography': 'yellow',
      'music': 'indigo',
      'physical_education': 'red'
    };

    const labels: Record<string, string> = {
      'math': '数学',
      'science': '科学',
      'language': '语言',
      'art': '艺术',
      'history': '历史',
      'geography': '地理',
      'music': '音乐',
      'physical_education': '体育'
    };

    return <Badge variant={variants[category] as any}>{labels[category]}</Badge>;
  };

  const getTypeIcon = (type: ContentType) => {
    const icons = {
      [ContentType.VIDEO]: '🎥',
      [ContentType.AUDIO]: '🎵',
      [ContentType.ARTICLE]: '📄',
      [ContentType.IMAGE]: '🖼️',
      [ContentType.DOCUMENT]: '📎',
      [ContentType.INTERACTIVE]: '🎮'
    };
    return icons[type];
  };

  const getDifficultyLabel = (difficulty: string | number) => {
    const diff = typeof difficulty === 'string' ? parseInt(difficulty) : difficulty;
    if (diff <= 2) return '简单';
    if (diff <= 4) return '中等';
    return '困难';
  };

  const getDifficultyColor = (difficulty: string | number) => {
    const diff = typeof difficulty === 'string' ? parseInt(difficulty) : difficulty;
    if (diff <= 2) return 'green';
    if (diff <= 4) return 'yellow';
    return 'red';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">学习内容</h1>
              <p className="text-gray-600">探索丰富的教育资源</p>
            </div>
            <div className="flex items-center space-x-4">
              {canCreateContent && (
                <Link to="/content/create">
                  <Button variant="primary">
                    创建内容
                  </Button>
                </Link>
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
        {/* Search and Filter */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="搜索学习内容..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">所有分类</option>
                {['math', 'science', 'language', 'art', 'history', 'geography', 'music', 'physical_education'].map(category => (
                  <option key={category} value={category}>
                    {{
                      'math': '数学',
                      'science': '科学',
                      'language': '语言',
                      'art': '艺术',
                      'history': '历史',
                      'geography': '地理',
                      'music': '音乐',
                      'physical_education': '体育'
                    }[category as string]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-indigo-100 text-indigo-800'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              全部
            </button>
            {['math', 'science', 'language', 'art', 'history', 'geography', 'music', 'physical_education'].map(category => (
              <button
                key={category}
                onClick={() => setFilter(category)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  filter === category
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {{
                  'math': '数学',
                  'science': '科学',
                  'language': '语言',
                  'art': '艺术',
                  'history': '历史',
                  'geography': '地理',
                  'music': '音乐',
                  'physical_education': '体育'
                }[category as string]}
              </button>
            ))}
          </div>
        </div>

        {/* Content Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <Card key={i} className="overflow-hidden">
                <div className="animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    <div className="flex space-x-2">
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                      <div className="h-6 bg-gray-200 rounded w-12"></div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredContents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredContents.map(content => (
              <Card key={content._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                {/* Content Preview */}
                <div className="h-48 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-2">{getTypeIcon(content.type as ContentType)}</div>
                    <div className="text-sm text-gray-600">
                      {{
                        [ContentType.VIDEO]: '视频',
                        [ContentType.AUDIO]: '音频',
                        [ContentType.ARTICLE]: '文本',
                        [ContentType.IMAGE]: '图片',
                        [ContentType.DOCUMENT]: '文档',
                        [ContentType.INTERACTIVE]: '互动'
                      }[content.type]}
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{content.title}</h3>
                    <Badge variant={getDifficultyColor(content.metadata?.difficulty || 'medium')} className="ml-2">
                      {getDifficultyLabel(content.metadata?.difficulty || 'medium')}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3 line-clamp-3">{content.description}</p>
                  
                  <div className="flex items-center justify-between mb-3">
                    {getCategoryBadge(content.category)}
                    <div className="flex items-center text-sm text-gray-500">
                      <span>👁️ {content.viewCount || 0}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>时长: {content.metadata?.duration || 0}分钟</span>
                    <span>积分: {(content.metadata as any)?.points || 0}</span>
                  </div>

                  <div className="flex space-x-2">
                    <Link to={`/content/${content._id}`} className="flex-1">
                      <Button variant="primary" size="sm" className="w-full">
                        开始学习
                      </Button>
                    </Link>
                    <Button variant="outline" size="sm">
                      收藏
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">暂无内容</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm ? '没有找到匹配的学习内容' : '还没有添加任何学习内容'}
            </p>
            {canCreateContent && (
              <Link to="/content/create">
                <Button variant="primary">
                  创建第一个内容
                </Button>
              </Link>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default Content;