import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Title, Paragraph, Button, Avatar, List, Divider } from 'react-native-paper';
import { useAuthStore } from '../../store/authStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/MainNavigator';

type ProfileScreenNavigationProp = NativeStackNavigationProp<MainStackParamList, 'MainTabs'>;

interface Props {
  navigation: ProfileScreenNavigationProp;
}

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    Alert.alert(
      '退出登录',
      '确定要退出登录吗？',
      [
        {
          text: '取消',
          style: 'cancel'
        },
        {
          text: '确定',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('错误', '退出登录失败');
            }
          }
        }
      ]
    );
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'student': return '学生';
      case 'parent': return '家长';
      case 'teacher': return '教师';
      default: return '用户';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return '活跃';
      case 'inactive': return '非活跃';
      case 'suspended': return '已暂停';
      default: return '未知';
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Card>
          <Card.Content>
            <Title>未登录</Title>
            <Paragraph>请先登录您的账户</Paragraph>
          </Card.Content>
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar.Text
          size={80}
          label={user.username.charAt(0).toUpperCase()}
          style={styles.avatar}
        />
        <Title style={styles.username}>{user.username}</Title>
        <Paragraph style={styles.email}>{user.email}</Paragraph>
      </View>

      <Card style={styles.infoCard}>
        <Card.Title title="基本信息" />
        <Card.Content>
          <List.Item
            title="角色"
            description={getRoleLabel(user.role)}
            left={props => <List.Icon {...props} icon="account" />}
          />
          <Divider />
          <List.Item
            title="状态"
            description={getStatusLabel(user.status)}
            left={props => <List.Icon {...props} icon="information" />}
          />
          <Divider />
          <List.Item
            title="注册时间"
            description={new Date(user.createdAt!).toLocaleDateString()}
            left={props => <List.Icon {...props} icon="calendar" />}
          />
        </Card.Content>
      </Card>

      {user.profile && (
        <Card style={styles.infoCard}>
          <Card.Title title="个人资料" />
          <Card.Content>
            {user.profile.avatar && (
              <List.Item
                title="头像"
                left={props => <List.Icon {...props} icon="account-circle" />}
              />
            )}
            {user.profile.bio && (
              <>
                <Divider />
                <List.Item
                  title="个人简介"
                  description={user.profile.bio}
                  left={props => <List.Icon {...props} icon="text" />}
                />
              </>
            )}
            {user.profile.dateOfBirth && (
              <>
                <Divider />
                <List.Item
                  title="生日"
                  description={new Date(user.profile.dateOfBirth).toLocaleDateString()}
                  left={props => <List.Icon {...props} icon="cake" />}
                />
              </>
            )}
            {user.profile.grade && (
              <>
                <Divider />
                <List.Item
                  title="年级"
                  description={user.profile.grade}
                  left={props => <List.Icon {...props} icon="school" />}
                />
              </>
            )}
          </Card.Content>
        </Card>
      )}

      <View style={styles.buttonContainer}>
        <Button
          mode="outlined"
          onPress={() => {/* TODO: Navigate to edit profile */}}
          style={styles.button}
        >
          编辑资料
        </Button>
        <Button
          mode="contained"
          onPress={handleLogout}
          style={styles.button}
          buttonColor="#f44336"
        >
          退出登录
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  avatar: {
    marginBottom: 16,
  },
  username: {
    fontSize: 24,
    marginBottom: 4,
  },
  email: {
    color: '#666',
  },
  infoCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    elevation: 2,
  },
  buttonContainer: {
    padding: 16,
  },
  button: {
    marginBottom: 12,
  },
});