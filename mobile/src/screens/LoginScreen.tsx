import React, { useState } from 'react';
import { View, StyleSheet, Alert, Text } from 'react-native';
import { Button, TextInput, Card, Title, ActivityIndicator } from 'react-native-paper';
import { useAuthStore } from '../stores/authStore';
import { UserRole } from '../../../../../shared/types';

interface Props {
  navigation: any;
}

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error, clearError } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('错误', '请填写邮箱和密码');
      return;
    }

    try {
      await login(email, password);
      // 登录成功后会自动导航到主页
    } catch (error) {
      // 错误已经在store中处理
    }
  };

  const handleRegister = () => {
    clearError();
    navigation.navigate('Register');
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>家庭共育合伙人</Title>
          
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

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Button
            mode="contained"
            onPress={handleLogin}
            style={styles.button}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              '登录'
            )}
          </Button>

          <Button
            mode="text"
            onPress={handleRegister}
            style={styles.linkButton}
            disabled={isLoading}
          >
            还没有账号？立即注册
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
    marginBottom: 30,
    fontSize: 24,
    color: '#3B82F6',
  },
  input: {
    marginBottom: 15,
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