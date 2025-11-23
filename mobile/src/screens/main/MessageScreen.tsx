import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Title, Paragraph, ActivityIndicator, Avatar, Text } from 'react-native-paper';
import { useAuthStore } from '../../store/authStore';
import { messageApi } from '../../services/api/messageApi';
import { Message } from '../../../../../shared/types';

export const MessageScreen: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const { user } = useAuthStore();

  const loadMessages = async (loadMore = false) => {
    try {
      const currentPage = loadMore ? page + 1 : 1;
      const response = await messageApi.getMessages({
        page: currentPage,
        limit: 20
      });
      
      const newMessages = response.data.data;
      
      if (loadMore) {
        setMessages(prev => [...prev, ...newMessages]);
        setPage(currentPage);
      } else {
        setMessages(newMessages);
        setPage(1);
      }
      
      setHasMore(newMessages.length === 20);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadMessages();
  };

  const loadMoreMessages = () => {
    if (hasMore && !isLoading) {
      loadMessages(true);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.senderId === user?._id;
    
    return (
      <Card
        style={[
          styles.messageCard,
          isOwnMessage ? styles.ownMessage : styles.otherMessage
        ]}
      >
        <Card.Content>
          <View style={styles.messageHeader}>
            <Avatar.Text
              size={32}
              label={item.senderName?.charAt(0) || 'U'}
              style={styles.avatar}
            />
            <View style={styles.messageInfo}>
              <Text style={styles.senderName}>{item.senderName}</Text>
              <Text style={styles.timestamp}>
                {new Date(item.createdAt!).toLocaleString()}
              </Text>
            </View>
          </View>
          
          <Paragraph style={styles.messageContent}>
            {item.content}
          </Paragraph>
          
          {item.attachmentUrl && (
            <Text style={styles.attachmentText}>
              📎 附件: {item.attachmentName}
            </Text>
          )}
        </Card.Content>
      </Card>
    );
  };

  if (isLoading && messages.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item._id!}
        contentContainerStyle={styles.messageList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={loadMoreMessages}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          hasMore && messages.length > 0 ? (
            <View style={styles.loadMoreContainer}>
              <ActivityIndicator />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无消息</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageList: {
    padding: 16,
  },
  messageCard: {
    marginBottom: 12,
    elevation: 2,
  },
  ownMessage: {
    backgroundColor: '#e3f2fd',
  },
  otherMessage: {
    backgroundColor: '#fff',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    marginRight: 8,
  },
  messageInfo: {
    flex: 1,
  },
  senderName: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
  },
  messageContent: {
    marginTop: 8,
  },
  attachmentText: {
    fontSize: 12,
    color: '#6200ee',
    marginTop: 4,
  },
  loadMoreContainer: {
    padding: 16,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
});