const { getToken } = require('../../utils/api.js');

Page({
  onLoad() {
    // 检查是否已登录
    const token = getToken();
    if (token) {
      // 已登录，跳转到任务页面
      wx.switchTab({
        url: '/pages/tasks/tasks'
      });
    } else {
      // 未登录，跳转到登录页
      wx.redirectTo({
        url: '/pages/login/login'
      });
    }
  }
});