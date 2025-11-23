import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Title, Paragraph, Button, Text, ActivityIndicator } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/MainNavigator';
import { contentApi } from '../../services/api/contentApi';
import { Content } from '../../../../../shared/types';

type ContentDetailScreenNavigationProp = NativeStackNavigationProp<MainStackParamList, 'ContentDetail'>;

interface Props {
  navigation: ContentDetailScreenNavigationProp;
  route: {
    params: {
      contentId: string;
    };
  };
}

export const ContentDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { contentId } = route.params;
  const [content, setContent] = useState<Content | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiking, setIsLiking] = useState(false);

  const loadContent = async () => {
    try {
      const response = await contentApi.getContent(contentId);
      setContent(response.data);
    } catch (error) {
      console.error('Failed to load content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, [contentId]);

  const handleLike = async () => {
    if (isLiking) return;
    
    setIsLiking(true);
    try {
      await contentApi.likeContent(contentId);
      await loadContent();
    } catch (error) {
      alert('点赞失败');
    } finally {
      setIsLiking(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!content) {
    return (
      <View style={styles.container}>
        <Text>内容不存在</Text>
        <Button onPress={() => navigation.goBack()}>返回</Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>{content.title}</Title>
          
          <View style={styles.meta}>
            <Text style={styles.metaItem}>作者: {content.author?.username || '未知'}</Text>
            <Text style={styles.metaItem}>
              {new Date(content.createdAt!).toLocaleDateString()}
            </Text>
            <Text style={styles.metaItem}>分类: {content.category}</Text>
          </View>

          <Paragraph style={styles.description}>{content.description}</Paragraph>
          
          {content.content && (
            <Paragraph style={styles.content}>{content.content}</Paragraph>
          )}

          {content.mediaUrls && content.mediaUrls.length > 0 && (
            <View style={styles.mediaContainer}>
              <Text style={styles.mediaTitle}>附件:</Text>
              {content.mediaUrls.map((url, index) => (
                <Text key={index} style={styles.mediaUrl}>
                  📎 {content.mediaNames?.[index] || `附件${index + 1}`}
                </Text>
              ))}
            </View>
          )}

          <View style={styles.actions}>
            <Button
              mode="outlined"
              onPress={handleLike}
              loading={isLiking}
              style={styles.likeButton}
            >
              👍 {content.likes} 点赞
            </Button>
            
            <Button
              mode="outlined"
              onPress={() => {/* TODO: 评论功能 */}}
              style={styles.commentButton}
            >
              💬 评论
            </Button>
          </View>

          <View style={styles.stats}>
            <Text style={styles.statText}>浏览: {content.views || 0}</Text>
            <Text style={styles.statText}>分享: {content.shares || 0}</Text>
          </View>
        </Card.Content>
      </Card>

      {content.comments && content.comments.length > 0 && (
        <Card style={styles.card}>
          <Card.Title title="评论" />
          <Card.Content>
            {content.comments.map((comment, index) => (
              <View key={index} style={styles.commentItem}>
                <Text style={styles.commentAuthor}>{comment.author?.username || '匿名用户'}:</Text>
                <Text style={styles.commentContent}>{comment.content}</Text>
                <Text style={styles.commentDate}>
                  {new Date(comment.createdAt).toLocaleString()}
                </Text>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}
    </ScrollView>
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
  card: {
    margin: 16,
    elevation: 2,
  },
  title: {
    marginBottom: 16,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  metaItem: {
    fontSize: 12,
    color: '#666',
  },
  description: {
    fontSize: 16,
    marginBottom: 16,
    color: '#333',
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  mediaContainer: {
    marginVertical: 16,
  },
  mediaTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  mediaUrl: {
    fontSize: 12,
    color: '#6200ee',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 16,
  },
  likeButton: {
    flex: 1,
    marginRight: 8,
  },
  commentButton: {
    flex: 1,
    marginLeft: 8,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  statText: {
    fontSize: 12,
    color: '#666',
  },
  commentItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  commentContent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  commentDate: {
    fontSize: 12,
    color: '#999',
  },
});