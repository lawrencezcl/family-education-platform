const { api, utils } = require('../../utils/api.js');

Page({
  data: {
    tasks: [],
    loading: true,
    refreshing: false
  },

  onLoad() {
    this.loadTasks();
  },

  onShow() {
    // 页面显示时刷新数据
    if (this.data.tasks.length > 0) {
      this.loadTasks();
    }
  },

  onPullDownRefresh() {
    this.setData({ refreshing: true });
    this.loadTasks();
  },

  async loadTasks() {
    try {
      utils.showLoading('加载中...');
      const result = await api.tasks.getList({ page: 1, limit: 20 });
      
      this.setData({
        tasks: result.data.data || []
      });
      
    } catch (error) {
      utils.showToast(error.message || '加载失败');
    } finally {
      utils.hideLoading();
      this.setData({ loading: false, refreshing: false });
      wx.stopPullDownRefresh();
    }
  },

  onTaskTap(e) {
    const taskId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/task-detail/task-detail?id=${taskId}`
    });
  },

  getStatusText(status) {
    const statusMap = {
      'draft': '草稿',
      'published': '已发布',
      'in_progress': '进行中',
      'completed': '已完成',
      'overdue': '已逾期'
    };
    return statusMap[status] || status;
  },

  getStatusColor(status) {
    const colorMap = {
      'draft': '#9ca3af',
      'published': '#3B82F6',
      'in_progress': '#F59E0B',
      'completed': '#10B981',
      'overdue': '#EF4444'
    };
    return colorMap[status] || '#6B7280';
  },

  getTypeText(type) {
    const typeMap = {
      'homework': '作业',
      'reading': '阅读',
      'exercise': '运动',
      'housework': '家务',
      'creative': '创意',
      'other': '其他'
    };
    return typeMap[type] || type;
  },

  formatDate(dateString) {
    return utils.formatDate(dateString);
  }
});