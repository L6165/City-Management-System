import api from './api';

// 获取档案列表
export const fetchArchives = async (params) => {
  return api.get('/archives', { params });
};

// 根据ID获取档案详情
export const fetchArchiveById = async (id) => {
  return api.get(`/archives/${id}`);
};

// 创建档案
export const createArchive = async (archiveData) => {
  return api.post('/archives', archiveData);
};

// 更新档案
export const updateArchive = async (id, archiveData) => {
  return api.put(`/archives/${id}`, archiveData);
};

// 删除档案
export const deleteArchive = async (id) => {
  return api.delete(`/archives/${id}`);
};

// 上传档案文件
export const uploadArchiveFile = async (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post(`/archives/${id}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// 下载档案文件
export const downloadArchiveFile = async (id, fileId) => {
  return api.get(`/archives/${id}/files/${fileId}/download`, {
    responseType: 'blob',
  });
};
