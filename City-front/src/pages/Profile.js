import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Avatar, Divider } from 'antd';
import { UserOutlined, MailOutlined, TeamOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfo } from '../services/auth';
import './Profile.css';

const { Item: FormItem } = Form;

const Profile = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await getUserInfo();
        setProfileData(response);
        form.setFieldsValue({
          username: response.username,
          email: response.email,
          fullName: response.fullName,
          department: response.department,
          role: response.role
        });
      } catch (error) {
        message.error('获取用户信息失败: ' + (error.message || '未知错误'));
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [form]);

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleCancel = () => {
    setEditMode(false);
    form.setFieldsValue(profileData);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      // 这里应该调用更新用户信息的API
      // await updateUserProfile(values);
      message.success('个人信息更新成功');
      setProfileData(values);
      setEditMode(false);
    } catch (error) {
      message.error('更新失败: ' + (error.message || '未知错误'));
    }
  };

  return (
    <div className="profile-container">
      <Card title="个人资料" className="profile-card">
        <div className="profile-header">
          <Avatar size={80} icon={<UserOutlined />} className="profile-avatar" />
          <h2 className="profile-name">{profileData?.fullName || '用户'}</h2>
          <p className="profile-role">{profileData?.role || '角色'}</p>
        </div>
        <Divider />
        <Form
          form={form}
          layout="vertical"
          className="profile-form"
        >
          <FormItem
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input prefix={<UserOutlined />} disabled={!editMode} />
          </FormItem>
          <FormItem
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input prefix={<MailOutlined />} disabled={!editMode} />
          </FormItem>
          <FormItem
            name="fullName"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input disabled={!editMode} />
          </FormItem>
          <FormItem
            name="department"
            label="部门"
            rules={[{ required: true, message: '请输入部门' }]}
          >
            <Input prefix={<TeamOutlined />} disabled={!editMode} />
          </FormItem>
          <FormItem
            name="role"
            label="角色"
          >
            <Input disabled />
          </FormItem>
        </Form>
        <div className="profile-actions">
          {editMode ? (
            <>
              <Button type="primary" onClick={handleSave} loading={loading}>
                保存
              </Button>
              <Button onClick={handleCancel}>
                取消
              </Button>
            </>
          ) : (
            <Button type="primary" onClick={handleEdit}>
              编辑
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Profile;
