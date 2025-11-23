# 多端应用架构设计文档

## 目录

1. [总体架构概述](#总体架构概述)
2. [技术选型](#技术选型)
3. [Web前端架构](#web前端架构)
4. [独立APP架构](#独立app架构)
5. [微信小程序架构](#微信小程序架构)
6. [支付宝小程序架构](#支付宝小程序架构)
7. [跨端组件复用](#跨端组件复用)
8. [架构模式](#架构模式)
9. [开发流程](#开发流程)
10. [性能优化策略](#性能优化策略)

## 总体架构概述

### 架构目标

- **一致性**：各端用户体验保持一致
- **高效性**：开发效率和运行效率并重
- **可维护性**：代码结构清晰，易于维护
- **可扩展性**：支持业务快速迭代和功能扩展
- **性能优化**：针对各端特点进行性能优化

### 整体架构图

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   业务逻辑层     │    │   业务逻辑层     │    │   业务逻辑层     │
│  (共享模块)     │    │  (共享模块)     │    │  (共享模块)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web前端      │    │   独立APP      │    │   小程序       │
│   React/Vue    │    │ React Native   │    │ 微信/支付宝     │
│               │    │    Flutter     │    │   小程序       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 技术选型

### Web前端技术栈

| 技术类别 | 推荐方案 | 备选方案 | 选择理由 |
|---------|---------|---------|---------|
| 前端框架 | React 18+ | Vue 3+ | 生态成熟，组件化强 |
| 状态管理 | Redux Toolkit | Zustand | 标准化，性能好 |
| 路由管理 | React Router v6 | Vue Router | 功能完整，类型安全 |
| UI组件库 | Ant Design | Element Plus | 组件丰富，文档完善 |
| 构建工具 | Vite | Webpack 5 | 快速构建，插件丰富 |
| 样式方案 | Tailwind CSS | Styled Components | 原子化，灵活度高 |
| 类型检查 | TypeScript | - | 强类型，减少运行时错误 |
| 测试框架 | Jest + Testing Library | Vitest | 社区活跃，文档完善 |

### 独立APP技术栈

| 技术类别 | React Native | Flutter | 原生开发 |
|---------|-------------|---------|---------|
| 开发效率 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |
| 性能表现 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 生态成熟度 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 学习成本 | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ |
| 团队规模适配 | 中小团队 | 中大团队 | 大团队 |

**推荐方案**：优先使用 React Native，特定性能敏感场景使用 Flutter

### 小程序技术栈

| 平台 | 原生开发 | Taro | uni-app | 原生+框架混用 |
|-----|---------|------|---------|-------------|
| 微信小程序 | ✅ | ✅ | ✅ | ✅ |
| 支付宝小程序 | ✅ | ✅ | ✅ | ✅ |
| 开发效率 | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| 性能表现 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| 维护成本 | 高 | 低 | 低 | 中等 |

**推荐方案**：
- 单端应用：使用原生开发
- 多端应用：使用 Taro 或 uni-app
- 混合方案：核心功能原生，通用组件使用框架

## Web前端架构

### 目录结构

```
src/
├── components/          # 通用组件
│   ├── ui/             # 基础UI组件
│   ├── business/       # 业务组件
│   └── layout/         # 布局组件
├── pages/              # 页面组件
├── hooks/              # 自定义Hook
├── store/              # 状态管理
├── services/           # API服务
├── utils/              # 工具函数
├── types/              # TypeScript类型定义
├── assets/             # 静态资源
├── constants/          # 常量定义
└── styles/             # 样式文件
```

### 状态管理设计

#### Redux Toolkit 配置

```typescript
// store/index.ts
import { configureStore } from '@reduxjs/toolkit'
import userSlice from './slices/userSlice'
import appSlice from './slices/appSlice'

export const store = configureStore({
  reducer: {
    user: userSlice,
    app: appSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
```

#### 状态切片设计

```typescript
// store/slices/userSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { userApi } from '@/services/api'

export const fetchUser = createAsyncThunk(
  'user/fetchUser',
  async (userId: string) => {
    return await userApi.getUser(userId)
  }
)

const userSlice = createSlice({
  name: 'user',
  initialState: {
    data: null,
    status: 'idle',
    error: null,
  },
  reducers: {
    updateUser: (state, action) => {
      state.data = { ...state.data, ...action.payload }
    },
    clearUser: (state) => {
      state.data = null
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})
```

### 组件设计模式

#### 函数式组件 + Hook

```typescript
// components/UserProfile.tsx
import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '@/store'
import { fetchUser } from '@/store/slices/userSlice'
import { LoadingSpinner } from '@/components/ui'
import styles from './UserProfile.module.scss'

interface UserProfileProps {
  userId: string
  readonly?: boolean
}

export const UserProfile: React.FC<UserProfileProps> = ({ 
  userId, 
  readonly = false 
}) => {
  const dispatch = useDispatch<AppDispatch>()
  const { data: user, status, error } = useSelector(
    (state: RootState) => state.user
  )
  const [editMode, setEditMode] = useState(false)

  useEffect(() => {
    dispatch(fetchUser(userId))
  }, [dispatch, userId])

  if (status === 'loading') {
    return <LoadingSpinner />
  }

  if (error) {
    return <div className={styles.error}>{error}</div>
  }

  if (!user) {
    return <div className={styles.empty}>用户不存在</div>
  }

  return (
    <div className={styles.profile}>
      {/* 组件内容 */}
    </div>
  )
}
```

#### 自定义Hook封装

```typescript
// hooks/useApi.ts
import { useState, useEffect, useCallback } from 'react'

interface ApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

export function useApi<T>(
  apiFunction: () => Promise<T>,
  dependencies: any[] = []
) {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: true,
    error: null,
  })

  const fetchData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      const data = await apiFunction()
      setState({ data, loading: false, error: null })
    } catch (error) {
      setState({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }, dependencies)

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { ...state, refetch: fetchData }
}
```

### 性能优化策略

#### 组件级别优化

1. **React.memo 避免不必要的渲染**

```typescript
const UserCard = React.memo<UserCardProps>(({ user, onEdit }) => {
  return (
    <div className={styles.userCard}>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
      <button onClick={() => onEdit(user.id)}>编辑</button>
    </div>
  )
}, (prevProps, nextProps) => {
  return (
    prevProps.user.id === nextProps.user.id &&
    prevProps.user.name === nextProps.user.name &&
    prevProps.user.email === nextProps.user.email &&
    prevProps.onEdit === nextProps.onEdit
  )
})
```

2. **useMemo 和 useCallback 优化计算和函数**

```typescript
const UserList: React.FC<{ users: User[] }> = ({ users }) => {
  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => a.name.localeCompare(b.name))
  }, [users])

  const handleEdit = useCallback((userId: string) => {
    // 编辑逻辑
  }, [])

  return (
    <div>
      {sortedUsers.map(user => (
        <UserCard key={user.id} user={user} onEdit={handleEdit} />
      ))}
    </div>
  )
}
```

#### 代码分割和懒加载

```typescript
// 路由级别的代码分割
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LoadingSpinner } from '@/components/ui'

const Home = lazy(() => import('@/pages/Home'))
const About = lazy(() => import('@/pages/About'))
const Contact = lazy(() => import('@/pages/Contact'))

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
```

## 独立APP架构

### React Native架构设计

#### 项目结构

```
src/
├── components/          # 跨平台组件
│   ├── ui/             # UI基础组件
│   └── business/       # 业务组件
├── screens/            # 页面组件
├── navigation/         # 导航配置
├── services/           # API和本地存储
├── store/              # 状态管理
├── utils/              # 工具函数
├── assets/             # 静态资源
└── constants/          # 常量和配置
```

#### 导航架构

```typescript
// navigation/AppNavigator.tsx
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { HomeScreen } from '@/screens/HomeScreen'
import { ProfileScreen } from '@/screens/ProfileScreen'
import { SettingsScreen } from '@/screens/SettingsScreen'

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

function MainTabNavigator() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="Main" 
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen}
          options={{ title: '设置' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}
```

#### 原生模块封装

```typescript
// native/NativeModule.ts
import { NativeModules, Platform } from 'react-native'

const { DeviceInfoModule } = NativeModules

export interface DeviceInfo {
  deviceId: string
  platform: string
  version: string
}

export class DeviceService {
  static async getDeviceInfo(): Promise<DeviceInfo> {
    try {
      const info = await DeviceInfoModule.getDeviceInfo()
      return {
        deviceId: info.deviceId,
        platform: Platform.OS,
        version: info.version,
      }
    } catch (error) {
      throw new Error('获取设备信息失败')
    }
  }

  static isIOS(): boolean {
    return Platform.OS === 'ios'
  }

  static isAndroid(): boolean {
    return Platform.OS === 'android'
  }
}
```

### Flutter架构设计

#### 项目结构

```
lib/
├── main.dart
├── core/
│   ├── constants/
│   ├── utils/
│   └── network/
├── presentation/
│   ├── pages/
│   ├── widgets/
│   └── providers/
├── domain/
│   ├── models/
│   └── repositories/
└── data/
    ├── repositories/
    ├── datasources/
    └── models/
```

#### 状态管理 (Provider + Riverpod)

```dart
// providers/user_provider.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:equatable/equatable.dart';
import '../domain/models/user.dart';
import '../domain/repositories/user_repository.dart';

final userRepositoryProvider = Provider<UserRepository>((ref) {
  return UserRepositoryImpl();
});

final userProvider = StateNotifierProvider<UserNotifier, AsyncValue<User>>((ref) {
  return UserNotifier(ref.read(userRepositoryProvider));
});

class UserNotifier extends StateNotifier<AsyncValue<User>> {
  final UserRepository _repository;

  UserNotifier(this._repository) : super(const AsyncValue.loading()) {
    loadUser();
  }

  Future<void> loadUser() async {
    try {
      state = const AsyncValue.loading();
      final user = await _repository.getCurrentUser();
      state = AsyncValue.data(user);
    } catch (e, stackTrace) {
      state = AsyncValue.error(e, stackTrace);
    }
  }

  Future<void> updateUser(User user) async {
    try {
      final updatedUser = await _repository.updateUser(user);
      state = AsyncValue.data(updatedUser);
    } catch (e, stackTrace) {
      state = AsyncValue.error(e, stackTrace);
    }
  }
}
```

#### 页面组件

```dart
// pages/home_page.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/user_provider.dart';

class HomePage extends ConsumerWidget {
  const HomePage({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final userAsyncValue = ref.watch(userProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('首页')),
      body: userAsyncValue.when(
        data: (user) => _buildUserContent(user),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, stack) => _buildError(error.toString()),
      ),
    );
  }

  Widget _buildUserContent(User user) {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('欢迎, ${user.name}!', style: const TextStyle(fontSize: 24)),
          const SizedBox(height: 16),
          Text('邮箱: ${user.email}'),
          const SizedBox(height: 8),
          Text('电话: ${user.phone}'),
        ],
      ),
    );
  }

  Widget _buildError(String error) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.error, size: 64, color: Colors.red),
          const SizedBox(height: 16),
          Text('错误: $error', style: const TextStyle(color: Colors.red)),
        ],
      ),
    );
  }
}
```

### 平台差异化处理

#### 平台检测和适配

```typescript
// utils/platform.ts
import { Platform, NativeModules } from 'react-native'

export class PlatformAdapter {
  static get isIOS(): boolean {
    return Platform.OS === 'ios'
  }

  static get isAndroid(): boolean {
    return Platform.OS === 'android'
  }

  static get platformName(): string {
    return Platform.OS
  }

  static getDeviceHeight(): number {
    return Platform.OS === 'ios' 
      ? NativeModules?.DeviceInfo?.getDeviceHeight?.() || 0
      : NativeModules?.DeviceInfoModule?.getDisplayHeight?.() || 0
  }

  // 平台特定的样式适配
  static getButtonHeight(): number {
    return this.isIOS ? 44 : 48
  }

  static getStatusBarHeight(): number {
    return Platform.OS === 'ios' ? 20 : 24
  }

  // 平台特定的功能开关
  static enableFaceID(): boolean {
    return this.isIOS
  }

  static enableFingerprint(): boolean {
    return this.isAndroid
  }
}
```

## 微信小程序架构

### 项目结构

```
miniprogram/
├── pages/              # 页面文件
│   ├── index/         # 首页
│   ├── profile/       # 个人中心
│   └── settings/      # 设置页
├── components/        # 自定义组件
│   ├── ui/           # UI组件
│   └── business/     # 业务组件
├── utils/            # 工具函数
├── services/         # API服务
├── assets/           # 静态资源
├── styles/           # 样式文件
├── config/           # 配置文件
└── app.js           # 应用入口
```

### 自定义组件设计

#### 组件基础结构

```javascript
// components/ui/button/button.json
{
  "component": true,
  "usingComponents": {}
}

// components/ui/button/button.wxml
<view 
  class="btn btn--{{type}} btn--{{size}} {{disabled ? 'btn--disabled' : ''}}"
  bindtap="handleTap"
>
  <text class="btn__text">{{text}}</text>
</view>

// components/ui/button/button.wxss
.btn {
  border-radius: 8rpx;
  border: 1rpx solid #e0e0e0;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 88rpx;
  padding: 0 32rpx;
  margin: 8rpx 0;
}

.btn--primary {
  background-color: #1890ff;
  color: #ffffff;
  border-color: #1890ff;
}

.btn--small {
  min-height: 72rpx;
  padding: 0 24rpx;
}

.btn--large {
  min-height: 96rpx;
  padding: 0 48rpx;
}

.btn__text {
  font-size: 32rpx;
  line-height: 1.2;
}

// components/ui/button/button.js
Component({
  properties: {
    text: {
      type: String,
      value: '按钮'
    },
    type: {
      type: String,
      value: 'default' // default, primary, danger
    },
    size: {
      type: String,
      value: 'normal' // small, normal, large
    },
    disabled: {
      type: Boolean,
      value: false
    }
  },

  methods: {
    handleTap() {
      if (this.data.disabled) {
        return
      }
      this.triggerEvent('click', {
        text: this.data.text
      })
    }
  }
})
```

### 状态管理

#### 全局状态管理

```javascript
// utils/store.js
class Store {
  constructor() {
    this.state = {
      user: null,
      appConfig: {},
      cartList: []
    }
    this.listeners = []
  }

  getState() {
    return this.state
  }

  setState(newState) {
    this.state = { ...this.state, ...newState }
    this.notifyListeners()
  }

  subscribe(listener) {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener)
    }
  }

  notifyListeners() {
    this.listeners.forEach(listener => listener(this.state))
  }

  // 用户相关
  setUser(user) {
    this.setState({ user })
  }

  getUser() {
    return this.state.user
  }

  // 购物车相关
  addToCart(item) {
    const cartList = [...this.state.cartList, item]
    this.setState({ cartList })
  }

  removeFromCart(itemId) {
    const cartList = this.state.cartList.filter(item => item.id !== itemId)
    this.setState({ cartList })
  }
}

const store = new Store()
module.exports = store
```

#### 页面状态管理

```javascript
// pages/profile/profile.js
const store = require('../../utils/store')

Page({
  data: {
    userInfo: null,
    cartItemCount: 0,
    loading: true
  },

  onLoad() {
    this.unsubscribe = store.subscribe(this.handleStoreChange.bind(this))
    this.loadUserData()
  },

  onUnload() {
    this.unsubscribe && this.unsubscribe()
  },

  handleStoreChange(newState) {
    this.setData({
      userInfo: newState.user,
      cartItemCount: newState.cartList.length
    })
  },

  async loadUserData() {
    try {
      const user = store.getUser()
      if (user) {
        this.setData({ userInfo: user, loading: false })
      } else {
        // 获取用户信息
        const userInfo = await this.getUserProfile()
        store.setUser(userInfo)
        this.setData({ loading: false })
      }
    } catch (error) {
      console.error('加载用户数据失败:', error)
      this.setData({ loading: false })
    }
  },

  // 获取用户信息
  getUserProfile() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: (res) => {
          resolve(res.userInfo)
        },
        fail: reject
      })
    })
  }
})
```

### 性能优化

#### 页面级优化

```javascript
// pages/home/home.js - 页面懒加载和防抖
const app = getApp()

Page({
  data: {
    list: [],
    loading: false,
    page: 1,
    hasMore: true
  },

  onLoad(options) {
    this.loadData()
  },

  onShow() {
    // 页面显示时的轻量级更新
    this.updateBadgeCount()
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMore()
    }
  },

  // 列表数据加载
  async loadData() {
    if (this.data.loading) return

    this.setData({ loading: true })

    try {
      const result = await this.fetchList(1)
      this.setData({
        list: result.list,
        hasMore: result.hasMore,
        page: 1,
        loading: false
      })
    } catch (error) {
      this.setData({ loading: false })
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      })
    }
  },

  // 加载更多
  async loadMore() {
    const nextPage = this.data.page + 1
    try {
      const result = await this.fetchList(nextPage)
      this.setData({
        list: [...this.data.list, ...result.list],
        hasMore: result.hasMore,
        page: nextPage
      })
    } catch (error) {
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      })
    }
  },

  // 防抖函数
  debounce(fn, delay = 300) {
    let timer = null
    return function (...args) {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => fn.apply(this, args), delay)
    }
  }
})
```

#### 图片优化

```javascript
// utils/imageLoader.js - 图片懒加载
class ImageLoader {
  constructor() {
    this.observer = null
    this.imageList = new Set()
    this.init()
  }

  init() {
    // 创建IntersectionObserver实例
    this.observer = wx.createIntersectionObserver()
    this.observer.observe('.lazy-image', (res) => {
      if (res.intersectionRatio > 0) {
        this.loadImage(res.id)
        this.observer.unobserve(`#${res.id}`)
      }
    })
  }

  loadImage(id) {
    const image = this.imageList.get(id)
    if (image && image.src) {
      image.loading = true
      wx.getImageInfo({
        src: image.src,
        success: (res) => {
          this.setImageSrc(id, res.path)
          this.imageList.delete(id)
        },
        fail: () => {
          this.setImageSrc(id, image.fallback)
        }
      })
    }
  }

  setImageSrc(id, src) {
    const page = getCurrentPages().pop()
    if (page) {
      const data = page.data
      const list = data.list.map(item => {
        if (item.id === id) {
          return { ...item, src: src, loading: false }
        }
        return item
      })
      page.setData({ list })
    }
  }

  observe(imageId, src, fallback = '/assets/images/placeholder.png') {
    this.imageList.set(imageId, { src, fallback, loading: false })
  }
}

const imageLoader = new ImageLoader()
module.exports = imageLoader
```

## 支付宝小程序架构

### 差异化处理

#### 平台检测和适配

```javascript
// utils/platform.js
const app = getApp()

class PlatformAdapter {
  static get isAlipay() {
    return app.globalData.platform === 'alipay'
  }

  static get isWechat() {
    return app.globalData.platform === 'wechat'
  }

  // 导航适配
  static navigateTo(options) {
    if (this.isAlipay) {
      my.navigateTo(options)
    } else if (this.isWechat) {
      wx.navigateTo(options)
    }
  }

  // Toast适配
  static showToast(options) {
    if (this.isAlipay) {
      my.showToast(options)
    } else if (this.isWechat) {
      wx.showToast(options)
    }
  }

  // 授权适配
  static getAuthCode(scope = 'auth_user') {
    return new Promise((resolve, reject) => {
      if (this.isAlipay) {
        my.getAuthCode({
          scopes: scope,
          success: (res) => resolve(res.authCode),
          fail: reject
        })
      } else if (this.isWechat) {
        wx.login({
          success: (res) => resolve(res.code),
          fail: reject
        })
      }
    })
  }

  // 分享适配
  static share(options) {
    const shareOptions = {
      ...options,
      success: () => {
        this.showToast({ title: '分享成功' })
        options.success && options.success()
      }
    }

    if (this.isAlipay) {
      my.share(shareOptions)
    } else if (this.isWechat) {
      wx.showShareMenu({
        withShareTicket: true
      })
    }
  }
}

module.exports = PlatformAdapter
```

#### 组件差异化处理

```javascript
// components/ui/button-alipay/button-alipay.json
{
  "component": true,
  "usingComponents": {
    "button": "mini-ali-ui/es/button/index"
  }
}

// components/ui/button-alipay/button-alipay.axml
<view class="button-wrapper">
  <button 
    a:if="{{isAlipay}}"
    type="{{type}}" 
    size="{{size}}"
    disabled="{{disabled}}"
    onTap="handleTap"
  >
    {{text}}
  </button>
  <view 
    a:else
    class="custom-button"
    onTap="handleTap"
  >
    {{text}}
  </view>
</view>

// components/ui/button-alipay/button-alipay.js
Component({
  data: {
    isAlipay: false
  },

  onInit() {
    const app = getApp()
    this.setData({ isAlipay: app.globalData.platform === 'alipay' })
  },

  methods: {
    handleTap() {
      if (this.data.disabled) return
      this.triggerEvent('click', { text: this.data.text })
    }
  }
})
```

## 跨端组件复用

### 组件库设计

#### 设计原则

1. **原子化设计**：从基础UI原子组件开始构建
2. **层次化架构**：原子 -> 分子 -> 有机体 -> 模板 -> 页面
3. **响应式设计**：适配不同屏幕尺寸和分辨率
4. **主题定制**：支持品牌定制和多主题切换
5. **无障碍访问**：符合WCAG标准

#### 组件分层架构

```
components/
├── atoms/              # 原子组件
│   ├── Button/
│   ├── Input/
│   ├── Icon/
│   └── Typography/
├── molecules/          # 分子组件
│   ├── SearchBox/
│   ├── UserCard/
│   └── ProductItem/
├── organisms/          # 有机体组件
│   ├── Header/
│   ├── Sidebar/
│   └── ProductList/
└── templates/          # 模板组件
    ├── DashboardLayout/
    └── AuthLayout/
```

#### 通用组件规范

##### Button组件多端适配

```typescript
// src/components/ui/Button/Button.tsx
import React from 'react'
import { Platform } from 'react-native'
import styled from 'styled-components/native'
import { Text as RNText } from 'react-native'
import { Text as WebText } from '@/components/ui'

interface ButtonProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'small' | 'normal' | 'large'
  disabled?: boolean
  onPress?: () => void
  onClick?: () => void
  style?: any
  className?: string
}

const ButtonContainer = styled.TouchableOpacity<{ variant: string; size: string }>`
  background-color: ${props => {
    switch (props.variant) {
      case 'primary': return '#1890ff'
      case 'danger': return '#ff4d4f'
      default: return '#f0f0f0'
    }
  }};
  padding: ${props => {
    switch (props.size) {
      case 'small': return '8px 16px'
      case 'large': return '16px 32px'
      default: return '12px 24px'
    }
  }};
  border-radius: 6px;
  align-items: center;
  justify-content: center;
  opacity: ${props => props.disabled ? 0.6 : 1};
`

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'normal',
  disabled = false,
  onPress,
  onClick,
  style,
  className,
  ...props
}) => {
  const handlePress = () => {
    if (disabled) return
    
    if (Platform.OS === 'web') {
      onClick && onClick()
    } else {
      onPress && onPress()
    }
  }

  const TextComponent = Platform.OS === 'web' ? WebText : RNText

  return (
    <ButtonContainer
      variant={variant}
      size={size}
      disabled={disabled}
      onPress={handlePress}
      style={style}
      className={className}
      activeOpacity={0.7}
      {...props}
    >
      <TextComponent style={{ color: variant === 'secondary' ? '#000' : '#fff' }}>
        {children}
      </TextComponent>
    </ButtonContainer>
  )
}
```

### 业务逻辑抽象

#### API服务层抽象

```typescript
// src/services/api/BaseAPI.ts
export abstract class BaseAPI {
  protected baseURL: string
  protected headers: Record<string, string>

  constructor(baseURL: string, headers: Record<string, string> = {}) {
    this.baseURL = baseURL
    this.headers = {
      'Content-Type': 'application/json',
      ...headers
    }
  }

  abstract get<T>(endpoint: string, params?: any): Promise<T>
  abstract post<T>(endpoint: string, data?: any): Promise<T>
  abstract put<T>(endpoint: string, data?: any): Promise<T>
  abstract delete<T>(endpoint: string): Promise<T>
}

// Web API实现
export class WebAPI extends BaseAPI {
  async get<T>(endpoint: string, params?: any): Promise<T> {
    const url = new URL(endpoint, this.baseURL)
    if (params) {
      Object.keys(params).forEach(key => 
        url.searchParams.append(key, params[key])
      )
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: this.headers
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'PUT',
      headers: this.headers,
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'DELETE',
      headers: this.headers
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  }
}

// React Native API实现
export class NativeAPI extends BaseAPI {
  async get<T>(endpoint: string, params?: any): Promise<T> {
    const url = `${this.baseURL}${endpoint}${params ? '?' + new URLSearchParams(params).toString() : ''}`
    
    const response = await fetch(url, {
      method: 'GET',
      headers: this.headers
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  }

  // ... 其他方法类似
}

// 小程序API实现
export class MiniProgramAPI extends BaseAPI {
  async get<T>(endpoint: string, params?: any): Promise<T> {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${this.baseURL}${endpoint}`,
        method: 'GET',
        data: params,
        header: this.headers,
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data)
          } else {
            reject(new Error(`HTTP error! status: ${res.statusCode}`))
          }
        },
        fail: reject
      })
    })
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${this.baseURL}${endpoint}`,
        method: 'POST',
        data,
        header: this.headers,
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data)
          } else {
            reject(new Error(`HTTP error! status: ${res.statusCode}`))
          }
        },
        fail: reject
      })
    })
  }

  // ... 其他方法类似
}
```

#### 状态管理抽象

```typescript
// src/store/BaseStore.ts
export abstract class BaseStore {
  protected state: any
  protected listeners: Set<() => void> = new Set()

