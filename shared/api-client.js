/**
 * 共享 API 客户端工具
 * 适用于 React Native、微信小程序、支付宝小程序
 */

// API 基础配置
const API_CONFIG = {
  baseURL: 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
};

// 平台检测
const getPlatform = () => {
  if (typeof wx !== 'undefined') return 'wechat';
  if (typeof my !== 'undefined') return 'alipay';
  if (typeof global !== 'undefined' && global.navigator && global.navigator.product === 'ReactNative') return 'reactnative';
  return 'web';
};

// 获取存储方法
const getStorage = () => {
  const platform = getPlatform();
  
  switch (platform) {
    case 'wechat':
      return {
        get: (key) => wx.getStorageSync(key),
        set: (key, value) => wx.setStorageSync(key, value),
        remove: (key) => wx.removeStorageSync(key)
      };
    case 'alipay':
      return {
        get: (key) => my.getStorageSync({ key }).data,
        set: (key, value) => my.setStorageSync({ key, data: value }),
        remove: (key) => my.removeStorageSync({ key })
      };
    case 'reactnative':
      // React Native 将在运行时注入 AsyncStorage
      return null;
    default:
      return {
        get: (key) => localStorage.getItem(key),
        set: (key, value) => localStorage.setItem(key, value),
        remove: (key) => localStorage.removeItem(key)
      };
  }
};

// 获取请求方法
const getRequest = () => {
  const platform = getPlatform();
  
  switch (platform) {
    case 'wechat':
      return (options) => {
        return new Promise((resolve, reject) => {
          wx.request({
            ...options,
            success: (res) => resolve(res),
            fail: (err) => reject(err)
          });
        });
      };
    case 'alipay':
      return (options) => {
        return new Promise((resolve, reject) => {
          my.request({
            ...options,
            success: (res) => resolve(res),
            fail: (err) => reject(err)
          });
        });
      };
    case 'reactnative':
      // React Native 将在运行时注入 axios
      return null;
    default:
      return (options) => fetch(options.url, options);
  }
};

// 获取提示方法
const getToast = () => {
  const platform = getPlatform();
  
  switch (platform) {
    case 'wechat':
      return {
        success: (msg) => wx.showToast({ title: msg, icon: 'success' }),
        error: (msg) => wx.showToast({ title: msg, icon: 'error' }),
        info: (msg) => wx.showToast({ title: msg, icon: 'none' })
      };
    case 'alipay':
      return {
        success: (msg) => my.showToast({ content: msg, type: 'success' }),
        error: (msg) => my.showToast({ content: msg, type: 'fail' }),
        info: (msg) => my.showToast({ content: msg })
      };
    default:
      return {
        success: (msg) => alert(msg),
        error: (msg) => alert(msg),
        info: (msg) => alert(msg)
      };
  }
};

// 创建 API 客户端
class SharedAPIClient {
  constructor() {
    this.platform = getPlatform();
    this.storage = getStorage();
    this.request = getRequest();
    this.toast = getToast();
    this.token = null;
    
    this.loadToken();
  }

  // 加载 token
  loadToken() {
    if (this.storage) {
      this.token = this.storage.get('token');
    }
  }

  // 设置 token
  setToken(token) {
    this.token = token;
    if (this.storage) {
      this.storage.set('token', token);
    }
  }

  // 清除 token
  clearToken() {
    this.token = null;
    if (this.storage) {
      this.storage.remove('token');
    }
  }

  // 请求拦截器
  async request(options) {
    const { url, method = 'GET', data = {}, headers = {} } = options;
    
    // 添加认证头
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const requestOptions = {
      url: API_CONFIG.baseURL + url,
      method,
      data,
      headers: {
        ...API_CONFIG.headers,
        ...headers
      },
      timeout: API_CONFIG.timeout
    };

    try {
      if (this.platform === 'reactnative') {
        // React Native 使用注入的 axios
        throw new Error('React Native 需要注入 axios 实例');
      } else {
        const response = await this.request(requestOptions);
        
        // 微信小程序和支付宝小程序的响应处理
        const resData = response.data || response;
        
        if (response.statusCode === 200 || response.status === 200) {
          if (resData.success) {
            return resData;
          } else {
            throw new Error(resData.message || '请求失败');
          }
        } else if (response.statusCode === 401 || response.status === 401) {
          this.clearToken();
          throw new Error('未授权，请重新登录');
        } else {
          throw new Error(resData.message || '请求失败');
        }
      }
    } catch (error) {
      console.error('API 请求失败:', error);
      
      // 显示错误提示
      if (this.toast && error.message) {
        this.toast.error(error.message);
      }
      
      throw error;
    }
  }

  // GET 请求
  get(url, params = {}) {
    return this.request({
      url,
      method: 'GET',
      data: params
    });
  }

  // POST 请求
  post(url, data = {}) {
    return this.request({
      url,
      method: 'POST',
      data
    });
  }

  // PUT 请求
  put(url, data = {}) {
    return this.request({
      url,
      method: 'PUT',
      data
    });
  }

  // DELETE 请求
  delete(url) {
    return this.request({
      url,
      method: 'DELETE'
    });
  }

  // PATCH 请求
  patch(url, data = {}) {
    return this.request({
      url,
      method: 'PATCH',
      data
    });
  }
}

// 创建单例实例
const sharedAPIClient = new SharedAPIClient();

// 为 React Native 注入 axios
export const injectAxios = (axiosInstance) => {
  sharedAPIClient.request = async (options) => {
    const { url, method = 'GET', data = {}, headers = {} } = options;
    
    // 添加认证头
    if (sharedAPIClient.token) {
      headers.Authorization = `Bearer ${sharedAPIClient.token}`;
    }

    try {
      const response = await axiosInstance({
        url: API_CONFIG.baseURL + url,
        method,
        data,
        headers: {
          ...API_CONFIG.headers,
          ...headers
        },
        timeout: API_CONFIG.timeout
      });
      
      if (response.data.success) {
        return response.data;
      } else {
        throw new Error(response.data.message || '请求失败');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        sharedAPIClient.clearToken();
        throw new Error('未授权，请重新登录');
      }
      throw error;
    }
  };
};

export default sharedAPIClient;
export { getPlatform, getStorage, getRequest, getToast };