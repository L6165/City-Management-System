import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import App from './App';
import store from './store';
import './App.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  React.createElement(
    React.StrictMode,
    null,
    React.createElement(
      Provider,
      { store: store },
      React.createElement(
        BrowserRouter,
        null,
        React.createElement(
          ConfigProvider,
          { locale: zhCN },
          React.createElement(App)
        )
      )
    )
  )
);
