import api from './api';

// 获取审批列表
export const fetchApprovals = async (params) => {
  return api.get('/approvals', { params });
};

// 根据ID获取审批详情
export const fetchApprovalById = async (id) => {
  return api.get(`/approvals/${id}`);
};

// 创建审批请求
export const createApproval = async (approvalData) => {
  return api.post('/approvals', approvalData);
};

// 更新审批请求
export const updateApproval = async (id, approvalData) => {
  return api.put(`/approvals/${id}`, approvalData);
};

// 删除审批请求
export const deleteApproval = async (id) => {
  return api.delete(`/approvals/${id}`);
};

// 审批通过
export const approveRequest = async (id, data) => {
  return api.post(`/approvals/${id}/approve`, data);
};

// 审批拒绝
export const rejectRequest = async (id, data) => {
  return api.post(`/approvals/${id}/reject`, data);
};

// 上传审批文件
export const uploadApprovalFile = async (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post(`/approvals/${id}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// 下载审批文件
export const downloadApprovalFile = async (id, fileId) => {
  return api.get(`/approvals/${id}/files/${fileId}/download`, {
    responseType: 'blob',
  });
};
