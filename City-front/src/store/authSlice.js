import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAuthenticated: false,
  user: null,
  token: localStorage.getItem('token') || null,
  loading: false,
  error: null,
}
;
/*const initialState = {
  isAuthenticated: true, // 改为true
  user: {username: 'admin', role: 'admin'}, // 添加模拟用户
  token: 'fake-token', // 添加模拟令牌
  loading: false,
  error: null,
};*/


const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('token', action.payload.token);
      // 存储用户名到localStorage，用于后续获取用户信息
      if (action.payload.user && action.payload.user.username) {
        localStorage.setItem('username', action.payload.user.username);
      }
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      localStorage.removeItem('token');
      // 清除localStorage中的用户名
      localStorage.removeItem('username');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { loginStart, loginSuccess, loginFailure, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