  getState(): any {
    return this.state
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  protected notifyListeners(): void {
    this.listeners.forEach(listener => listener())
  }

  protected setState(newState: any): void {
    this.state = { ...this.state, ...newState }
    this.notifyListeners()
  }

  // 异步操作基类
  protected async executeAsync<T>(
    operation: () => Promise<T>,
    onSuccess: (data: T) => void,
    onError: (error: Error) => void
  ): Promise<void> {
    try {
      const data = await operation()
      onSuccess(data)
    } catch (error) {
      onError(error instanceof Error ? error : new Error('Unknown error'))
    }
  }
}

// 用户状态管理
export class UserStore extends BaseStore {
  state = {
    user: null,
    loading: false,
    error: null
  }

  async loadUser() {
    this.setState({ loading: true, error: null })

    await this.executeAsync(
      async () => {
        // 这里调用具体的API
        return await userAPI.getCurrentUser()
      },
      (user) => {
        this.setState({ user, loading: false })
      },
      (error) => {
        this.setState({ loading: false, error: error.message })
      }
    )
  }

  async updateUser(userData: Partial<User>) {
    this.setState({ loading: true, error: null })

    await this.executeAsync(
      async () => {
        return await userAPI.updateUser(userData)
      },
      (updatedUser) => {
        this.setState({ user: updatedUser, loading: false })
      },
      (error) => {
        this.setState({ loading: false, error: error.message })
      }
    )
  }

