import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card, Title, Paragraph, Button, Avatar } from 'react-native-paper';
import { useAuthStore } from '../stores/authStore';

interface Props {
  navigation: any;
}

export default function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await logout();
      // 登出成功后会自动导航到登录页
    } catch (error) {
      console.error('登出失败:', error);
    }
  };

  if (!user) {
    return null;
  }

  const getRoleText = (role: string) => {
    switch (role) {
      case 'parent':
        return '家长';
      case 'student':
        return '学生';
      case 'teacher':
        return '老师';
      default:
        return '用户';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar.Text 
          size={80} 
          label={user.username.charAt(0).toUpperCase()} 
          style={styles.avatar}
        />
        <Title style={styles.username}>{user.username}</Title>
        <Text style={styles.roleText}>{getRoleText(user.role)}</Text>
      </View>

      <Card style={styles.infoCard}>
        <Card.Content>
          <Title>个人信息</Title>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>邮箱:</Text>
            <Text style={styles.infoValue}>{user.email}</Text>
          </View>
          {user.profile?.phone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>电话:</Text>
              <Text style={styles.infoValue}>{user.profile.phone}</Text>
            </View>
          )}
          {user.profile?.address && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>地址:</Text>
              <Text style={styles.infoValue}>{user.profile.address}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>注册时间:</Text>
            <Text style={styles.infoValue}>
              {new Date(user.createdAt || '').toLocaleDateString('zh-CN')}
            </Text>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.statsCard}>
        <Card.Content>
          <Title>积分统计</Title>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>总积分</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>本月积分</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>完成任务</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          mode="outlined"
          onPress={() => {/* 编辑资料 */}}
          style={styles.button}
        >
          编辑资料
        </Button>
        <Button
          mode="contained"
          onPress={handleLogout}
          style={styles.button}
          buttonColor="#EF4444"
        >
          退出登录
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: 'white',
    marginBottom: 16,
  },
  avatar: {
    marginBottom: 16,
  },
  username: {
    fontSize: 24,
    marginBottom: 4,
  },
  roleText: {
    color: '#6B7280',
    fontSize: 16,
  },
  infoCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  infoLabel: {
    fontWeight: 'bold',
    color: '#374151',
  },
  infoValue: {
    color: '#6B7280',
  },
  statsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3B82F6',
    marginBottom: 4,
  },
  statLabel: {
    color: '#6B7280',
    fontSize: 14,
  },
  buttonContainer: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  button: {
    marginBottom: 12,
  },
});