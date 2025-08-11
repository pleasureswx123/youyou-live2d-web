# 悠悠AI聊天助手 - React版本

这是一个基于React的AI聊天助手应用，从原始HTML页面重构而来，具有完整的工程化、组件化和模块化架构。

## 功能特性

### 🔐 用户管理
- 用户登录/注销
- 用户会话管理
- 用户切换功能
- 离线模式支持

### 💬 聊天功能
- 实时消息收发
- 文件上传支持
- 流式响应显示
- 打字指示器

### 🎤 语音功能
- ASR语音识别（讯飞/豆包）
- TTS语音合成
- 音色选择
- 语速调节

### 🎛️ 系统控制
- LLM预热控制
- 深度思考模式
- 联网搜索开关
- 主动对话设置

### 📊 性能监测
- LLM首字响应时间
- TTS首包回复时间
- 端到端延迟统计

### 🧠 智能功能
- 对话阶段管理
- 用户档案收集
- 记忆活动跟踪

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5.4.19
- **样式框架**: Tailwind CSS 3.4.0
- **状态管理**: React Context + useReducer
- **实时通信**: WebSocket
- **包管理器**: pnpm

## 项目结构

```
src/
├── components/          # React组件
│   ├── layout/         # 布局组件
│   ├── modals/         # 模态框组件
│   ├── chat/           # 聊天相关组件
│   └── controls/       # 控制面板组件
├── contexts/           # React Context
├── hooks/              # 自定义Hooks
├── utils/              # 工具函数
├── types/              # TypeScript类型定义
└── styles/             # 样式文件
```

## 开发指南

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm run dev
```

### 构建生产版本

```bash
pnpm run build
```

### 预览生产版本

```bash
pnpm run preview
```

## 后端要求

应用需要连接到本地后端服务：

- **HTTP API**: `http://localhost:8000`
- **WebSocket**: `ws://localhost:8000/ws`

确保后端服务已启动并提供以下API端点：

- `/api/user/{userId}/session` - 用户会话
- `/memory/users/active` - 活跃用户列表
- `/tts/synthesize` - TTS合成
- `/upload/image` - 图片上传
- `/upload/file` - 文件上传
- `/status` - 系统状态
- `/control/warm_up` - LLM预热
- `/control/deep_reasoning` - 深度思考控制

## 主要组件说明

### Context层
- **UserContext**: 用户状态管理
- **ChatContext**: 聊天状态管理
- **SystemContext**: 系统状态管理

### 核心Hooks
- **useWebSocket**: WebSocket连接管理
- **useUser**: 用户操作封装
- **useChat**: 聊天操作封装
- **useSystem**: 系统操作封装

### 布局组件
- **Sidebar**: 左侧控制面板
- **ChatArea**: 主聊天区域
- **ActivityPanel**: 右侧活动面板

## 样式设计

采用黑灰色系主题，使用Tailwind CSS实现：

- 主色调：灰色系（gray-50 到 gray-900）
- 深色主题：dark系列颜色
- 响应式设计：支持移动端适配
- 动画效果：淡入、脉冲、打字等动画

## 注意事项

1. 确保后端服务正常运行
2. WebSocket连接需要用户登录后才会建立
3. 文件上传功能需要后端支持
4. 语音功能需要浏览器权限支持

## 开发规范

- 使用TypeScript进行类型检查
- 遵循React Hooks最佳实践
- 组件职责单一，高内聚低耦合
- 使用Context避免prop drilling
- 错误处理和加载状态管理

## 许可证

MIT License