  logout() {
    this.setState({
      user: null,
      loading: false,
      error: null
    })
  }
}
```

### 样式系统

#### 设计令牌系统

```typescript
// src/design-tokens/index.ts
export const tokens = {
  colors: {
    primary: {
      50: '#e6f7ff',
      100: '#bae7ff',
      500: '#1890ff',
      600: '#096dd9',
      900: '#003a8c'
    },
    gray: {
      50: '#fafafa',
      100: '#f5f5f5',
      200: '#e0e0e0',
      500: '#8c8c8c',
      800: '#262626',
      900: '#1f1f1f'
    },
    success: '#52c41a',
    warning: '#faad14',
    error: '#ff4d4f'
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px'
  },
  typography: {
    fontSize: {
      xs: '12px',
      sm: '14px',
      md: '16px',
      lg: '18px',
      xl: '24px',
      xxl: '32px'
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.8
    }
  },
  breakpoints: {
    mobile: '480px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1440px'
  }
}
```

#### 响应式样式工具

```typescript
// src/styles/responsive.ts
import { tokens } from '@/design-tokens'

export const createResponsiveStyles = (styles: Record<string, any>) => {
  return {
    base: styles.base || {},
    [tokens.breakpoints.mobile]: styles.mobile || styles.base || {},
    [tokens.breakpoints.tablet]: styles.tablet || styles.mobile || styles.base || {},
    [tokens.breakpoints.desktop]: styles.desktop || styles.tablet || styles.mobile || styles.base || {}
  }
}

export const mediaQuery = {
  mobile: `@media (max-width: ${tokens.breakpoints.mobile})`,
  tablet: `@media (min-width: ${tokens.breakpoints.mobile}) and (max-width: ${tokens.breakpoints.tablet})`,
  desktop: `@media (min-width: ${tokens.breakpoints.tablet})`,
  wide: `@media (min-width: ${tokens.breakpoints.desktop})`
}

// 使用示例
export const buttonStyles = {
  padding: tokens.spacing.md,
  fontSize: tokens.typography.fontSize.md,
  
  [mediaQuery.mobile]: {
    padding: tokens.spacing.sm,
    fontSize: tokens.typography.fontSize.sm
  },
  
  [mediaQuery.tablet]: {
    padding: tokens.spacing.lg,
    fontSize: tokens.typography.fontSize.lg
  }
}
```

## 架构模式

### MVC vs MVVM vs Clean Architecture

#### Clean Architecture模式 (推荐)

```
┌─────────────────────┐
│   外部层次           │
│  Interface Adapters │
│ ┌─────────────────┐ │
│ │   Controllers   │ │
│ │   Presenters    │ │
│ │   ViewModels    │ │
│ └─────────────────┘ │
└─────────────────────┘
          ↕
┌─────────────────────┐
│   应用业务规则       │
│  Application Layer  │
│ ┌─────────────────┐ │
│ │    Use Cases    │ │
│ │    Interactors  │ │
│ │    Commands     │ │
│ └─────────────────┘ │
└─────────────────────┘
          ↕
┌─────────────────────┐
│   领域业务规则       │
│    Domain Layer     │
│ ┌─────────────────┐ │
│ │   Entities      │ │
│ │   Value Objects │ │
│ │   Business Rules│ │
│ └─────────────────┘ │
└─────────────────────┘
          ↕
┌─────────────────────┐
│   基础设施层次       │
│ Infrastructure Layer│
│ ┌─────────────────┐ │
│ │   Database      │ │
│ │   APIs          │ │
│ │   File System   │ │
│ │   External APIs │ │
│ └─────────────────┘ │
└─────────────────────┘
```

#### 分层实现示例

```typescript
// Domain Layer - Entities
export class User {
  constructor(
    private id: string,
    private name: string,
    private email: string,
    private createdAt: Date
  ) {}

