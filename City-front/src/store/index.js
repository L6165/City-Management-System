import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import archiveReducer from './archiveSlice';
import approvalReducer from './approvalSlice';

export default configureStore({
  reducer: {
    auth: authReducer,
    archive: archiveReducer,
    approval: approvalReducer,
  },
});
