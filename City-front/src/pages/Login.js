import React, { useState, useEffect } from 'react';
import { Form, Input, Button, message, Card } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure, clearError } from '../store/authSlice';
import { login as loginApi } from '../services/auth';
import './Login.css';

const Login = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector(state => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) {
      message.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const onFinish = async (values) => {
    try {
      dispatch(loginStart());
      const response = await loginApi(values);
      dispatch(loginSuccess({
        user: response.user,
        token: response.token
      }));
      message.success('登录成功');
      navigate('/dashboard');
    } catch (error) {
      dispatch(loginFailure(error.response?.data?.message || '登录失败，请检查用户名和密码'));
    }
  };

  return React.createElement(
    'div',
    { className: 'login-container' },
    React.createElement(
      Card,
      { title: '城市规划管理系统', className: 'login-card' },
      React.createElement(
        Form,
        {
          form: form,
          name: 'login',
          initialValues: { remember: true },
          onFinish: onFinish,
          size: 'large'
        },
        React.createElement(
          Form.Item,
          {
            name: 'username',
            rules: [{ required: true, message: '请输入用户名!' }]
          },
          React.createElement(Input, { prefix: React.createElement(UserOutlined), placeholder: '用户名' })
        ),
        React.createElement(
          Form.Item,
          {
            name: 'password',
            rules: [{ required: true, message: '请输入密码!' }]
          },
          React.createElement(Input.Password, { prefix: React.createElement(LockOutlined), placeholder: '密码' })
        ),
        React.createElement(
          Form.Item,
          null,
          React.createElement(Button, { type: 'primary', htmlType: 'submit', loading: loading, block: true }, '登录')
        )
      )
    )
  );
};

export default Login;