  getId(): string { return this.id }
  getName(): string { return this.name }
  getEmail(): string { return this.email }
  getCreatedAt(): Date { return this.createdAt }

  updateName(newName: string): void {
    if (!newName || newName.trim().length === 0) {
      throw new Error('姓名不能为空')
    }
    this.name = newName.trim()
  }

  updateEmail(newEmail: string): void {
    if (!this.isValidEmail(newEmail)) {
      throw new Error('邮箱格式不正确')
    }
    this.email = newEmail
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }
}

// Domain Layer - Repository Interface
export interface UserRepository {
  findById(id: string): Promise<User | null>
  save(user: User): Promise<void>
  delete(id: string): Promise<void>
  findAll(): Promise<User[]>
}

// Application Layer - Use Case
export class UpdateUserNameUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(userId: string, newName: string): Promise<User> {
    const user = await this.userRepository.findById(userId)
    if (!user) {
      throw new Error('用户不存在')
    }

    user.updateName(newName)
    await this.userRepository.save(user)
    
    return user
  }
}

// Interface Adapters - Controller
export class UserController {
  constructor(
    private updateUserNameUseCase: UpdateUserNameUseCase
  ) {}

  async updateName(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params
      const { name } = req.body

      if (!userId || !name) {
        res.status(400).json({ error: '用户ID和姓名是必需的' })
        return
      }

      const updatedUser = await this.updateUserNameUseCase.execute(userId, name)
      res.json({
        success: true,
        data: {
          id: updatedUser.getId(),
          name: updatedUser.getName(),
          email: updatedUser.getEmail()
        }
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      })
    }
  }
}
```

### 组件化架构

#### 组件通信模式

```typescript
// 1. Props传递 (父 -> 子)
interface ParentProps {
  onChildAction: (data: string) => void
}

