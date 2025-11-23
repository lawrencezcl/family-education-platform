import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, TextInput, Card, Title, Text, ActivityIndicator, Menu } from 'react-native-paper';
import { useAuthStore } from '../../store/authStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { UserRole } from '../../../../../shared/types';

type RegisterScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

interface Props {
  navigation: RegisterScreenNavigationProp;
}

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [roleMenuVisible, setRoleMenuVisible] = useState(false);
  
  const { register, isLoading, error, clearError } = useAuthStore();

  const roleOptions = [
    { label: '学生', value: UserRole.STUDENT },
    { label: '家长', value: UserRole.PARENT },
    { label: '教师', value: UserRole.TEACHER },
  ];

  const handleRegister = async () => {
    if (!username || !email || !password) {
      Alert.alert('错误', '请填写所有必填字段');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('错误', '两次输入的密码不一致');
      return;
    }

    if (password.length < 6) {
      Alert.alert('错误', '密码长度至少为6位');
      return;
    }

    try {
      await register(username, email, password, role);
    } catch (error) {
      // Error is handled in the store
    }
  };

  React.useEffect(() => {
    if (error) {
      Alert.alert('注册失败', error);
      clearError();
    }
  }, [error]);

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>创建新账户</Title>
          
          <TextInput
            label="用户名"
            value={username}
            onChangeText={setUsername}
            mode="outlined"
            style={styles.input}
            disabled={isLoading}
          />
          
          <TextInput
            label="邮箱"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            disabled={isLoading}
          />
          
          <Menu
            visible={roleMenuVisible}
            onDismiss={() => setRoleMenuVisible(false)}
            anchor={
              <TextInput
                label="角色"
                value={roleOptions.find(option => option.value === role)?.label}
                mode="outlined"
                style={styles.input}
                right={<TextInput.Icon icon="menu-down" onPress={() => setRoleMenuVisible(true)} />}
                disabled={isLoading}
                editable={false}
              />
            }
          >
            {roleOptions.map((option) => (
              <Menu.Item
                key={option.value}
                onPress={() => {
                  setRole(option.value);
                  setRoleMenuVisible(false);
                }}
                title={option.label}
              />
            ))}
          </Menu>
          
          <TextInput
            label="密码"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            style={styles.input}
            secureTextEntry={!showPassword}
            right={
              <TextInput.Icon
                icon={showPassword ? "eye-off" : "eye"}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
            disabled={isLoading}
          />
          
          <TextInput
            label="确认密码"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            mode="outlined"
            style={styles.input}
            secureTextEntry={!showConfirmPassword}
            right={
              <TextInput.Icon
                icon={showConfirmPassword ? "eye-off" : "eye"}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              />
            }
            disabled={isLoading}
          />
          
          <Button
            mode="contained"
            onPress={handleRegister}
            style={styles.button}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              '注册'
            )}
          </Button>
          
          <Text
            style={styles.link}
            onPress={() => navigation.navigate('Login')}
          >
            已有账户？立即登录
          </Text>
        </Card.Content>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  card: {
    elevation: 4,
  },
  title: {
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
    marginBottom: 16,
  },
  link: {
    color: '#6200ee',
    textAlign: 'center',
    fontSize: 14,
  },
});