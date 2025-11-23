/**
 * 家庭共育合伙人支付宝小程序应用入口
 */
App({
  // 全局数据
  globalData: {
    userInfo: null,
    token: null,
    apiBase: 'http://localhost:3000/api'
  },

  // 应用启动时触发
  onLaunch(options) {
    console.log('家庭共育合伙人小程序启动', options);
    
    // 检查登录状态
    this.checkAuth();
  },

  // 应用显示时触发
  onShow() {
    console.log('小程序显示');
  },

  // 应用隐藏时触发
  onHide() {
    console.log('小程序隐藏');
  },

  // 错误处理
  onError(msg) {
    console.error('小程序错误:', msg);
    my.showToast({
      content: '程序运行出错，请重试',
      type: 'fail'
    });
  },

  // 检查登录状态
  checkAuth() {
    const token = my.getStorageSync({ key: 'token' }).data;
    if (token) {
      this.globalData.token = token;
      this.getUserInfo();
    }
  },

  // 获取用户信息
  async getUserInfo() {
    try {
      const response = await this.request({
        url: '/auth/verify',
        method: 'GET'
      });
      
      if (response.success) {
        this.globalData.userInfo = response.data.user;
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
      this.clearAuth();
    }
  },

  // 设置认证信息
  setAuth(token, userInfo) {
    this.globalData.token = token;
    this.globalData.userInfo = userInfo;
    my.setStorageSync({
      key: 'token',
      data: token
    });
    my.setStorageSync({
      key: 'userInfo',
      data: userInfo
    });
  },

  // 清除认证信息
  clearAuth() {
    this.globalData.token = null;
    this.globalData.userInfo = null;
    my.removeStorageSync({ key: 'token' });
    my.removeStorageSync({ key: 'userInfo' });
  },

  // 请求封装
  request(options) {
    return new Promise((resolve, reject) => {
      const { url, method = 'GET', data = {}, headers = {} } = options;
      
      // 添加认证头
      if (this.globalData.token) {
        headers.Authorization = `Bearer ${this.globalData.token}`;
      }

      my.request({
        url: this.globalData.apiBase + url,
        method,
        data,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        success: (res) => {
          if (res.status === 200) {
            resolve(res.data);
          } else if (res.status === 401) {
            this.clearAuth();
            my.reLaunch({ url: '/pages/login/login' });
            reject(new Error('未授权'));
          } else {
            reject(new Error(res.data.message || '请求失败'));
          }
        },
        fail: (error) => {
          console.error('请求失败:', error);
          reject(new Error('网络错误'));
        }
      });
    });
  },

  // 显示错误提示
  showError(message) {
    my.showToast({
      content: message,
      type: 'fail'
    });
  },

  // 显示成功提示
  showSuccess(message) {
    my.showToast({
      content: message,
      type: 'success'
    });
  }
});