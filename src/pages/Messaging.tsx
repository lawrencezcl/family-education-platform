import React, { useState, useEffect } from 'react';
import useMessageStore from '../stores/messageStore';
import useAuthStore from '../stores/authStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import { toast } from 'sonner';
import { 
  PaperAirplaneIcon, 
  UserCircleIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { Message } from '../../shared/types';

const Messaging: React.FC = () => {
  const { user } = useAuthStore();
  const { 
    messages, 
    loading, 
    sendMessage, 
    markAsRead,
    fetchMessages 
  } = useMessageStore();

  const [selectedUser, setSelectedUser] = useState<string>('');
  const [messageContent, setMessageContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    // Mark messages as read when viewing
    const unreadMessages = messages.filter(msg => 
      msg.receiverId === user?._id && !msg.isRead
    );
    
    if (unreadMessages.length > 0) {
      unreadMessages.forEach(msg => {
        markAsRead(msg._id!);
      });
    }
  }, [messages, user, markAsRead]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !messageContent.trim()) {
      toast.error('请选择接收者并输入消息内容');
      return;
    }

    try {
      await sendMessage({
        receiver: selectedUser,
        content: messageContent.trim()
      });
      setMessageContent('');
      toast.success('消息发送成功！');
    } catch (error) {
      toast.error('消息发送失败，请重试');
    }
  };

  const getUniqueConversations = () => {
    const conversations = new Map<string, Message[]>();
    
    messages.forEach(message => {
      const otherUserId = message.senderId === user?._id ? message.receiverId : message.senderId;
      
      if (!conversations.has(otherUserId)) {
        conversations.set(otherUserId, []);
      }
      conversations.get(otherUserId)!.push(message as any);
    });

    return Array.from(conversations.entries()).map(([userId, userMessages]) => {
      const lastMessage = userMessages.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0];
      
      const unreadCount = userMessages.filter(msg => 
        msg.receiverId === user?._id && !msg.isRead
      ).length;

      return {
        userId,
        lastMessage,
        unreadCount,
        messages: userMessages.sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
      };
    }).sort((a, b) => 
      new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
  };

  const conversationsList = getUniqueConversations();
  const filteredConversations = conversationsList.filter(conversation =>
    conversation.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conversation.lastMessage.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (date: Date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffInHours = (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return '刚刚';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}小时前`;
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">消息中心</h1>
              <p className="text-sm text-gray-600">与家长、教师和其他用户沟通</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="p-4">
              <div className="mb-4">
                <Input
                  type="text"
                  placeholder="搜索对话..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                  <p className="mt-2 text-sm text-gray-600">加载中...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredConversations.map((conversation) => (
                    <div
                      key={conversation.userId}
                      onClick={() => setSelectedUser(conversation.userId)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedUser === conversation.userId
                          ? 'bg-blue-50 border-blue-200 border'
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">
                              {conversation.userId.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              用户 {conversation.userId.slice(-4)}
                            </p>
                            <p className="text-sm text-gray-600 truncate">
                              {conversation.lastMessage.content}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">
                            {formatTime(conversation.lastMessage.createdAt)}
                          </p>
                          {conversation.unreadCount > 0 && (
                            <Badge variant="primary" size="sm">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {filteredConversations.length === 0 && (
                    <div className="text-center py-8">
                      <UserCircleIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">暂无对话</p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Message Area */}
          <div className="lg:col-span-2">
            {selectedUser ? (
              <Card className="h-full flex flex-col">
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {filteredConversations.find(c => c.userId === selectedUser)?.userId.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900">
                      用户 {filteredConversations.find(c => c.userId === selectedUser)?.userId.slice(-4)}
                    </h3>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {filteredConversations.find(c => c.userId === selectedUser)?.messages.map((message) => (
                    <div
                      key={message._id}
                      className={`flex ${
                        message.senderId === user?._id ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.senderId === user?._id
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-200 text-gray-900'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <div className="flex items-center justify-end mt-1 space-x-1">
                          <span className={`text-xs ${
                            message.senderId === user?._id ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            {formatTime(new Date(message.createdAt))}
                          </span>
                          {message.senderId === user?._id && (
                            message.isRead ? (
                              <CheckCircleIcon className="w-3 h-3 text-blue-100" />
                            ) : (
                              <ClockIcon className="w-3 h-3 text-blue-100" />
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                  <div className="flex space-x-3">
                    <div className="flex-1">
                      <Input
                        type="text"
                        placeholder="输入消息..."
                        value={messageContent}
                        onChange={(e) => setMessageContent(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <Button type="submit" variant="primary">
                      <PaperAirplaneIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </form>
              </Card>
            ) : (
              <Card className="h-full flex items-center justify-center">
                <div className="text-center">
                  <UserCircleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">选择一个对话</h3>
                  <p className="text-gray-600">从左侧选择一个用户开始聊天</p>
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* New Message Form */}
        <Card className="mt-6 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">发送新消息</h3>
          <form onSubmit={handleSendMessage} className="space-y-4">
            <div>
              <label htmlFor="receiver" className="block text-sm font-medium text-gray-700 mb-1">
                接收者
              </label>
              <select
                id="receiver"
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">选择接收者</option>
                {filteredConversations.map((conversation) => (
                  <option key={conversation.userId} value={conversation.userId}>
                    用户 {conversation.userId.slice(-4)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                消息内容
              </label>
              <textarea
                id="message"
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="输入您的消息..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                required
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="primary">
                <PaperAirplaneIcon className="w-4 h-4 mr-2" />
                发送消息
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Messaging;