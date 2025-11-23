import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Text } from 'react-native';
import { Card, Title, Paragraph, Button, FAB, ActivityIndicator, Chip } from 'react-native-paper';
import { useIsFocused } from '@react-navigation/native';
import { taskAPI } from '../services/api';
import { Task, TaskStatus, TaskType } from '../../../../../shared/types';

interface Props {
  navigation: any;
}

export default function TaskScreen({ navigation }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadTasks();
    }
  }, [isFocused]);

  const loadTasks = async () => {
    try {
      const response = await taskAPI.getTasks({ page: 1, limit: 20 });
      setTasks(response.data.data);
    } catch (error) {
      console.error('加载任务失败:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTasks();
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PUBLISHED:
        return '#3B82F6';
      case TaskStatus.IN_PROGRESS:
        return '#F59E0B';
      case TaskStatus.COMPLETED:
        return '#10B981';
      case TaskStatus.OVERDUE:
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PUBLISHED:
        return '已发布';
      case TaskStatus.IN_PROGRESS:
        return '进行中';
      case TaskStatus.COMPLETED:
        return '已完成';
      case TaskStatus.OVERDUE:
        return '已逾期';
      default:
        return '草稿';
    }
  };

  const getTypeText = (type: TaskType) => {
    switch (type) {
      case TaskType.HOMEWORK:
        return '作业';
      case TaskType.READING:
        return '阅读';
      case TaskType.EXERCISE:
        return '运动';
      case TaskType.HOUSEWORK:
        return '家务';
      case TaskType.CREATIVE:
        return '创意';
      default:
        return '其他';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN');
  };

  const renderTask = ({ item }: { item: Task }) => (
    <Card style={styles.taskCard} onPress={() => navigation.navigate('TaskDetail', { taskId: item._id })}>
      <Card.Content>
        <View style={styles.taskHeader}>
          <Title style={styles.taskTitle}>{item.title}</Title>
          <Chip 
            style={[styles.statusChip, { backgroundColor: getStatusColor(item.status) + '20' }]}
            textStyle={{ color: getStatusColor(item.status) }}
          >
            {getStatusText(item.status)}
          </Chip>
        </View>
        
        <Paragraph style={styles.taskDescription} numberOfLines={2}>
          {item.description}
        </Paragraph>
        
        <View style={styles.taskMeta}>
          <Chip style={styles.typeChip}>
            {getTypeText(item.type)}
          </Chip>
          <Text style={styles.pointsText}>+{item.points} 积分</Text>
        </View>
        
        <View style={styles.taskFooter}>
          <Text style={styles.dateText}>
            截止日期: {formatDate(item.deadline)}
          </Text>
          {item.assignee && (
            <Text style={styles.assigneeText}>
              分配给: {item.assignee}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无任务</Text>
          </View>
        }
      />
      
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('TaskDetail', { taskId: 'new' })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 16,
  },
  taskCard: {
    marginBottom: 12,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 18,
    flex: 1,
    marginRight: 8,
  },
  taskDescription: {
    marginBottom: 12,
    color: '#6B7280',
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusChip: {
    height: 24,
  },
  typeChip: {
    marginRight: 8,
    height: 24,
  },
  pointsText: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  dateText: {
    color: '#6B7280',
    fontSize: 12,
  },
  assigneeText: {
    color: '#6B7280',
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#3B82F6',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 16,
  },
});