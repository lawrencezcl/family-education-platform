// pages/home/home.js
const app = getApp();

Page({
  data: {
    userInfo: null,
    contents: [],
    isLoading: true,
    roleText: ''
  },

  onLoad() {
    this.loadUserInfo();
    this.loadContents();
  },

  onShow() {
    // 页面显示时刷新数据
    if (this.data.userInfo) {
      this.loadContents();
    }
  },

  onPullDownRefresh() {
    this.loadContents().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  loadUserInfo() {
    const userInfo = app.globalData.userInfo;
    if (userInfo) {
      this.setData({
        userInfo: userInfo,
        roleText: this.getRoleText(userInfo.role)
      });
    }
  },

  getRoleText(role) {
    const roleMap = {
      'student': '学生',
      'parent': '家长',
      'teacher': '教师'
    };
    return roleMap[role] || '用户';
  },

  async loadContents() {
    try {
      const response = await app.request({
        url: '/contents',
        method: 'GET',
        data: {
          category: 'education',
          status: 'published',
          limit: 10
        }
      });

      if (response.success) {
        this.setData({
          contents: response.data,
          isLoading: false
        });
      }
    } catch (error) {
      console.error('加载内容失败:', error);
      this.setData({
        isLoading: false
      });
    }
  },

  onContentTap(e) {
    const contentId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/content-detail/content-detail?id=${contentId}`
    });
  },

  formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    
    // 小于1小时
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return `${minutes}分钟前`;
    }
    
    // 小于24小时
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours}小时前`;
    }
    
    // 小于7天
    if (diff < 604800000) {
      const days = Math.floor(diff / 86400000);
      return `${days}天前`;
    }
    
    // 超过7天显示具体日期
    return date.toLocaleDateString();
  }
});