const Parent: React.FC<ParentProps> = ({ onChildAction }) => {
  return (
    <div>
      <ChildComponent 
        data="传递给子组件的数据"
        onAction={onChildAction}
      />
    </div>
  )
}

// 2. Context API (全局状态共享)
const UserContext = createContext<{
  user: User | null
  updateUser: (user: User) => void
}>({
  user: null,
  updateUser: () => {}
})

const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)

  const updateUser = (newUser: User) => {
    setUser(newUser)
  }

  return (
    <UserContext.Provider value={{ user, updateUser }}>
      {children}
    </UserContext.Provider>
  )
}

// 3. 事件总线 (跨组件通信)
class EventBus {
  private events: Map<string, Function[]> = new Map()

  on(event: string, callback: Function): void {
    if (!this.events.has(event)) {
      this.events.set(event, [])
    }
    this.events.get(event)!.push(callback)
  }

  off(event: string, callback: Function): void {
    const callbacks = this.events.get(event)
    if (callbacks) {
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  emit(event: string, data?: any): void {
    const callbacks = this.events.get(event)
    if (callbacks) {
      callbacks.forEach(callback => callback(data))
    }
  }
}

const eventBus = new EventBus()

// 4. 状态管理 (Redux/Zustand)
const useUserStore = create<UserState>((set) => ({
  user: null,
  loading: false,
  updateUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading })
}))
```

## 开发流程

### Git工作流程

#### 分支策略

```bash
# 主分支
main                 # 生产环境代码
develop             # 开发集成分支

