import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button, Card, Title } from 'react-native-paper';

interface Props {
  navigation: any;
  route: any;
}

export default function MessageDetailScreen({ navigation, route }: Props) {
  const { messageId } = route.params;

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>消息详情</Title>
          <Text style={styles.detailText}>消息ID: {messageId}</Text>
          <Text style={styles.subtitle}>消息详情功能开发中...</Text>
          <Button 
            mode="contained" 
            onPress={() => navigation.goBack()}
            style={styles.button}
          >
            返回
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
  detailText: {
    fontSize: 16,
    marginVertical: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#3B82F6',
  },
});