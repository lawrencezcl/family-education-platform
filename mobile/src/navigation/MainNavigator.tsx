import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import { HomeScreen } from '../screens/main/HomeScreen';
import { TaskScreen } from '../screens/main/TaskScreen';
import { MessageScreen } from '../screens/main/MessageScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { TaskDetailScreen } from '../screens/task/TaskDetailScreen';
import { CreateTaskScreen } from '../screens/task/CreateTaskScreen';
import { ContentDetailScreen } from '../screens/content/ContentDetailScreen';

export type MainTabParamList = {
  首页: undefined;
  任务: undefined;
  消息: undefined;
  我的: undefined;
};

export type MainStackParamList = {
  MainTabs: undefined;
  TaskDetail: { taskId: string };
  CreateTask: undefined;
  ContentDetail: { contentId: string };
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createStackNavigator<MainStackParamList>();

const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          
          if (route.name === '首页') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === '任务') iconName = focused ? 'list' : 'list-outline';
          else if (route.name === '消息') iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          else if (route.name === '我的') iconName = focused ? 'person' : 'person-outline';
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6200ee',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="首页" component={HomeScreen} />
      <Tab.Screen name="任务" component={TaskScreen} />
      <Tab.Screen name="消息" component={MessageScreen} />
      <Tab.Screen name="我的" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#fff' }
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
      <Stack.Screen name="CreateTask" component={CreateTaskScreen} />
      <Stack.Screen name="ContentDetail" component={ContentDetailScreen} />
    </Stack.Navigator>
  );
};