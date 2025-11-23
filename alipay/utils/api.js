// API基础配置
const API_BASE_URL = 'http://localhost:3001/api';

// 获取存储的token
function getToken() {
  return my.getStorageSync({ key: 'auth_token' }).data || '';
}

// 获取存储的用户信息
function getUserInfo() {
  try {
    return my.getStorageSync({ key: 'user_info' }).data || null;
  } catch (e) {
    return null;
  }
}

// 设置存储的token
function setToken(token) {
  my.setStorageSync({
    key: 'auth_token',
    data: token
  });
}

// 设置存储的用户信息
function setUserInfo(userInfo) {
  my.setStorageSync({
    key: 'user_info',
    data: userInfo
  });
}

// 清除存储的信息
function clearStorage() {
  my.removeStorageSync({ key: 'auth_token' });
  my.removeStorageSync({ key: 'user_info' });
}

// 请求封装
function request(options) {
  return new Promise((resolve, reject) => {
    const token = getToken();
    
    my.request({
      url: API_BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.headers
      },
      success: (res) => {
        if (res.status === 200) {
          resolve(res.data);
        } else if (res.status === 401) {
          // 未授权，清除token并跳转到登录页
          clearStorage();
          my.reLaunch({
            url: '/pages/login/login'
          });
          reject(new Error('未授权访问'));
        } else {
          reject(new Error(res.data.message || '请求失败'));
        }
      },
      fail: (err) => {
        reject(new Error('网络请求失败'));
      }
    });
  });
}

// API接口定义
const api = {
  // 认证相关
  auth: {
    login: (data) => request({
      url: '/auth/login',
      method: 'POST',
      data: data
    }),
    
    register: (data) => request({
      url: '/auth/register',
      method: 'POST',
      data: data
    }),
    
    logout: () => request({
      url: '/auth/logout',
      method: 'POST'
    })
  },
  
  // 任务相关
  tasks: {
    getList: (params) => request({
      url: '/tasks',
      data: params
    }),
    
    getDetail: (id) => request({
      url: `/tasks/${id}`
    }),
    
    create: (data) => request({
      url: '/tasks',
      method: 'POST',
      data: data
    }),
    
    update: (id, data) => request({
      url: `/tasks/${id}`,
      method: 'PUT',
      data: data
    }),
    
    delete: (id) => request({
      url: `/tasks/${id}`,
      method: 'DELETE'
    }),
    
    submit: (id, data) => request({
      url: `/tasks/${id}/submit`,
      method: 'POST',
      data: data
    })
  },
  
  // 内容相关
  contents: {
    getList: (params) => request({
      url: '/contents',
      data: params
    }),
    
    getDetail: (id) => request({
      url: `/contents/${id}`
    }),
    
    create: (data) => request({
      url: '/contents',
      method: 'POST',
      data: data
    }),
    
    update: (id, data) => request({
      url: `/contents/${id}`,
      method: 'PUT',
      data: data
    }),
    
    delete: (id) => request({
      url: `/contents/${id}`,
      method: 'DELETE'
    }),
    
    like: (id) => request({
      url: `/contents/${id}/like`,
      method: 'POST'
    }),
    
    comment: (id, data) => request({
      url: `/contents/${id}/comments`,
      method: 'POST',
      data: data
    })
  },
  
  // 消息相关
  messages: {
    getList: (params) => request({
      url: '/messages',
      data: params
    }),
    
    getDetail: (id) => request({
      url: `/messages/${id}`
    }),
    
    create: (data) => request({
      url: '/messages',
      method: 'POST',
      data: data
    }),
    
    markAsRead: (id) => request({
      url: `/messages/${id}/read`,
      method: 'PUT'
    }),
    
    getUnreadCount: () => request({
      url: '/messages/unread-count'
    })
  },
  
  // 用户相关
  users: {
    getProfile: () => request({
      url: '/users/profile'
    }),
    
    updateProfile: (data) => request({
      url: '/users/profile',
      method: 'PUT',
      data: data
    }),
    
    getPoints: () => request({
      url: '/users/points'
    }),
    
    getPointsHistory: () => request({
      url: '/users/points/history'
    })
  },
  
  // 文件上传
  files: {
    upload: (filePath) => {
      return new Promise((resolve, reject) => {
        my.uploadFile({
          url: API_BASE_URL + '/files/upload',
          filePath: filePath,
          fileName: 'file',
          header: {
            'Authorization': getToken() ? `Bearer ${getToken()}` : ''
          },
          success: (res) => {
            if (res.statusCode === 200) {
              resolve(JSON.parse(res.data));
            } else {
              reject(new Error('上传失败'));
            }
          },
          fail: (err) => {
            reject(new Error('上传失败'));
          }
        });
      });
    }
  }
};

// 工具函数
const utils = {
  formatDate: (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  },
  
  formatDateTime: (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  },
  
  showToast: (content, type = 'none') => {
    my.showToast({
      content: content,
      type: type,
      duration: 2000
    });
  },
  
  showLoading: (content = '加载中...') => {
    my.showLoading({
      content: content,
      delay: 0
    });
  },
  
  hideLoading: () => {
    my.hideLoading();
  },
  
  showModal: (title, content) => {
    return new Promise((resolve) => {
      my.confirm({
        title: title,
        content: content,
        success: (res) => {
          resolve(res.confirm);
        }
      });
    });
  }
};

module.exports = {
  api,
  utils,
  getToken,
  getUserInfo,
  setToken,
  setUserInfo,
  clearStorage
};