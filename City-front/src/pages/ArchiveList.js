import React, { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Card, Modal, Form, Select, Upload, message, Popconfirm, Tag } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined, EyeOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchArchives, createArchive, updateArchive, deleteArchive } from '../store/archiveSlice';
import { fetchArchives as fetchArchivesApi } from '../services/archive';
import './ArchiveList.css';

const { Option } = Select;
const { Search } = Input;
const { TextArea } = Input;

const ArchiveList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { archives, loading, pagination } = useSelector(state => state.archive);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [currentArchive, setCurrentArchive] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    dispatch(fetchArchives({ page: pagination.current, pageSize: pagination.pageSize }));
  }, [dispatch, pagination.current, pagination.pageSize]);

  const handleTableChange = (pagination) => {
    dispatch(fetchArchives({ 
      page: pagination.current, 
      pageSize: pagination.pageSize,
      search: searchText
    }));
  };

  const handleSearch = (value) => {
    setSearchText(value);
    dispatch(fetchArchives({ 
      page: 1, 
      pageSize: pagination.pageSize,
      search: value
    }));
  };

  const showModal = (archive = null) => {
    setCurrentArchive(archive);
    if (archive) {
      form.setFieldsValue({
        ...archive,
      });
    } else {
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setFileList([]);
    setCurrentArchive(null);
  };

  const handleDetailCancel = () => {
    setIsDetailModalVisible(false);
    setCurrentArchive(null);
  };

  const handleViewDetail = (archive) => {
    setCurrentArchive(archive);
    setIsDetailModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      // 直接调用dispatch，不使用unwrap()
      await dispatch(deleteArchive(id));
      message.success('删除成功');
      dispatch(fetchArchives({ page: pagination.current, pageSize: pagination.pageSize }));
    } catch (error) {
      message.error('删除失败: ' + (error.message || '未知错误'));
    }
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();

      if (currentArchive) {
        // 更新档案
        await dispatch(updateArchive({ id: currentArchive.id, ...values }));
        message.success('更新成功');
      } else {
        // 创建档案
        await dispatch(createArchive(values));
        message.success('创建成功');
      }

      setIsModalVisible(false);
      form.resetFields();
      setFileList([]);
      setCurrentArchive(null);
      
      // 操作完成后刷新列表
      dispatch(fetchArchives({ page: pagination.current, pageSize: pagination.pageSize }));
    } catch (error) {
      message.error(currentArchive ? '更新失败' : '创建失败: ' + (error.message || '未知错误'));
    }
  };

  const uploadProps = {
    name: 'file',
    multiple: false,
    fileList,
    onChange: (info) => {
      setFileList(info.fileList.slice(-1)); // 只保留最后一个文件
    },
    beforeUpload: () => {
      return false; // 阻止自动上传
    },
  };

  const columns = [
    {
      title: '档案名称',
      dataIndex: 'name',
      key: 'name',
      render: text => React.createElement('a', null, text),
    },
    {
      title: '档案编号',
      dataIndex: 'archiveNumber',
      key: 'archiveNumber',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: type => {
        const color = type === '规划方案' ? 'blue' : type === '审批文件' ? 'green' : 'orange';
        return <Tag color={color}>{type}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: status => {
        const color = status === '已归档' ? 'green' : status === '待审批' ? 'orange' : 'red';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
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
            onClick={() => handleViewDetail(record)}
          >
            查看
          </Button>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => showModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个档案吗?"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="archive-list">
      <Card>
        <div className="archive-list-header">
          <div className="archive-list-title">
            <h2>档案管理</h2>
          </div>
          <div className="archive-list-actions">
            <Search
              placeholder="搜索档案"
              allowClear
              enterButton={<SearchOutlined />}
              size="middle"
              onSearch={handleSearch}
              style={{ width: 250, marginRight: 16 }}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
              新建档案
            </Button>
          </div>
        </div>
        <Table
          columns={columns}
          dataSource={archives}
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

      {/* 新建/编辑档案模态框 */}
      <Modal
        title={currentArchive ? '编辑档案' : '新建档案'}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            type: '规划方案',
            status: '待审批',
          }}
        >
          <Form.Item
            name="name"
            label="档案名称"
            rules={[{ required: true, message: '请输入档案名称' }]}
          >
            <Input placeholder="请输入档案名称" />
          </Form.Item>
          <Form.Item
            name="archiveNumber"
            label="档案编号"
            rules={[{ required: true, message: '请输入档案编号' }]}
          >
            <Input placeholder="请输入档案编号" />
          </Form.Item>
          <Form.Item
            name="type"
            label="档案类型"
            rules={[{ required: true, message: '请选择档案类型' }]}
          >
            <Select placeholder="请选择档案类型">
              <Option value="规划方案">规划方案</Option>
              <Option value="审批文件">审批文件</Option>
              <Option value="其他">其他</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="description"
            label="档案描述"
          >
            <TextArea rows={4} placeholder="请输入档案描述" />
          </Form.Item>
          <Form.Item
            name="file"
            label="上传文件"
          >
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>

      {/* 档案详情模态框 */}
      <Modal
        title="档案详情"
        visible={isDetailModalVisible}
        onCancel={handleDetailCancel}
        footer={[
          <Button key="close" onClick={handleDetailCancel}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {currentArchive && (
          <div className="archive-detail">
            <div className="archive-detail-item">
              <span className="archive-detail-label">档案名称:</span>
              <span className="archive-detail-value">{currentArchive.name}</span>
            </div>
            <div className="archive-detail-item">
              <span className="archive-detail-label">档案编号:</span>
              <span className="archive-detail-value">{currentArchive.archiveNumber}</span>
            </div>
            <div className="archive-detail-item">
              <span className="archive-detail-label">档案类型:</span>
              <span className="archive-detail-value">{currentArchive.type}</span>
            </div>
            <div className="archive-detail-item">
              <span className="archive-detail-label">档案状态:</span>
              <span className="archive-detail-value">
                <Tag color={currentArchive.status === '已归档' ? 'green' : 
                           currentArchive.status === '待审批' ? 'orange' : 'red'}>
                  {currentArchive.status}
                </Tag>
              </span>
            </div>
            <div className="archive-detail-item">
              <span className="archive-detail-label">创建时间:</span>
              <span className="archive-detail-value">{new Date(currentArchive.createdAt).toLocaleString()}</span>
            </div>
            <div className="archive-detail-item">
              <span className="archive-detail-label">更新时间:</span>
              <span className="archive-detail-value">{new Date(currentArchive.updatedAt).toLocaleString()}</span>
            </div>
            {currentArchive.description && (
              <div className="archive-detail-item">
                <span className="archive-detail-label">档案描述:</span>
                <span className="archive-detail-value">{currentArchive.description}</span>
              </div>
            )}
            {currentArchive.fileUrl && (
              <div className="archive-detail-item">
                <span className="archive-detail-label">附件:</span>
                <span className="archive-detail-value">
                  <a href={currentArchive.fileUrl} target="_blank" rel="noopener noreferrer">
                    下载附件
                  </a>
                </span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ArchiveList;
