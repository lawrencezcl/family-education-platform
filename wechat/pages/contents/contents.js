Page({
  data: {
    loading: false
  },

  onLoad() {
    // 内容页面加载逻辑
  },

  onContentTap() {
    wx.navigateTo({
      url: '/pages/content-detail/content-detail?id=1'
    });
  }
});