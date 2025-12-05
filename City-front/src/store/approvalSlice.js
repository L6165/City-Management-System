import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  approvals: [],
  currentApproval: null,
  loading: false,
  error: null,
  pagination: {
    current: 1,
    pageSize: 10,
    total: 0,
  },
};

const approvalSlice = createSlice({
  name: 'approval',
  initialState,
  reducers: {
    fetchApprovalsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchApprovalsSuccess: (state, action) => {
      state.loading = false;
      state.approvals = action.payload.data;
      state.pagination = action.payload.pagination;
    },
    fetchApprovalsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchApprovalByIdStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchApprovalByIdSuccess: (state, action) => {
      state.loading = false;
      state.currentApproval = action.payload;
    },
    fetchApprovalByIdFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    approveRequestStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    approveRequestSuccess: (state, action) => {
      state.loading = false;
      const index = state.approvals.findIndex(approval => approval.id === action.payload.id);
      if (index !== -1) {
        state.approvals[index] = action.payload;
      }
      if (state.currentApproval && state.currentApproval.id === action.payload.id) {
        state.currentApproval = action.payload;
      }
    },
    approveRequestFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    rejectRequestStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    rejectRequestSuccess: (state, action) => {
      state.loading = false;
      const index = state.approvals.findIndex(approval => approval.id === action.payload.id);
      if (index !== -1) {
        state.approvals[index] = action.payload;
      }
      if (state.currentApproval && state.currentApproval.id === action.payload.id) {
        state.currentApproval = action.payload;
      }
    },
    rejectRequestFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchApprovalsStart,
  fetchApprovalsSuccess,
  fetchApprovalsFailure,
  fetchApprovalByIdStart,
  fetchApprovalByIdSuccess,
  fetchApprovalByIdFailure,
  approveRequestStart,
  approveRequestSuccess,
  approveRequestFailure,
  rejectRequestStart,
  rejectRequestSuccess,
  rejectRequestFailure,
  clearError,
} = approvalSlice.actions;

// 导出fetchApprovals函数，用于在组件中调用
export const fetchApprovals = (params = {}) => async (dispatch) => {
  dispatch(fetchApprovalsStart());
  try {
    // 这里应该调用API获取审批列表
    // const response = await approvalApi.getApprovals(params);
    // dispatch(fetchApprovalsSuccess(response));

    // 模拟API调用
    setTimeout(() => {
      dispatch(fetchApprovalsSuccess({
        data: [
          {
            id: 1,
            projectName: '城市道路改造项目',
            applicant: '张三',
            type: '道路建设',
            status: '待审批',
            createTime: '2023-06-15'
          },
          {
            id: 2,
            projectName: '城市公园建设项目',
            applicant: '李四',
            type: '公园建设',
            status: '已批准',
            createTime: '2023-06-10'
          }
        ],
        pagination: {
          current: 1,
          pageSize: 10,
          total: 2
        }
      }));
    }, 1000);
  } catch (error) {
    dispatch(fetchApprovalsFailure(error.message));
  }
};

// 获取审批详情
export const fetchApprovalById = (id) => async (dispatch) => {
  dispatch(fetchApprovalByIdStart());
  try {
    // 这里应该调用API获取审批详情
    // const response = await approvalApi.getApprovalById(id);
    // dispatch(fetchApprovalByIdSuccess(response));

    // 模拟API调用
    setTimeout(() => {
      dispatch(fetchApprovalByIdSuccess({
        id,
        projectName: '城市道路改造项目',
        applicant: '张三',
        department: '城市建设部',
        submittedAt: '2023-06-15',
        status: 'PENDING',
        description: '对城市主要道路进行改造，提升交通效率和城市形象',
        files: [
          { id: 1, name: '道路改造方案.pdf', size: '2.3MB' },
          { id: 2, name: '预算表.xlsx', size: '1.5MB' }
        ],
        history: [
          { action: '提交', user: '张三', time: '2023-06-15 09:30', comment: '提交审批申请' },
          { action: '初审', user: '王五', time: '2023-06-16 14:20', comment: '初审通过，提交终审' }
        ]
      }));
    }, 1000);
  } catch (error) {
    dispatch(fetchApprovalByIdFailure(error.message));
  }
};

// 审批通过
export const approveRequest = ({ id, comment, approver }) => async (dispatch) => {
  dispatch(approveRequestStart());
  try {
    // 这里应该调用API审批通过
    // const response = await approvalApi.approveRequest({ id, comment, approver });
    // dispatch(approveRequestSuccess(response));

    // 模拟API调用
    setTimeout(() => {
      const updatedApproval = {
        id,
        status: 'APPROVED',
        comment,
        approver,
        approvedAt: new Date().toISOString()
      };
      dispatch(approveRequestSuccess(updatedApproval));
    }, 1000);
  } catch (error) {
    dispatch(approveRequestFailure(error.message));
  }
};

// 审批拒绝
export const rejectRequest = ({ id, comment, approver }) => async (dispatch) => {
  dispatch(rejectRequestStart());
  try {
    // 这里应该调用API审批拒绝
    // const response = await approvalApi.rejectRequest({ id, comment, approver });
    // dispatch(rejectRequestSuccess(response));

    // 模拟API调用
    setTimeout(() => {
      const updatedApproval = {
        id,
        status: 'REJECTED',
        comment,
        approver,
        rejectedAt: new Date().toISOString()
      };
      dispatch(rejectRequestSuccess(updatedApproval));
    }, 1000);
  } catch (error) {
    dispatch(rejectRequestFailure(error.message));
  }
};

export default approvalSlice.reducer;
