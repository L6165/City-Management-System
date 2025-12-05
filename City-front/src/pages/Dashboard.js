import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Spin } from 'antd';
import { UserOutlined, FileTextOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchArchives } from '../store/archiveSlice';
import { fetchApprovals } from '../store/approvalSlice';
import { getUserInfo } from '../services/auth';
import './Dashboard.css';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { archives, loading: archiveLoading } = useSelector(state => state.archive);
  const { approvals, loading: approvalLoading } = useSelector(state => state.approval);
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 获取用户信息
        const userResponse = await getUserInfo();
        setUserInfo(userResponse);

        // 获取档案数据
        dispatch(fetchArchives({ page: 1, pageSize: 5 }));

        // 获取审批数据
        dispatch(fetchApprovals({ page: 1, pageSize: 5 }));
      } catch (error) {
        console.error('获取仪表板数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dispatch]);

  // 统计数据
  const stats = {
    totalArchives: archives.length || 0,
    pendingApprovals: approvals.filter(a => a.status === 'PENDING').length || 0,
    approvedToday: approvals.filter(a => 
      a.status === 'APPROVED' && 
      new Date(a.updatedAt).toDateString() === new Date().toDateString()
    ).length || 0,
    totalUsers: 1, // 暂时写死，实际应从API获取
  };

  // 最近档案表格列
  const archiveColumns = [
    {
      title: '档案名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: type => React.createElement(Tag, { color: 'blue' }, type),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: date => new Date(date).toLocaleDateString(),
    },
  ];

  // 待审批表格列
  const approvalColumns = [
    {
      title: '项目名称',
      dataIndex: 'projectName',
      key: 'projectName',
    },
    {
      title: '申请人',
      dataIndex: 'applicant',
      key: 'applicant',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: status => {
        const color = status === 'PENDING' ? 'orange' : status === 'APPROVED' ? 'green' : 'red';
        const text = status === 'PENDING' ? '待审批' : status === 'APPROVED' ? '已通过' : '已拒绝';
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '提交时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: date => new Date(date).toLocaleDateString(),
    },
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>欢迎回来，{userInfo?.username || '用户'}</h2>
        <p>以下是系统概览信息</p>
      </div>

      <Row gutter={16} className="dashboard-stats">
        <Col span={6}>
          <Card>
            <Statistic
              title="总档案数"
              value={stats.totalArchives}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待审批"
              value={stats.pendingApprovals}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日已审批"
              value={stats.approvedToday}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="用户总数"
              value={stats.totalUsers}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} className="dashboard-content">
        <Col span={12}>
          <Card title="最近档案" className="dashboard-card">
            <Table
              dataSource={archives}
              columns={archiveColumns}
              pagination={false}
              loading={archiveLoading}
              rowKey="id"
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="待审批项目" className="dashboard-card">
            <Table
              dataSource={approvals}
              columns={approvalColumns}
              pagination={false}
              loading={approvalLoading}
              rowKey="id"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
