# 东明路街道智慧停车大屏项目 - AI 编码指南

## 项目概述

这是一个基于 Vue 3 + Vite 的智慧停车可视化大屏系统，通过 iframe 嵌入地图展示实时停车数据、设备状态和监控视频。

## 核心架构

### 布局结构

- **单页面架构**: [App.vue](../src/App.vue) 是主容器，无路由切换
- **五大面板**: Header、LeftPanel、MapPanel、RightPanel、BottomPanel
- **地图集成**: MapPanel 使用 iframe 嵌入远程地图服务 (`http://10.220.111.128:18003/basemap-dongming/wayzmap.html`)
- **通信机制**: Vue 主应用与 iframe 地图通过 `postMessage` 通信，地图 API 实例挂载于 `window.WAYZMapInstance`

### 数据流架构

1. **SSO 认证**: [index.html](../index.html) 在 Vue 启动前处理 SSO code，获取 `auth_token` 存入 localStorage
2. **API 请求**: [request.js](../src/utils/request.js) 自动附加 `Authorization: Bearer {token}` 和 `token` header
3. **SSE 实时流**: [useSSE.js](../src/utils/useSSE.js) 使用 EventSourcePolyfill 连接 `/parking/parking-data/stream`，10秒心跳
4. **跨域代理**: 开发环境通过 [vite.config.js](../vite.config.js) 代理 `/api`、`/basemap-dongming`、`/weather-api`
5. **生产环境**: base 路径为 `/map/`，API 前缀为 `/prod-api`

## 关键开发模式

### 环境配置

```bash
# 开发启动
npm run dev  # 访问 localhost:3000

# 生产构建
npm run build  # 输出到 dist/，base 为 /map/
```

### API 调用模式

```javascript
// 标准带认证的请求（自动注入 token）
import { getOverview } from "@/api/bigscreen";
const data = await getOverview({ deptId: 123 });

// 跳过认证（如登录接口）
import request from "@/utils/request";
request.post("/login", data, {
  __skipAuth: true,
  headers: { "x-skip-auth": true },
});
```

### SSE 实时数据

```javascript
import SSEClient from "@/utils/useSSE";

const sseClient = new SSEClient({
  token: localStorage.getItem("auth_token"),
  clientId: "unique-client-id",
  onMessage: (data) => console.log("收到数据", data),
});
sseClient.connect();
```

### 地图交互模式

```javascript
// 等待地图加载完成
const WAYZMap = window.WAYZMapInstance;
if (!WAYZMap) return console.error("地图未初始化");

// 显示地图原生弹窗
WAYZMap.showPopup([lng, lat], htmlContent, { offset: [0, -20] });

// 监听地图消息（在 onMounted 中注册）
window.addEventListener("message", (event) => {
  if (event.data.type === "parkingEnterClick") {
    // 处理进入停车场事件
  }
});
```

### Vue 3 组合式 API 规范

- **生命周期**: 使用 `onMounted` 初始化，`onUnmounted` 清理定时器/事件监听
- **响应式数据**: 简单数据用 `ref`，复杂计算用 `computed`
- **数据监听**: 使用 `watch` 响应 props 变化，例如 `watch(() => props.selectedDeptId, loadData, { immediate: true })`
- **组件通信**: 父→子通过 props，子→父通过 `emit`（如 `emit('space-count-update', count)`）

## 项目特定约定

### 组件命名与结构

- 所有组件使用 PascalCase（如 `MapPanel.vue`），文件路径 `src/components/`
- 图表组件后缀 Chart（如 `TrafficFlowChart.vue`）
- 弹窗组件后缀 Dialog（如 `AlertOrderDialog.vue`）

### 样式约定

- 主题色: `#1e83ba`（蓝色）、`#3cdace`（青色）
- 使用 CSS 变量（参见 [style.css](../src/style.css)）
- 科技感设计：渐变背景、描边、发光效果
- 所有面板采用深色背景 `rgba(36, 92, 139, 0.9)`

### 文件路径别名

```javascript
'@' -> './src'  // 配置于 vite.config.js
// 示例: import Header from '@/components/Header.vue'
```

### 认证失败处理

- 401/403 响应自动跳转 `/map/404.html`（参见 [request.js](../src/utils/request.js) 拦截器）
- Token 失效时清除所有本地存储：`auth_token`、`Admin-Token`、`SSO_BACK_TOKEN`

## 常见问题调试

### 地图不显示

1. 检查 iframe src 能否访问（网络环境）
2. 确认 `window.WAYZMapInstance` 是否成功初始化
3. 查看 postMessage 通信日志

### API 请求 401

1. 检查 localStorage 中 `auth_token` 是否存在
2. 确认 SSO code 是否成功换取 token（查看 [index.html](../index.html) 的 console.log）
3. 验证 token 未过期

### SSE 连接失败

1. 确认 `clientId` 唯一性
2. 检查 token 有效性
3. 确认后端 `/parking/parking-data/stream` 端点可达

## 依赖说明

- **echarts 5.4.3**: 用于右侧图表（按需引入）
- **element-plus 2.13.1**: UI 组件库（对话框、弹窗）
- **event-source-polyfill**: 跨浏览器 SSE 支持
- **axios 1.13.2**: HTTP 客户端（封装于 request.js）

## 部署说明

生产环境需配置 Nginx：

- 静态资源：`/map/` -> `dist/`
- API 代理：`/prod-api` -> 后端服务
- 地图服务：`/basemap-dongming` -> 地图服务器

参考 [nginx-proxy-config.conf](../nginx-proxy-config.conf) 配置示例。
