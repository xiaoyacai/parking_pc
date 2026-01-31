# 行政区下钻组件使用指南

## 📦 已迁移的组件

### 1. AreaDrill 组件
**路径**: `src/components/AreaDrill/index.vue`

三级行政区下钻组件，支持网格-居委-社区的层级选择。

### 2. commonTool 组件
**路径**: `src/components/commonTool.vue`

可折叠的工具面板组件，提供毛玻璃效果的 UI。

### 3. wayzmap.js
**路径**: `src/assets/wayzmap.js`

地图 API 封装，包含 50+ 个地图操作函数。已配置服务器地址为 `http://10.242.181.248:5236`。

---

## 🚀 快速开始

### 在现有页面中使用 AreaDrill 组件

```vue
<template>
  <div class="page-container">
    <!-- 行政区下钻组件 -->
    <AreaDrill
      style="position: absolute; top: 40px; left: 50px; z-index: 100;"
      @change="handleAreaChange"
      @active="handleActive"
      @deactive="handleDeactive"
    />

    <!-- 你的其他内容 -->
    <div class="content">
      <p>当前选中: {{ selectedAreaPath.join(' > ') }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AreaDrill from '@/components/AreaDrill/index.vue'

const selectedAreaPath = ref([])

// 处理区域选择变化
const handleAreaChange = (val) => {
  selectedAreaPath.value = val
  console.log('用户选择了:', val)

  // val 是一个数组，例如:
  // ['尚博综合网格', '三林苑居委', '衡辰三林苑西区']

  // 在这里添加你的业务逻辑
  // 例如：根据选中的区域加载对应的数据
}

// 面板展开时触发
const handleActive = () => {
  console.log('面板已展开')
}

// 面板收起时触发
const handleDeactive = () => {
  console.log('面板已收起')
  // 可以在这里清除地图上的高亮等
}
</script>

<style scoped>
.page-container {
  position: relative;
  width: 100%;
  height: 100vh;
}
</style>
```

---

## 📝 组件 API

### AreaDrill 组件

#### Events

| 事件名 | 说明 | 参数 |
|--------|------|------|
| change | 选中区域变化时触发 | val: string[] - 选中路径数组 |
| active | 面板展开时触发 | - |
| deactive | 面板收起时触发 | - |

#### 数据结构

组件内置了东明街道的三级行政区数据：
- **一级**: 3个综合网格（尚博、永泰、灵岩）
- **二级**: 40+ 个居委会
- **三级**: 72+ 个社区/楼宇

---

## 🗺️ 地图 API 使用

### 导入地图 API

```javascript
import * as WAYZMap from '@/assets/wayzmap.js'
```

### 常用函数示例

#### 1. 初始化地图

```javascript
function iframeLoaded() {
  WAYZMap.initMap("map", loadFunc, clickFunc);
}

function loadFunc() {
  console.log("地图加载成功");
}

function clickFunc({ layers, clickData }) {
  console.log("地图点击:", layers, clickData);
}
```

#### 2. 显示/隐藏行政区图层

```javascript
// 显示网格图层
WAYZMap.PudongGrid(true, {
  lineColor: 'rgb(100, 30, 245)'
}, ['尚博综合网格'], true)

// 隐藏网格图层
WAYZMap.PudongGrid(false)

// 显示居委图层
WAYZMap.PudongNeighborhood(true, {
  lineColor: 'rgb(100, 30, 245)'
}, ['三林苑居委'], true)

// 显示社区图层
WAYZMap.PudongCommunity(true, {
  lineColor: 'rgb(100, 30, 245)'
}, ['衡辰三林苑西区'], true)
```

#### 3. 坐标转换

```javascript
// 上海坐标转屏幕像素
WAYZMap.shxyToPixel(x, y)
```

---

## 🎨 自定义样式

### 修改主题色

在你的组件中覆盖 CSS 变量：

```vue
<style>
/* 修改级联选择器样式 */
.el-cascader-panel {
  --el-text-color-regular: #d6e8ff;      /* 文字颜色 */
  --el-text-color-secondary: #4892f336;  /* 次要文字颜色 */
  --el-cascader-menu-border: transparent; /* 边框颜色 */
}

/* 修改工具面板背景 */
.customToolsPanel {
  background: rgba(30, 37, 59, 0.4) !important;
  backdrop-filter: blur(6px) !important;
}
</style>
```

---

## 📂 文件结构

```
src/
├── components/
│   ├── AreaDrill/
│   │   ├── index.vue              # 主组件
│   │   └── img/                   # 图标资源
│   │       ├── 行政区_下钻.png
│   │       └── 行政区_下钻_选中.png
│   ├── commonTool.vue             # 工具面板组件
│   └── images/
│       └── 返回.png               # 返回按钮图标
└── assets/
    └── wayzmap.js                 # 地图 API
```

---

## ⚙️ 配置说明

### 1. 地图服务器地址

如需修改地图服务器地址，编辑 `src/assets/wayzmap.js`:

```javascript
const pageUrl = `http://10.242.181.248:5236`; // 修改为你的地图服务器地址
```

### 2. iframe 地址

确保你的页面中 iframe 地址与 wayzmap.js 中的 pageUrl 一致：

```html
<iframe
  id="myiframe"
  src="http://10.242.181.248:5236/basemap-dongming/wayzmap.html"
  frameborder="0"
></iframe>
```

---

## 🔧 故障排查

### 问题 1: 组件样式不正常

**解决方案**: 确保已安装并配置 Element Plus

```bash
npm install element-plus
```

在 `main.js` 中：
```javascript
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

app.use(ElementPlus)
```

### 问题 2: 地图无法加载

**检查项**:
1. iframe src 地址是否正确
2. wayzmap.js 中的 pageUrl 是否与 iframe 地址匹配
3. 地图服务器是否可访问

### 问题 3: 图标不显示

**检查项**:
1. 图标文件是否已复制到 `src/components/AreaDrill/img/`
2. 图标文件是否已复制到 `src/components/images/`

---

## 📞 技术支持

如有问题，请检查：
1. 浏览器控制台是否有错误信息
2. 网络请求是否正常
3. 组件路径是否正确

---

**迁移完成时间**: 2026-01-29
**目标项目**: 智慧停车可视化大屏展示系统
