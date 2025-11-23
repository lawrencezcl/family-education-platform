const { getUserInfo, clearStorage } = require('../../utils/api.js');

Page({
  data: {
    userInfo: null
  },

  onLoad() {
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
  },

  loadUserInfo() {
    const userInfo = getUserInfo();
    this.setData({ userInfo });
  },

  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          clearStorage();
          wx.reLaunch({
            url: '/pages/login/login'
          });
        }
      }
    });
  }
});