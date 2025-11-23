import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';

interface Props {
  navigation: any;
}

export default function MessageScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>消息中心</Text>
      <Text style={styles.subtitle}>消息管理功能开发中...</Text>
      <Button 
        mode="contained" 
        onPress={() => navigation.navigate('MessageDetail', { messageId: '1' })}
        style={styles.button}
      >
        查看消息详情
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#3B82F6',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#3B82F6',
  },
});