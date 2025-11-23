Page({
  data: {
    loading: false
  },

  onLoad() {
    // 消息页面加载逻辑
  },

  onMessageTap() {
    wx.navigateTo({
      url: '/pages/message-detail/message-detail?id=1'
    });
  }
});