# 功能分支
feature/user-auth   # 用户认证功能
feature/payment     # 支付功能
feature/ui-redesign # UI重新设计

# 修复分支
hotfix/critical-bug # 紧急修复
bugfix/login-error  # 登录错误修复

# 发布分支
release/v1.2.0      # 1.2.0版本发布
release/v1.1.1      # 1.1.1版本发布
```

#### 提交规范

```bash
# 提交信息格式
<type>(<scope>): <subject>

# 类型
feat:     新功能
fix:      修复
docs:     文档更改
style:    格式更改 (不影响代码含义)
refactor: 重构
test:     添加或修改测试
chore:    构建流程或辅助工具的变动

# 示例
feat(auth): 添加用户登录功能
fix(ui): 修复按钮点击无响应问题
docs(api): 更新API文档
```

### 代码质量控制

#### ESLint配置

```json
{
  "extends": [
    "@react-app/eslint-config",
    "prettier"
  ],
  "rules": {
    "no-console": "warn",
    "no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "react-hooks/exhaustive-deps": "error"
  }
}
```

#### Prettier配置

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

#### Husky Git Hooks

```json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "commit-msg": "commitlint -E HUSKY_GIT_PARAMS"
    }
  },
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": [
      "eslint --fix",
      "prettier --write",
      "git add"
    ]
  }
}
```

### 测试策略

#### 单元测试

```typescript
// __tests__/components/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from '@/components/ui/Button'

