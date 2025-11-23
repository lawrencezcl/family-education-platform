import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { TextInput, Button, Card, Title, Text, ActivityIndicator, Menu } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/MainNavigator';
import { taskApi } from '../../services/api/taskApi';
import { TaskType, TaskPriority } from '../../../../../shared/types';

type CreateTaskScreenNavigationProp = NativeStackNavigationProp<MainStackParamList, 'CreateTask'>;

interface Props {
  navigation: CreateTaskScreenNavigationProp;
}

export const CreateTaskScreen: React.FC<Props> = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<TaskType>(TaskType.HOMEWORK);
  const [points, setPoints] = useState('10');
  const [deadline, setDeadline] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [isLoading, setIsLoading] = useState(false);
  const [typeMenuVisible, setTypeMenuVisible] = useState(false);
  const [priorityMenuVisible, setPriorityMenuVisible] = useState(false);

  const typeOptions = [
    { label: '作业', value: TaskType.HOMEWORK },
    { label: '阅读', value: TaskType.READING },
    { label: '运动', value: TaskType.EXERCISE },
    { label: '家务', value: TaskType.HOUSEWORK },
    { label: '自定义', value: TaskType.CUSTOM },
  ];

  const priorityOptions = [
    { label: '低', value: TaskPriority.LOW },
    { label: '中', value: TaskPriority.MEDIUM },
    { label: '高', value: TaskPriority.HIGH },
  ];

  const handleCreateTask = async () => {
    if (!title || !description) {
      alert('请填写标题和描述');
      return;
    }

    if (isNaN(Number(points)) || Number(points) <= 0) {
      alert('请输入有效的积分值');
      return;
    }

    setIsLoading(true);
    try {
      const taskData = {
        title,
        description,
        type,
        points: Number(points),
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
        assigneeId: assigneeId || undefined,
        priority,
      };

      await taskApi.createTask(taskData);
      navigation.goBack();
    } catch (error: any) {
      alert(error.message || '创建任务失败');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title="创建新任务" />
        <Card.Content>
          <TextInput
            label="任务标题"
            value={title}
            onChangeText={setTitle}
            mode="outlined"
            style={styles.input}
            disabled={isLoading}
          />

          <TextInput
            label="任务描述"
            value={description}
            onChangeText={setDescription}
            mode="outlined"
            style={styles.input}
            multiline
            numberOfLines={4}
            disabled={isLoading}
          />

          <Menu
            visible={typeMenuVisible}
            onDismiss={() => setTypeMenuVisible(false)}
            anchor={
              <TextInput
                label="任务类型"
                value={typeOptions.find(option => option.value === type)?.label}
                mode="outlined"
                style={styles.input}
                right={<TextInput.Icon icon="menu-down" onPress={() => setTypeMenuVisible(true)} />}
                disabled={isLoading}
                editable={false}
              />
            }
          >
            {typeOptions.map((option) => (
              <Menu.Item
                key={option.value}
                onPress={() => {
                  setType(option.value);
                  setTypeMenuVisible(false);
                }}
                title={option.label}
              />
            ))}
          </Menu>

          <TextInput
            label="积分奖励"
            value={points}
            onChangeText={setPoints}
            mode="outlined"
            style={styles.input}
            keyboardType="numeric"
            disabled={isLoading}
          />

          <Menu
            visible={priorityMenuVisible}
            onDismiss={() => setPriorityMenuVisible(false)}
            anchor={
              <TextInput
                label="优先级"
                value={priorityOptions.find(option => option.value === priority)?.label}
                mode="outlined"
                style={styles.input}
                right={<TextInput.Icon icon="menu-down" onPress={() => setPriorityMenuVisible(true)} />}
                disabled={isLoading}
                editable={false}
              />
            }
          >
            {priorityOptions.map((option) => (
              <Menu.Item
                key={option.value}
                onPress={() => {
                  setPriority(option.value);
                  setPriorityMenuVisible(false);
                }}
                title={option.label}
              />
            ))}
          </Menu>

          <TextInput
            label="截止日期 (可选)"
            value={deadline}
            onChangeText={setDeadline}
            mode="outlined"
            style={styles.input}
            placeholder="YYYY-MM-DD"
            disabled={isLoading}
          />

          <TextInput
            label="分配给 (用户ID，可选)"
            value={assigneeId}
            onChangeText={setAssigneeId}
            mode="outlined"
            style={styles.input}
            disabled={isLoading}
          />

          <Button
            mode="contained"
            onPress={handleCreateTask}
            style={styles.button}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              '创建任务'
            )}
          </Button>

          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.button}
            disabled={isLoading}
          >
            取消
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    elevation: 2,
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
});