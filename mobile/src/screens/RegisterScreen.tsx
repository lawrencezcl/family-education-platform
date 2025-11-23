import React, { useState } from 'react';
import { View, StyleSheet, Alert, Text } from 'react-native';
import { Button, TextInput, Card, Title, ActivityIndicator, RadioButton } from 'react-native-paper';
import { useAuthStore } from '../stores/authStore';
import { UserRole } from '../../../../../shared/types';

interface Props {
  navigation: any;
}

export default function RegisterScreen({ navigation }: Props) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.PARENT);
  const { register, isLoading, error, clearError } = useAuthStore();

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
      // 注册成功后会自动导航到主页
    } catch (error) {
      // 错误已经在store中处理
    }
  };

  const handleBackToLogin = () => {
    clearError();
    navigation.navigate('Login');
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>用户注册</Title>
          
          <TextInput
            label="用户名"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
            mode="outlined"
            disabled={isLoading}
          />
          
          <TextInput
            label="邮箱"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            mode="outlined"
            disabled={isLoading}
          />
          
          <TextInput
            label="密码"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
            mode="outlined"
            disabled={isLoading}
          />
          
          <TextInput
            label="确认密码"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            style={styles.input}
            mode="outlined"
            disabled={isLoading}
          />

          <View style={styles.radioContainer}>
            <Text style={styles.radioLabel}>选择角色：</Text>
            <RadioButton.Group onValueChange={value => setRole(value as UserRole)} value={role}>
              <View style={styles.radioItem}>
                <RadioButton value={UserRole.PARENT} />
                <Text style={styles.radioText}>家长</Text>
              </View>
              <View style={styles.radioItem}>
                <RadioButton value={UserRole.STUDENT} />
                <Text style={styles.radioText}>学生</Text>
              </View>
              <View style={styles.radioItem}>
                <RadioButton value={UserRole.TEACHER} />
                <Text style={styles.radioText}>老师</Text>
              </View>
            </RadioButton.Group>
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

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

          <Button
            mode="text"
            onPress={handleBackToLogin}
            style={styles.linkButton}
            disabled={isLoading}
          >
            已有账号？立即登录
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  card: {
    padding: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 24,
    color: '#3B82F6',
  },
  input: {
    marginBottom: 15,
  },
  radioContainer: {
    marginBottom: 20,
  },
  radioLabel: {
    fontSize: 16,
    marginBottom: 10,
    color: '#333',
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  radioText: {
    fontSize: 16,
    marginLeft: 8,
  },
  button: {
    marginTop: 10,
    paddingVertical: 5,
  },
  linkButton: {
    marginTop: 10,
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
  },
  errorText: {
    color: '#dc2626',
    textAlign: 'center',
  },
});