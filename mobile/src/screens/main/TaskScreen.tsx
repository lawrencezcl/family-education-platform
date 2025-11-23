import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Title, Paragraph, Button, ActivityIndicator, FAB, Chip } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/MainNavigator';
import { useAuthStore } from '../../store/authStore';
import { taskApi } from '../../services/api/taskApi';
import { Task, TaskStatus, TaskType } from '../../../../../shared/types';

type TaskScreenNavigationProp = NativeStackNavigationProp<MainStackParamList, 'MainTabs'>;

interface Props {
  navigation: TaskScreenNavigationProp;
}

export const TaskScreen: React.FC<Props> = ({ navigation }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  
  const { user } = useAuthStore();

  const loadTasks = async () => {
    try {
      const params: any = {};
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      const response = await taskApi.getTasks(params);
      setTasks(response.data.data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [statusFilter]);

  const onRefresh = () => {
    setRefreshing(true);
    loadTasks();
  };

  const handleTaskPress = (taskId: string) => {
    navigation.navigate('TaskDetail', { taskId });
  };

  const handleCreateTask = () => {
    navigation.navigate('CreateTask');
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PENDING: return '#ffa726';
      case TaskStatus.IN_PROGRESS: return '#42a5f5';
      case TaskStatus.COMPLETED: return '#66bb6a';
      case TaskStatus.OVERDUE: return '#ef5350';
      default: return '#9e9e9e';
    }
  };

  const getTypeLabel = (type: TaskType) => {
    switch (type) {
      case TaskType.HOMEWORK: return '作业';
      case TaskType.READING: return '阅读';
      case TaskType.EXERCISE: return '运动';
      case TaskType.HOUSEWORK: return '家务';
      case TaskType.CUSTOM: return '自定义';
      default: return '未知';
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
      >
        <Chip
          selected={statusFilter === 'all'}
          onPress={() => setStatusFilter('all')}
          style={styles.chip}
        >
          全部
        </Chip>
        <Chip
          selected={statusFilter === TaskStatus.PENDING}
          onPress={() => setStatusFilter(TaskStatus.PENDING)}
          style={styles.chip}
        >
          待开始
        </Chip>
        <Chip
          selected={statusFilter === TaskStatus.IN_PROGRESS}
          onPress={() => setStatusFilter(TaskStatus.IN_PROGRESS)}
          style={styles.chip}
        >
          进行中
        </Chip>
        <Chip
          selected={statusFilter === TaskStatus.COMPLETED}
          onPress={() => setStatusFilter(TaskStatus.COMPLETED)}
          style={styles.chip}
        >
          已完成
        </Chip>
      </ScrollView>

      <ScrollView
        style={styles.taskList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {tasks.map((task) => (
          <Card
            key={task._id}
            style={styles.taskCard}
            onPress={() => handleTaskPress(task._id!)}
          >
            <Card.Content>
              <View style={styles.taskHeader}>
                <Title style={styles.taskTitle}>{task.title}</Title>
                <Chip
                  style={[styles.statusChip, { backgroundColor: getStatusColor(task.status) }]}
                  textStyle={{ color: 'white', fontSize: 12 }}
                >
                  {task.status}
                </Chip>
              </View>
              
              <Paragraph>{task.description}</Paragraph>
              
              <View style={styles.taskMeta}>
                <Chip style={styles.typeChip}>
                  {getTypeLabel(task.type)}
                </Chip>
                <Text style={styles.pointsText}>
                  {task.points} 积分
                </Text>
              </View>
              
              {task.deadline && (
                <Text style={styles.deadlineText}>
                  截止时间: {new Date(task.deadline).toLocaleDateString()}
                </Text>
              )}
            </Card.Content>
          </Card>
        ))}
      </ScrollView>

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={handleCreateTask}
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
  filterContainer: {
    padding: 16,
    backgroundColor: '#fff',
  },
  chip: {
    marginRight: 8,
  },
  taskList: {
    flex: 1,
    padding: 16,
  },
  taskCard: {
    marginBottom: 12,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskTitle: {
    flex: 1,
    fontSize: 16,
  },
  statusChip: {
    height: 24,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  typeChip: {
    marginRight: 8,
  },
  pointsText: {
    fontWeight: 'bold',
    color: '#6200ee',
  },
  deadlineText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});