describe('Button Component', () => {
  it('renders with default props', () => {
    render(<Button>Click me</Button>)
    
    const button = screen.getByRole('button', { name: /click me/i })
    expect(button).toBeInTheDocument()
    expect(button).toHaveClass('btn--primary')
  })

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Click me</Button>)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
  })
})
```

#### 集成测试

```typescript
// __tests__/pages/UserProfile.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { UserProfile } from '@/pages/UserProfile'
import { store } from '@/store'

describe('UserProfile Page', () => {
  it('loads and displays user information', async () => {
    render(
      <Provider store={store}>
        <UserProfile userId="123" />
      </Provider>
    )

    expect(screen.getByText(/加载中/i)).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText(/张三/i)).toBeInTheDocument()
    })

    expect(screen.getByText(/zhangsan@example.com/i)).toBeInTheDocument()
  })
})
```

#### E2E测试

```typescript
// cypress/integration/user_login.spec.ts
describe('用户登录流程', () => {
  beforeEach(() => {
    cy.visit('/login')
  })

  it('用户可以使用有效凭据登录', () => {
    cy.get('[data-testid=email-input]').type('user@example.com')
    cy.get('[data-testid=password-input]').type('password123')
    cy.get('[data-testid=login-button]').click()

    cy.url().should('include', '/dashboard')
    cy.get('[data-testid=welcome-message]').should('contain', '欢迎回来')
  })

  it('显示无效凭据的错误信息', () => {
    cy.get('[data-testid=email-input]').type('invalid@example.com')
    cy.get('[data-testid=password-input]').type('wrongpassword')
    cy.get('[data-testid=login-button]').click()

    cy.get('[data-testid=error-message]')
      .should('be.visible')
      .and('contain', '邮箱或密码错误')
  })
})
```

## 性能优化策略

### Web前端性能优化

#### 资源优化

```typescript
// 1. 代码分割
const LazyComponent = lazy(() => import('./LazyComponent'))

// 2. 图片懒加载
const LazyImage = ({ src, alt, ...props }) => {
  const [imageSrc, setImageSrc] = useState('')
  const imgRef = useRef()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setImageSrc(src)
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )

    if (imgRef.current) {
      observer.observe(imgRef.current)
    }

    return () => observer.disconnect()
  }, [src])

  return (
    <img
      ref={imgRef}
      src={imageSrc || '/placeholder.jpg'}
      alt={alt}
      {...props}
    />
  )
}

// 3. 虚拟列表
const VirtualList = ({ items, itemHeight, containerHeight }) => {
  const [scrollTop, setScrollTop] = useState(0)

  const visibleStart = Math.floor(scrollTop / itemHeight)
  const visibleEnd = Math.min(
    visibleStart + Math.ceil(containerHeight / itemHeight) + 1,
    items.length
  )

  const visibleItems = items.slice(visibleStart, visibleEnd)

  return (
    <div
      style={{ height: containerHeight, overflow: 'auto' }}
      onScroll={(e) => setScrollTop(e.target.scrollTop)}
    >
      <div style={{ height: items.length * itemHeight, position: 'relative' }}>
        {visibleItems.map((item, index) => (
          <div
            key={visibleStart + index}
            style={{
              position: 'absolute',
              top: (visibleStart + index) * itemHeight,
              height: itemHeight
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}
```

#### 缓存策略

```typescript
// 1. Service Worker缓存
// sw.js
const CACHE_NAME = 'my-app-cache-v1'
const urlsToCache = [
  '/',
  '/static/css/main.css',
  '/static/js/main.js',
  '/static/images/logo.png'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache)
    })
  )
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // 缓存命中，返回缓存
      if (response) {
        return response
      }
      // 缓存未命中，发起网络请求
      return fetch(event.request)
    })
  )
})

// 2. 数据缓存
const useCache = <T>(key: string, fetcher: () => Promise<T>) => {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const cachedData = localStorage.getItem(key)
    if (cachedData) {
      try {
        setData(JSON.parse(cachedData))
      } catch (e) {
        console.error('Failed to parse cached data:', e)
      }
    }

    fetcher()
      .then((result) => {
        setData(result)
        setLoading(false)
        localStorage.setItem(key, JSON.stringify(result))
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [key, fetcher])

  return { data, loading, error }
}
```

### 移动端性能优化

#### React Native性能优化

```typescript
// 1. 使用InteractionManager
import { InteractionManager } from 'react-native'

const HeavyComponent = () => {
  const [data, setData] = useState(null)

  useEffect(() => {
    // 延迟重计算，等待动画完成
    InteractionManager.runAfterInteractions(() => {
      // 重的计算逻辑
      const result = heavyComputation()
      setData(result)
    })
  }, [])

  return (
    <View style={{ flex: 1 }}>
      {data ? <ExpensiveRender data={data} /> : <Loading />}
    </View>
  )
}

// 2. FlatList优化
const OptimizedList = ({ data }) => {
  const renderItem = useCallback(({ item }) => (
    <ListItem key={item.id} item={item} />
  ), [])

  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      removeClippedSubviews={true} // 移除屏幕外的子视图
      maxToRenderPerBatch={10} // 每次渲染最大数量
      updateCellsBatchingPeriod={50} // 更新间隔
      initialNumToRender={10} // 初始渲染数量
      getItemLayout={(data, index) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index
      })}
    />
  )
}

