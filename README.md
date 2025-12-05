# 城市规划管理系统

这是一个基于React + Spring Boot的城市规划管理系统，用于管理城市规划档案和审批流程。

## 项目结构

```
City/
├── City-front/             # 前端项目（React）
│   ├── public/            # 静态资源
│   ├── src/               # 源代码
│   │   ├── components/     # UI组件
│   │   ├── pages/         # 页面
│   │   ├── services/      # API服务
│   │   ├── store/         # Redux状态管理
│   │   ├── App.js         # 应用入口组件
│   │   ├── App.css        # 全局样式
│   │   └── index.js       # 入口文件
│   ├── package.json       # 项目依赖配置
│   └── vite.config.js     # Vite配置
└── City-back/             # 后端项目（Spring Boot）
    ├── src/
    │   └── main/
    │       ├── java/       # Java源代码
    │       │   └── org.cityback/
    │       │       ├── CityBackApplication.java  # 应用入口
    │       │       ├── config/   # 配置类
    │       │       ├── controller/ # 控制器
    │       │       ├── service/   # 服务层
    │       │       ├── repository/ # 数据访问层
    │       │       ├── model/     # 数据模型
    │       │       ├── dto/       # 数据传输对象
    │       │       ├── utils/     # 工具类
    │       │       └── exception/ # 异常处理
    │       └── resources/  # 资源文件
    │           ├── application.properties # 配置文件
    │           └── sql/       # SQL脚本
    └── pom.xml             # Maven项目对象模型
```

## 功能特性

### 前端功能
- 用户登录/注销
- 仪表板（数据统计和概览）
- 档案管理（增删改查）
- 审批管理（查看、审批、拒绝）
- 文件上传下载
- 响应式设计

### 后端功能
- JWT认证
- RESTful API
- 文件上传下载
- 数据库CRUD操作
- 全局异常处理

## 技术栈

### 前端
- React 18
- Redux Toolkit
- React Router
- Ant Design
- Axios
- Vite

### 后端
- Spring Boot
- Spring Security
- Spring Data JPA
- MySQL
- JWT
- Lombok

## 安装和运行

### 前端

1. 进入前端目录
```bash
cd City-front
```

2. 安装依赖
```bash
npm install
```

3. 启动开发服务器
```bash
npm run dev
```

### 后端

1. 进入后端目录
```bash
cd City-back
```

2. 创建数据库并执行SQL脚本
```sql
CREATE DATABASE cityplanning;
-- 执行 src/main/resources/sql/schema.sql
```

3. 修改数据库配置（application.properties）
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/cityplanning
spring.datasource.username=你的数据库用户名
spring.datasource.password=你的数据库密码
```

4. 启动后端服务
```bash
mvn spring-boot:run
```

## 默认账号

- 管理员账号：admin / admin
- 普通用户：user1 / admin

## API文档

### 认证相关
- POST /api/users/login - 用户登录
- POST /api/users/register - 用户注册
- GET /api/users/info - 获取用户信息
- POST /api/users/logout - 用户退出

### 档案管理
- GET /api/archives - 获取档案列表
- GET /api/archives/{id} - 获取档案详情
- POST /api/archives - 创建档案
- PUT /api/archives/{id} - 更新档案
- DELETE /api/archives/{id} - 删除档案
- POST /api/archives/{id}/upload - 上传档案文件
- GET /api/archives/{id}/files/{fileName}/download - 下载档案文件

### 审批管理
- GET /api/approvals - 获取审批列表
- GET /api/approvals/{id} - 获取审批详情
- POST /api/approvals - 创建审批
- PUT /api/approvals/{id} - 更新审批
- DELETE /api/approvals/{id} - 删除审批
- POST /api/approvals/{id}/approve - 审批通过
- POST /api/approvals/{id}/reject - 审批拒绝
- POST /api/approvals/{id}/upload - 上传审批文件
- GET /api/approvals/{id}/files - 获取审批文件列表
- GET /api/approvals/{id}/files/{fileName}/download - 下载审批文件

## 开发说明

1. 前端使用Vite作为构建工具，支持热更新
2. 后端使用Spring Boot，支持自动重启
3. 前后端通过RESTful API进行通信
4. 使用JWT进行身份认证
5. 文件上传到服务器本地目录

## 许可证

MIT
