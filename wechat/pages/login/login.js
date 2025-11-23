// pages/login/login.js
const app = getApp();

Page({
  data: {
    email: '',
    password: '',
    showPassword: false,
    isLoading: false
  },

  onEmailInput(e) {
    this.setData({
      email: e.detail.value
    });
  },

  onPasswordInput(e) {
    this.setData({
      password: e.detail.value
    });
  },

  togglePassword() {
    this.setData({
      showPassword: !this.data.showPassword
    });
  },

  async onLogin() {
    const { email, password } = this.data;
    
    if (!email || !password) {
      wx.showToast({
        title: '请填写邮箱和密码',
        icon: 'error'
      });
      return;
    }

    this.setData({ isLoading: true });

    try {
      const response = await app.request({
        url: '/auth/login',
        method: 'POST',
        data: { email, password }
      });

      if (response.success) {
        const { user, token } = response.data;
        app.setAuth(token, user);
        
        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500,
          success: () => {
            wx.switchTab({
              url: '/pages/home/home'
            });
          }
        });
      }
    } catch (error) {
      wx.showToast({
        title: error.message || '登录失败',
        icon: 'error'
      });
    } finally {
      this.setData({ isLoading: false });
    }
  },

  goToRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    });
  },

  goToForgotPassword() {
    wx.navigateTo({
      url: '/pages/forgot-password/forgot-password'
    });
  }
});