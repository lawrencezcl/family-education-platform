# 家庭共育合伙人 - 多平台移动客户端

本项目包含三个移动客户端平台：React Native App、微信小程序和支付宝小程序。

## 项目结构

```
mobile/          # React Native 应用
├── App.tsx      # 应用入口
├── src/
│   ├── screens/ # 页面组件
│   ├── navigation/ # 导航配置
│   ├── services/ # API 服务
│   └── store/   # 状态管理

wechat/          # 微信小程序
├── app.js       # 应用入口
├── app.json     # 应用配置
├── pages/       # 页面目录
└── images/      # 图片资源

alipay/          # 支付宝小程序
├── app.js       # 应用入口
├── mini.project.json # 项目配置
├── pages/       # 页面目录
└── images/      # 图片资源
```

## 功能特性

### 通用功能
- ✅ 用户认证（登录/注册）
- ✅ 任务管理
- ✅ 消息系统
- ✅ 内容浏览
- ✅ 个人中心

### React Native 特有功能
- 📱 跨平台支持（iOS/Android）
- 📷 相机访问
- 📍 位置服务
- 🔔 推送通知
- 💾 本地存储

### 小程序特有功能
- 🎯 微信/支付宝生态集成
- 📋 小程序分享
- 💳 支付集成（支付宝）
- 👥 社交功能

## 开发环境要求

### React Native
- Node.js >= 14
- React Native CLI
- Android Studio / Xcode
- Expo CLI（可选）

### 微信小程序
- 微信开发者工具
- 小程序 AppID

### 支付宝小程序
- 支付宝开发者工具
- 小程序 AppID

## 快速开始

### React Native
```bash
cd mobile
npm install
npm start
# 或者使用 Expo
expo start
```

### 微信小程序
1. 打开微信开发者工具
2. 导入 `wechat` 目录
3. 配置 AppID
4. 开始开发

### 支付宝小程序
1. 打开支付宝开发者工具
2. 导入 `alipay` 目录
3. 配置 AppID
4. 开始开发

## API 集成

所有平台都使用相同的后端 API：
- 基础地址：`http://localhost:3000/api`
- 认证方式：JWT Token
- 数据格式：JSON

## 状态管理

- React Native: Zustand
- 微信小程序: 原生状态管理
- 支付宝小程序: 原生状态管理

## 注意事项

1. **跨域问题**: 确保后端 API 支持跨域请求
2. **网络请求**: 小程序需要在后台配置合法域名
3. **图片资源**: 需要放置相应的图标文件
4. **用户权限**: 根据用户角色显示不同功能

## 后续开发计划

- [ ] 完善所有页面功能
- [ ] 添加更多移动端特性
- [ ] 优化用户体验
- [ ] 添加离线功能
- [ ] 集成推送通知
- [ ] 性能优化

## 技术支持

如遇到问题，请检查：
1. 后端 API 是否正常运行
2. 网络配置是否正确
3. 依赖包是否完整安装
4. 各平台开发者工具是否为最新版本