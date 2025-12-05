import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, Form, Input, message, Divider, Tag, Timeline, Upload } from 'antd';
import { ArrowLeftOutlined, CheckOutlined, CloseOutlined, DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchApprovalById, approveRequest, rejectRequest } from '../store/approvalSlice';
import { getUserInfo } from '../services/auth';
import './ApprovalDetail.css';

const { TextArea } = Input;

const ApprovalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentApproval, loading } = useSelector(state => state.approval);
  const [form] = Form.useForm();
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 获取用户信息
        const userResponse = await getUserInfo();
        setUserInfo(userResponse);

        // 获取审批详情
        dispatch(fetchApprovalById(id));
      } catch (error) {
        console.error('获取审批详情失败:', error);
        message.error('获取审批详情失败');
      }
    };

    fetchData();
  }, [dispatch, id]);

  const handleApprove = async () => {
    try {
      const values = await form.validateFields();
      setIsApproving(true);

      await dispatch(approveRequest({
        id,
        comment: values.comment,
        approver: userInfo.username
      }));

      message.success('审批通过');
      form.resetFields();
    } catch (error) {
      message.error('审批失败: ' + (error.message || '未知错误'));
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    try {
      const values = await form.validateFields();
      setIsRejecting(true);

      await dispatch(rejectRequest({
        id,
        comment: values.comment,
        approver: userInfo.username
      }));

      message.success('已拒绝');
      form.resetFields();
    } catch (error) {
      message.error('操作失败: ' + (error.message || '未知错误'));
    } finally {
      setIsRejecting(false);
    }
  };

  const handleDownload = (fileUrl) => {
    // 创建一个隐藏的a标签来下载文件
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = ''; // 让浏览器自动识别文件名
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  const uploadProps = {
    name: 'file',
    action: '/api/approvals/upload',
    headers: {
      authorization: 'Bearer ' + localStorage.getItem('token'),
    },
    onChange(info) {
      if (info.file.status !== 'uploading') {
        console.log(info.file, info.fileList);
      }
      if (info.file.status === 'done') {
        message.success(`${info.file.name} 文件上传成功`);
      } else if (info.file.status === 'error') {
        message.error(`${info.file.name} 文件上传失败`);
      }
    },
  };

  if (loading || !currentApproval) {
    return React.createElement(
      'div',
      { className: 'approval-detail-loading' },
      '加载中...'
    );
  }

  return (
    <div className="approval-detail">
      <Card className="approval-detail-card">
        <div className="approval-detail-header">
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate(-1)}
          >
            返回
          </Button>
          <h2>审批详情</h2>
        </div>

        <div className="approval-detail-content">
          <Descriptions title="基本信息" bordered>
            <Descriptions.Item label="项目名称">{currentApproval.projectName}</Descriptions.Item>
            <Descriptions.Item label="申请人">{currentApproval.applicant}</Descriptions.Item>
            <Descriptions.Item label="申请部门">{currentApproval.department}</Descriptions.Item>
            <Descriptions.Item label="申请时间">{new Date(currentApproval.submittedAt).toLocaleString()}</Descriptions.Item>
            <Descriptions.Item label="审批状态">
              <Tag color={getStatusColor(currentApproval.status)}>
                {getStatusText(currentApproval.status)}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="审批人">{currentApproval.approver || '未分配'}</Descriptions.Item>
          </Descriptions>

          <Divider />

          <div className="approval-detail-description">
            <h3>项目描述</h3>
            <p>{currentApproval.description}</p>
          </div>

          <Divider />

          <div className="approval-detail-files">
            <h3>相关文件</h3>
            {currentApproval.files && currentApproval.files.length > 0 ? (
              <div className="file-list">
                {currentApproval.files.map((file, index) => (
                  <div key={index} className="file-item">
                    <span>{file.name}</span>
                    <Button 
                      type="link" 
                      icon={<DownloadOutlined />} 
                      onClick={() => handleDownload(file.url)}
                    >
                      下载
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p>暂无文件</p>
            )}
          </div>

          <Divider />

          <div className="approval-detail-timeline">
            <h3>审批记录</h3>
            <Timeline>
              <Timeline.Item color="blue">
                <p><strong>提交申请</strong></p>
                <p>{currentApproval.applicant} - {new Date(currentApproval.submittedAt).toLocaleString()}</p>
              </Timeline.Item>
              {currentApproval.history && currentApproval.history.map((item, index) => (
                <Timeline.Item 
                  key={index} 
                  color={item.action === 'APPROVED' ? 'green' : item.action === 'REJECTED' ? 'red' : 'blue'}
                >
                  <p><strong>{item.action === 'APPROVED' ? '通过' : item.action === 'REJECTED' ? '拒绝' : '审核中'}</strong></p>
                  <p>{item.approver} - {new Date(item.timestamp).toLocaleString()}</p>
                  {item.comment && <p>备注: {item.comment}</p>}
                </Timeline.Item>
              ))}
            </Timeline>
          </div>

          {currentApproval.status === 'PENDING' && (
            <>
              <Divider />

              <div className="approval-detail-actions">
                <h3>审批操作</h3>
                <Form form={form} layout="vertical">
                  <Form.Item
                    name="comment"
                    label="审批意见"
                    rules={[{ required: true, message: '请输入审批意见' }]}
                  >
                    <TextArea rows={4} placeholder="请输入审批意见" />
                  </Form.Item>
                  <Form.Item>
                    <div className="action-buttons">
                      <Button 
                        type="primary" 
                        icon={<CheckOutlined />} 
                        onClick={handleApprove}
                        loading={isApproving}
                      >
                        通过
                      </Button>
                      <Button 
                        danger 
                        icon={<CloseOutlined />} 
                        onClick={handleReject}
                        loading={isRejecting}
                      >
                        拒绝
                      </Button>
                    </div>
                  </Form.Item>
                </Form>
              </div>

              <Divider />

              <div className="approval-detail-upload">
                <h3>上传补充文件</h3>
                <Upload {...uploadProps}>
                  <Button icon={<UploadOutlined />}>上传文件</Button>
                </Upload>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ApprovalDetail;
