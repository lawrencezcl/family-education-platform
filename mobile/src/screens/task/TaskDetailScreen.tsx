import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Title, Paragraph, Button, Text, ActivityIndicator, Chip, TextInput } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/MainNavigator';
import { taskApi } from '../../services/api/taskApi';
import { Task, TaskStatus } from '../../../../../shared/types';

type TaskDetailScreenNavigationProp = NativeStackNavigationProp<MainStackParamList, 'TaskDetail'>;

interface Props {
  navigation: TaskDetailScreenNavigationProp;
  route: {
    params: {
      taskId: string;
    };
  };
}

export const TaskDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { taskId } = route.params;
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [submission, setSubmission] = useState('');

  const loadTask = async () => {
    try {
      const response = await taskApi.getTask(taskId);
      setTask(response.data);
    } catch (error) {
      console.error('Failed to load task:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTask();
  }, [taskId]);

  const handleStatusUpdate = async (newStatus: TaskStatus) => {
    try {
      await taskApi.updateTaskStatus(taskId, newStatus);
      await loadTask();
    } catch (error) {
      alert('更新状态失败');
    }
  };

  const handleSubmitTask = async () => {
    if (!submission.trim()) {
      alert('请输入完成说明');
      return;
    }

    try {
      await taskApi.submitTask(taskId, submission);
      await loadTask();
      setSubmission('');
      alert('任务提交成功！');
    } catch (error) {
      alert('提交失败');
    }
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

  const getStatusText = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PENDING: return '待开始';
      case TaskStatus.IN_PROGRESS: return '进行中';
      case TaskStatus.COMPLETED: return '已完成';
      case TaskStatus.OVERDUE: return '已逾期';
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

  if (!task) {
    return (
      <View style={styles.container}>
        <Text>任务不存在</Text>
        <Button onPress={() => navigation.goBack()}>返回</Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.header}>
            <Title style={styles.title}>{task.title}</Title>
            <Chip
              style={[styles.statusChip, { backgroundColor: getStatusColor(task.status) }]}
              textStyle={{ color: 'white' }}
            >
              {getStatusText(task.status)}
            </Chip>
          </View>

          <Paragraph style={styles.description}>{task.description}</Paragraph>

          <View style={styles.meta}>
            <Text style={styles.metaItem}>类型: {task.type}</Text>
            <Text style={styles.metaItem}>积分: {task.points}</Text>
            <Text style={styles.metaItem}>优先级: {task.priority}</Text>
          </View>

          {task.deadline && (
            <Text style={styles.deadline}>
              截止时间: {new Date(task.deadline).toLocaleString()}
            </Text>
          )}

          {task.assignee && (
            <Text style={styles.assignee}>
              分配给: {task.assignee.username}
            </Text>
          )}

          {task.creator && (
            <Text style={styles.creator}>
              创建者: {task.creator.username}
            </Text>
          )}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title="任务操作" />
        <Card.Content>
          {task.status === TaskStatus.PENDING && (
            <Button
              mode="contained"
              onPress={() => handleStatusUpdate(TaskStatus.IN_PROGRESS)}
              style={styles.button}
            >
              开始任务
            </Button>
          )}

          {task.status === TaskStatus.IN_PROGRESS && (
            <>
              <Button
                mode="contained"
                onPress={() => handleStatusUpdate(TaskStatus.COMPLETED)}
                style={styles.button}
              >
                标记完成
              </Button>
              
              <TextInput
                label="完成说明"
                value={submission}
                onChangeText={setSubmission}
                mode="outlined"
                style={styles.input}
                multiline
                numberOfLines={3}
              />
              
              <Button
                mode="outlined"
                onPress={handleSubmitTask}
                style={styles.button}
              >
                提交任务
              </Button>
            </>
          )}

          {task.status === TaskStatus.COMPLETED && (
            <Text style={styles.completedText}>任务已完成！</Text>
          )}

          {task.status === TaskStatus.OVERDUE && (
            <Text style={styles.overdueText}>任务已逾期</Text>
          )}
        </Card.Content>
      </Card>

      {task.submissions && task.submissions.length > 0 && (
        <Card style={styles.card}>
          <Card.Title title="提交记录" />
          <Card.Content>
            {task.submissions.map((submission, index) => (
              <View key={index} style={styles.submissionItem}>
                <Text style={styles.submissionText}>{submission.content}</Text>
                <Text style={styles.submissionDate}>
                  {new Date(submission.createdAt).toLocaleString()}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    flex: 1,
  },
  description: {
    marginBottom: 16,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaItem: {
    fontSize: 14,
    color: '#666',
  },
  deadline: {
    fontSize: 14,
    color: '#f44336',
    marginBottom: 8,
  },
  assignee: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  creator: {
    fontSize: 14,
    color: '#666',
  },
  statusChip: {
    height: 32,
  },
  button: {
    marginTop: 8,
  },
  input: {
    marginVertical: 16,
  },
  completedText: {
    fontSize: 16,
    color: '#4caf50',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  overdueText: {
    fontSize: 16,
    color: '#f44336',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  submissionItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  submissionText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  submissionDate: {
    fontSize: 12,
    color: '#999',
  },
});