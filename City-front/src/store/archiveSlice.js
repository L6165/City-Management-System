import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  archives: [],
  currentArchive: null,
  loading: false,
  error: null,
  pagination: {
    current: 1,
    pageSize: 10,
    total: 0,
  },
};

const archiveSlice = createSlice({
  name: 'archive',
  initialState,
  reducers: {
    fetchArchivesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchArchivesSuccess: (state, action) => {
      state.loading = false;
      state.archives = action.payload.data;
      state.pagination = action.payload.pagination;
    },
    fetchArchivesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchArchiveByIdStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchArchiveByIdSuccess: (state, action) => {
      state.loading = false;
      state.currentArchive = action.payload;
    },
    fetchArchiveByIdFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    createArchiveStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    createArchiveSuccess: (state, action) => {
      state.loading = false;
      state.archives.unshift(action.payload);
    },
    createArchiveFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateArchiveStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    updateArchiveSuccess: (state, action) => {
      state.loading = false;
      const index = state.archives.findIndex(archive => archive.id === action.payload.id);
      if (index !== -1) {
        state.archives[index] = action.payload;
      }
      if (state.currentArchive && state.currentArchive.id === action.payload.id) {
        state.currentArchive = action.payload;
      }
    },
    updateArchiveFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    deleteArchiveStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    deleteArchiveSuccess: (state, action) => {
      state.loading = false;
      state.archives = state.archives.filter(archive => archive.id !== action.payload);
    },
    deleteArchiveFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchArchivesStart,
  fetchArchivesSuccess,
  fetchArchivesFailure,
  fetchArchiveByIdStart,
  fetchArchiveByIdSuccess,
  fetchArchiveByIdFailure,
  createArchiveStart,
  createArchiveSuccess,
  createArchiveFailure,
  updateArchiveStart,
  updateArchiveSuccess,
  updateArchiveFailure,
  deleteArchiveStart,
  deleteArchiveSuccess,
  deleteArchiveFailure,
  clearError,
} = archiveSlice.actions;

// 导出fetchArchives函数，用于在组件中调用
export const fetchArchives = (params = {}) => async (dispatch, getState) => {
  dispatch(fetchArchivesStart());
  try {
    // 这里应该调用API获取档案列表
    // const response = await archiveApi.getArchives(params);
    // dispatch(fetchArchivesSuccess(response));

    // 模拟API调用，使用当前store中的数据
    setTimeout(() => {
      // 获取当前store中的档案数据
      const currentState = getState();
      const archives = currentState.archive.archives;
      
      // 如果store中没有数据，使用默认数据
      const data = archives.length > 0 ? archives : [
        {
          id: 1,
          name: '城市规划档案001',
          archiveNumber: 'GH-2023-001',
          type: '城市规划',
          createTime: '2023-06-15',
          status: '已归档'
        },
        {
          id: 2,
          name: '建筑设计档案002',
          archiveNumber: 'JZ-2023-002',
          type: '建筑设计',
          createTime: '2023-06-10',
          status: '已归档'
        }
      ];
      
      dispatch(fetchArchivesSuccess({
        data: data,
        pagination: {
          current: params.page || 1,
          pageSize: params.pageSize || 10,
          total: data.length
        }
      }));
    }, 500);
  } catch (error) {
    dispatch(fetchArchivesFailure(error.message));
  }
};

// 创建档案
export const createArchive = (archiveData) => async (dispatch) => {
  dispatch(createArchiveStart());
  try {
    // 这里应该调用API创建档案
    // const response = await archiveApi.createArchive(archiveData);
    // dispatch(createArchiveSuccess(response));
    // return response;

    // 模拟API调用，返回Promise
    return new Promise((resolve) => {
      setTimeout(() => {
        const newArchive = {
          id: Date.now(),
          ...archiveData,
          createTime: new Date().toISOString().split('T')[0],
          status: '已归档'
        };
        dispatch(createArchiveSuccess(newArchive));
        resolve(newArchive);
      }, 1000);
    });
  } catch (error) {
    dispatch(createArchiveFailure(error.message));
    throw error;
  }
};

// 更新档案
export const updateArchive = (id, archiveData) => async (dispatch) => {
  dispatch(updateArchiveStart());
  try {
    // 这里应该调用API更新档案
    // const response = await archiveApi.updateArchive(id, archiveData);
    // dispatch(updateArchiveSuccess(response));
    // return response;

    // 模拟API调用，返回Promise
    return new Promise((resolve) => {
      setTimeout(() => {
        const updatedArchive = {
          id,
          ...archiveData,
          updateTime: new Date().toISOString().split('T')[0]
        };
        dispatch(updateArchiveSuccess(updatedArchive));
        resolve(updatedArchive);
      }, 1000);
    });
  } catch (error) {
    dispatch(updateArchiveFailure(error.message));
    throw error;
  }
};

// 删除档案
export const deleteArchive = (id) => async (dispatch) => {
  dispatch(deleteArchiveStart());
  try {
    // 这里应该调用API删除档案
    // await archiveApi.deleteArchive(id);
    // dispatch(deleteArchiveSuccess(id));
    // return id;

    // 模拟API调用，返回Promise
    return new Promise((resolve) => {
      setTimeout(() => {
        dispatch(deleteArchiveSuccess(id));
        resolve(id);
      }, 1000);
    });
  } catch (error) {
    dispatch(deleteArchiveFailure(error.message));
    throw error;
  }
};

export default archiveSlice.reducer;
