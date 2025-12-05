import React, { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Card, Modal, Tag, message, Popconfirm } from 'antd';
import { SearchOutlined, PlusOutlined, EyeOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchApprovals } from '../store/approvalSlice';
import './ApprovalList.css';

const { Search } = Input;

const ApprovalList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { approvals, loading, pagination } = useSelector(state => state.approval);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    dispatch(fetchApprovals({ page: pagination.current, pageSize: pagination.pageSize }));
  }, [dispatch, pagination.current, pagination.pageSize]);

  const handleTableChange = (pagination) => {
    dispatch(fetchApprovals({ 
      page: pagination.current, 
      pageSize: pagination.pageSize,
      search: searchText
    }));
  };

  const handleSearch = (value) => {
    setSearchText(value);
    dispatch(fetchApprovals({ 
      page: 1, 
      pageSize: pagination.pageSize,
      search: value
    }));
  };

  const handleViewDetail = (id) => {
    navigate(`/approval/${id}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'orange';
      case 'APPROVED': return 'green';
      case 'REJECTED': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING': return '待审批';
      case 'APPROVED': return '已通过';
      case 'REJECTED': return '已拒绝';
      default: return status;
    }
  };

  const columns = [
    {
      title: '项目名称',
      dataIndex: 'projectName',
      key: 'projectName',
      render: text => React.createElement('a', null, text),
    },
    {
      title: '申请人',
      dataIndex: 'applicant',
      key: 'applicant',
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: status => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '审批人',
      dataIndex: 'approver',
      key: 'approver',
      render: approver => approver || '未分配',
    },
    {
      title: '提交时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: date => new Date(date).toLocaleDateString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="link" 
            icon={<EyeOutlined />} 
            onClick={() => handleViewDetail(record.id)}
          >
            查看
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="approval-list">
      <Card>
        <div className="approval-list-header">
          <div className="approval-list-title">
            <h2>审批管理</h2>
          </div>
          <div className="approval-list-actions">
            <Search
              placeholder="搜索审批"
              allowClear
              enterButton={<SearchOutlined />}
              size="middle"
              onSearch={handleSearch}
              style={{ width: 250, marginRight: 16 }}
            />
          </div>
        </div>
        <Table
          columns={columns}
          dataSource={approvals}
          loading={loading}
          onChange={handleTableChange}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          rowKey="id"
        />
      </Card>
    </div>
  );
};

export default ApprovalList;
