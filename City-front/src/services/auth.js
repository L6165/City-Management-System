import api from './api';

// 用户登录
export const login = async (credentials) => {
  return api.post('/users/login', credentials);
};

// 用户注册
export const register = async (userData) => {
  return api.post('/users/register', userData);
};

// 获取用户信息
export const getUserInfo = async () => {
  // 从localStorage获取当前登录用户的用户名
  const username = localStorage.getItem('username');
  if (!username) {
    throw new Error('未找到用户名，请先登录');
  }
  return api.get(`/users/info?username=${username}`);
};

// 修改密码
export const changePassword = async (passwordData) => {
  return api.post('/users/change-password', passwordData);
};

// 退出登录
export const logout = async () => {
  return api.post('/users/logout');
};
