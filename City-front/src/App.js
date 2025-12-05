import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ArchiveList from './pages/ArchiveList';
import ApprovalList from './pages/ApprovalList';
import ApprovalDetail from './pages/ApprovalDetail';
import Profile from './pages/Profile';
import './App.css';

function App() {
  const { isAuthenticated } = useSelector(state => state.auth);

  return React.createElement(
    'div',
    { className: 'App' },
    React.createElement(
      Routes,
      null,
      React.createElement(Route, { path: '/login', element: React.createElement(Login) }),
      React.createElement(
        Route,
        { 
          path: '/', 
          element: isAuthenticated ? React.createElement(Layout) : React.createElement(Navigate, { to: '/login' }) 
        },
        React.createElement(Route, { index: true, element: React.createElement(Navigate, { to: '/dashboard' }) }),
        React.createElement(Route, { path: 'dashboard', element: React.createElement(Dashboard) }),
        React.createElement(Route, { path: 'archives', element: React.createElement(ArchiveList) }),
        React.createElement(Route, { path: 'approvals', element: React.createElement(ApprovalList) }),
        React.createElement(Route, { path: 'approval/:id', element: React.createElement(ApprovalDetail) }),
        React.createElement(Route, { path: 'profile', element: React.createElement(Profile) })
      )
    )
  );
}

export default App;
