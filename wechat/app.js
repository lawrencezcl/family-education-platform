App({
  onLaunch() {
    console.log('家庭共育合伙人小程序启动');
    
    // 检查登录状态
    this.checkAuth();
    
    // 初始化全局数据
    this.globalData = {
      userInfo: null,
      token: null,
      apiBase: 'http://localhost:3000/api'
    };
  },

  onShow() {
    console.log('小程序显示');
  },

  onHide() {
    console.log('小程序隐藏');
  },

  onError(msg) {
    console.error('小程序错误:', msg);
  },

  // 检查登录状态
  checkAuth() {
    const token = wx.getStorageSync('token');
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
    wx.setStorageSync('token', token);
    wx.setStorageSync('userInfo', userInfo);
  },

  // 清除认证信息
  clearAuth() {
    this.globalData.token = null;
    this.globalData.userInfo = null;
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
  },

  // 请求封装
  request(options) {
    return new Promise((resolve, reject) => {
      const { url, method = 'GET', data = {}, header = {} } = options;
      
      // 添加认证头
      if (this.globalData.token) {
        header.Authorization = `Bearer ${this.globalData.token}`;
      }

      wx.request({
        url: this.globalData.apiBase + url,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          ...header
        },
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data);
          } else if (res.statusCode === 401) {
            this.clearAuth();
            wx.reLaunch({ url: '/pages/login/login' });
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
    wx.showToast({
      title: message,
      icon: 'error',
      duration: 2000
    });
  },

  // 显示成功提示
  showSuccess(message) {
    wx.showToast({
      title: message,
      icon: 'success',
      duration: 2000
    });
  }
});