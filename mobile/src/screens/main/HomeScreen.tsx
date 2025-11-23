import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Title, Paragraph, Button, ActivityIndicator, Text } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/MainNavigator';
import { useAuthStore } from '../../store/authStore';
import { contentApi } from '../../services/api/contentApi';
import { Content, ContentCategory } from '../../../../../shared/types';

type HomeScreenNavigationProp = NativeStackNavigationProp<MainStackParamList, 'MainTabs'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [contents, setContents] = useState<Content[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const { user } = useAuthStore();

  const loadContents = async () => {
    try {
      const response = await contentApi.getContents({
        category: ContentCategory.EDUCATION,
        status: 'published',
        limit: 10
      });
      setContents(response.data.data);
    } catch (error) {
      console.error('Failed to load contents:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadContents();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadContents();
  };

  const handleContentPress = (contentId: string) => {
    navigation.navigate('ContentDetail', { contentId });
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Title>欢迎回来！</Title>
        <Text>你好，{user?.username}</Text>
      </View>

      <View style={styles.section}>
        <Title>最新教育内容</Title>
        {contents.map((content) => (
          <Card
            key={content._id}
            style={styles.contentCard}
            onPress={() => handleContentPress(content._id!)}
          >
            <Card.Content>
              <Title>{content.title}</Title>
              <Paragraph>{content.description}</Paragraph>
              <Text style={styles.meta}>
                {new Date(content.createdAt!).toLocaleDateString()}
              </Text>
            </Card.Content>
          </Card>
        ))}
      </View>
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
  header: {
    padding: 16,
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  section: {
    paddingHorizontal: 16,
  },
  contentCard: {
    marginBottom: 12,
    elevation: 2,
  },
  meta: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
});