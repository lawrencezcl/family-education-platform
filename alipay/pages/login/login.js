const { api, utils } = require('../../utils/api.js');

Page({
  data: {
    email: '',
    password: '',
    loading: false
  },

  onInputEmail(e) {
    this.setData({
      email: e.detail.value
    });
  },

  onInputPassword(e) {
    this.setData({
      password: e.detail.value
    });
  },

  async onLogin() {
    const { email, password } = this.data;
    
    if (!email || !password) {
      utils.showToast('请填写邮箱和密码');
      return;
    }

    this.setData({ loading: true });
    
    try {
      const result = await api.auth.login({
        email: email,
        password: password
      });
      
      // 存储token和用户信息
      const { token, user } = result.data;
      my.setStorageSync({
        key: 'auth_token',
        data: token
      });
      my.setStorageSync({
        key: 'user_info',
        data: user
      });
      
      utils.showToast('登录成功', 'success');
      
      // 跳转到主页
      setTimeout(() => {
        my.switchTab({
          url: '/pages/tasks/tasks'
        });
      }, 1500);
      
    } catch (error) {
      utils.showToast(error.message || '登录失败');
    } finally {
      this.setData({ loading: false });
    }
  },

  onGoToRegister() {
    my.navigateTo({
      url: '/pages/register/register'
    });
  }
});