// 3. 内存优化
const useImageCache = () => {
  const cache = useRef(new Map<string, string>())

  const getCachedImage = (uri: string): string => {
    if (cache.current.has(uri)) {
      return cache.current.get(uri)!
    }
    
    // 缓存新图片
    cache.current.set(uri, uri)
    
    // 限制缓存大小
    if (cache.current.size > 100) {
      const firstKey = cache.current.keys().next().value
      cache.current.delete(firstKey)
    }
    
    return uri
  }

  return { getCachedImage }
}
```

#### Flutter性能优化

```dart
// 1. Widget缓存
class ExpensiveWidget extends StatelessWidget {
  final String data;

  const ExpensiveWidget({Key? key, required this.data}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return RepaintBoundary(
      child: Container(
        // 复杂的布局
      ),
    );
  }
}

// 2. ListView优化
class OptimizedListView extends StatelessWidget {
  final List<String> items;

  const OptimizedListView({Key? key, required this.items}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      itemCount: items.length,
      itemExtent: 100.0, // 固定高度，提升性能
      cacheExtent: 20, // 缓存范围
      itemBuilder: (context, index) {
        return ListTile(
          title: Text(items[index]),
        );
      },
    );
  }
}

// 3. 图片缓存优化
class OptimizedImage extends StatelessWidget {
  final String imageUrl;

  const OptimizedImage({Key? key, required this.imageUrl}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return CachedNetworkImage(
      imageUrl: imageUrl,
      placeholder: (context, url) => CircularProgressIndicator(),
      errorWidget: (context, url, error) => Icon(Icons.error),
      memCacheWidth: 800, // 内存缓存宽度
      memCacheHeight: 600, // 内存缓存高度
      maxWidthDiskCache: 800, // 磁盘缓存最大宽度
      maxHeightDiskCache: 600, // 磁盘缓存最大高度
    );
  }
}
```

### 小程序性能优化

#### 页面生命周期优化

```javascript
// utils/pageOptimizer.js
class PageOptimizer {
  static preloadImages(images) {
    images.forEach(src => {
      wx.getImageInfo({
        src,
        success: () => {
          console.log('图片预加载成功:', src)
        },
        fail: () => {
          console.warn('图片预加载失败:', src)
        }
      })
    })
  }

  static debounce(fn, delay = 300) {
    let timer = null
    return function (...args) {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => fn.apply(this, args), delay)
    }
  }

  static throttle(fn, delay = 100) {
    let lastCall = 0
    return function (...args) {
      const now = Date.now()
      if (now - lastCall >= delay) {
        lastCall = now
        fn.apply(this, args)
      }
    }
  }
}

// 在Page中使用
Page({
  data: {
    scrollTop: 0
  },

  onLoad(options) {
    // 预加载关键图片
    PageOptimizer.preloadImages([
      '/assets/images/banner.jpg',
      '/assets/images/avatar.png'
    ])
  },

  onPageScroll: PageOptimizer.throttle(function(e) {
    this.setData({
      scrollTop: e.scrollTop
    })
  }, 50),

  onReachBottom: PageOptimizer.debounce(function() {
    this.loadMore()
  }, 300)
})
```

#### 资源优化

```javascript
// utils/imageOptimize.js
class ImageOptimizer {
  // 压缩图片
  static compressImage(src, quality = 0.8, maxWidth = 750) {
    return new Promise((resolve, reject) => {
      wx.getImageInfo({
        src,
        success: (res) => {
          const { width, height } = res
          const ratio = Math.min(maxWidth / width, 1)
          
          if (ratio < 1) {
            // 需要压缩
            wx.compressImage({
              src,
              quality,
              compressedWidth: width * ratio,
              compressedHeight: height * ratio,
              success: resolve,
              fail: reject
            })
          } else {
            resolve({ tempFilePath: src })
          }
        },
        fail: reject
      })
    })
  }

  // 图片懒加载
  static setupLazyLoad(page, imageList) {
    const observer = wx.createIntersectionObserver(page)
    
    imageList.forEach(item => {
      observer.observe(`.lazy-image-${item.id}`, (res) => {
        if (res.intersectionRatio > 0) {
          // 加载图片
          this.loadImage(item)
          observer.unobserve(`.lazy-image-${item.id}`)
        }
      })
    })
  }

  static loadImage(item) {
    wx.getImageInfo({
      src: item.src,
      success: (res) => {
        const page = getCurrentPages().pop()
        if (page) {
          const data = page.data
          const list = data.list.map(img => {
            if (img.id === item.id) {
              return { ...img, src: res.path, loaded: true }
            }
            return img
          })
          page.setData({ list })
        }
      }
    })
  }
}
```

---

## 总结

本架构设计文档提供了全面的多端应用开发指导，涵盖了技术选型、架构模式、开发流程和性能优化等各个方面。通过统一的技术栈、组件库和开发流程，可以显著提升开发效率，同时保证各端应用的一致性和高性能。

### 关键要点

1. **技术选型**：根据项目需求和团队能力选择合适的技术栈
2. **架构模式**：采用Clean Architecture等分层架构，确保代码可维护性
3. **组件复用**：设计通用组件库，实现跨端代码复用
4. **性能优化**：针对各端特点实施针对性优化策略
5. **开发规范**：建立完善的开发流程和质量控制机制

通过遵循本架构设计，可以构建出高质量、高性能、易维护的多端应用系统。