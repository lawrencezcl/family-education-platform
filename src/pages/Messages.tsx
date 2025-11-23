import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';
import useMessageStore from '@/stores/messageStore';
import { Card } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { UserRole } from '../../shared/types';
import { toast } from 'sonner';

const Messages: React.FC = () => {
  const { user } = useAuthStore();
  const { messages, conversations, fetchMessages, fetchConversations, sendMessage, markAsRead, isLoading } = useMessageStore();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation);
      markAsRead(selectedConversation);
    }
  }, [selectedConversation, fetchMessages, markAsRead]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredConversations = conversations.filter(conversation =>
    conversation.otherUser.realName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conversation.otherUser.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      await sendMessage({
        receiverId: selectedConversation,
        content: newMessage.trim(),
        type: 'text'
      });
      setNewMessage('');
    } catch (error) {
      toast.error('发送消息失败，请重试');
    }
  };

  const getConversationName = (conversation: any) => {
    return conversation.otherUser.realName || conversation.otherUser.username;
  };

  const getLastMessagePreview = (conversation: any) => {
    const lastMessage = conversation.lastMessage;
    if (!lastMessage) return '暂无消息';
    
    const sender = lastMessage.senderId._id === user?._id ? '我' : (lastMessage.senderId.profile?.realName || lastMessage.senderId.username);
    return `${sender}: ${lastMessage.content}`;
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffInHours = (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) return '刚刚';
    if (diffInHours < 24) return messageDate.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    if (diffInHours < 48) return '昨天';
    return messageDate.toLocaleDateString('zh-CN');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">消息中心</h1>
              <p className="text-gray-600">与家人和老师保持联系</p>
            </div>
            <Link to="/dashboard">
              <Button variant="outline">
                返回首页
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px]">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="h-full flex flex-col">
              <div className="p-4 border-b">
                <h2 className="font-semibold text-gray-900 mb-3">对话列表</h2>
                <input
                  type="text"
                  placeholder="搜索对话..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              
              <div className="flex-1 overflow-y-auto">
                {isLoading ? (
                  <div className="p-4 space-y-3">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="animate-pulse">
                        <div className="h-12 bg-gray-200 rounded mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    ))}
                  </div>
                ) : filteredConversations.length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {filteredConversations.map(conversation => (
                      <div
                        key={conversation.otherUser._id}
                        onClick={() => setSelectedConversation(conversation.otherUser._id)}
                        className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedConversation === conversation.otherUser._id ? 'bg-indigo-50' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-medium text-gray-900 truncate">
                            {getConversationName(conversation)}
                          </h3>
                          {conversation.unreadCount > 0 && (
                            <Badge variant="danger" className="text-xs">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 truncate mb-1">
                          {getLastMessagePreview(conversation)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatTime(new Date(conversation.lastMessage?.createdAt))}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-gray-500">
                    <div className="text-4xl mb-2">💬</div>
                    <p>暂无对话</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Message Area */}
          <div className="lg:col-span-3">
            <Card className="h-full flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Message Header */}
                  <div className="p-4 border-b">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">
                        {getConversationName(conversations.find(c => c.otherUser._id === selectedConversation) || { otherUser: { realName: '未知' } })}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm">
                          语音通话
                        </Button>
                        <Button variant="outline" size="sm">
                          视频通话
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map(message => (
                      <div
                        key={message._id}
                        className={`flex ${
                          message.senderId === user?._id ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.senderId === user?._id
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-200 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p className={`text-xs mt-1 ${
                            message.senderId === user?._id ? 'text-indigo-200' : 'text-gray-500'
                          }`}>
                            {formatTime(new Date(message.createdAt))}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <form onSubmit={handleSendMessage} className="p-4 border-t">
                    <div className="flex space-x-3">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="输入消息..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <Button type="submit" variant="primary">
                        发送
                      </Button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <div className="text-6xl mb-4">💬</div>
                    <h3 className="text-lg font-medium mb-2">选择一个对话</h3>
                    <p>点击左侧的对话开始聊天</p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
              <div className="text-center">
                <div className="text-2xl mb-2">👨‍👩‍👧‍👦</div>
                <h3 className="font-medium text-gray-900 mb-1">家庭群聊</h3>
                <p className="text-sm text-gray-600">创建家庭群组聊天</p>
              </div>
            </Card>
            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
              <div className="text-center">
                <div className="text-2xl mb-2">👨‍🏫</div>
                <h3 className="font-medium text-gray-900 mb-1">联系老师</h3>
                <p className="text-sm text-gray-600">与老师直接沟通</p>
              </div>
            </Card>
            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
              <div className="text-center">
                <div className="text-2xl mb-2">📢</div>
                <h3 className="font-medium text-gray-900 mb-1">发布公告</h3>
                <p className="text-sm text-gray-600">向家庭成员发布通知</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;