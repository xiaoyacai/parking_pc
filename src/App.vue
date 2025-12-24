<template>
  <div class="app">
    <!-- 地图背景/前景 -->
    <MapPanel :class="{ 'map-top': isMapTop }" />

    <!-- 左右两侧遮罩层（在地图之上，其余组件之下） -->
    <div class="side-overlay " :style="{ backgroundImage: `url(${backgroundImg})` }"></div>


    <!-- 全屏时的退出按钮 (悬浮) -->
    <div class="map-controls-overlay" v-if="isMapTop">
      <img :src="smallImg" alt="退出全屏" @click="setMapLayer(false)" class="mode-toggle" />
    </div>

    <!-- 头部区域 -->
    <HeaderBar />

    <!-- 主内容区域 -->
    <div class="main-content">
      <div class="title-container">
        <img :src="borderImg" alt="title-left" class="title-left" />
        <img :src="borderImg" alt="title-right" class="title-right" />
      </div>

      <!-- 左侧面板 -->
      <LeftPanel :selected-dept-id="selectedDeptId" />

      <!-- 中间区域容器 -->
      <div class="center-area">
        <Filter @search="handleDeptSearch" />
        <!-- 中间底部：图表区域 
          -->

        <BottomPanel :selected-dept-id="selectedDeptId" :is-map-top="isMapTop" @toggle-map-layer="setMapLayer" />

      </div>

      <!-- 右侧面板 -->
      <RightPanel :selected-dept-id="selectedDeptId" />
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import HeaderBar from './components/Header.vue';
import LeftPanel from './components/LeftPanel.vue';
import MapPanel from './components/MapPanel.vue';
import RightPanel from './components/RightPanel.vue';
import BottomPanel from './components/BottomPanel.vue';
import Filter from './components/filter.vue';

// 图片通过 import 引入，避免构建路径问题
import smallImg from './assets/images/small.png';
import borderImg from './assets/images/border.png';
import backgroundImg from './assets/images/background.png';

export default {
  name: 'App',
  components: {
    HeaderBar,
    LeftPanel,
    MapPanel,
    RightPanel,
    BottomPanel,
    Filter,
  },
  setup() {
    const isMapTop = ref(false);
    const selectedDeptId = ref(null);

    const setMapLayer = top => {
      isMapTop.value = top;
    };

    const handleDeptSearch = id => {
      selectedDeptId.value = id;
    };

    return {
      isMapTop,
      setMapLayer,
      smallImg,
      borderImg,
      backgroundImg,
      selectedDeptId,
      handleDeptSearch,
    };
  },
};
</script>

<style scoped>
.app {
  height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #0a0e1a 0%, #1a1f2e 100%);
  position: relative;
}

/* 默认地图在底层 */
:deep(.map-panel) {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

/* 地图置顶时的样式 */
:deep(.map-panel.map-top) {
  z-index: 9999;
}

/* 左右遮罩层，覆盖在地图之上，其余组件之下 */
.side-overlay {
  width: 100%;
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  pointer-events: none;
  z-index: 1;
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
}


/* 全屏退出按钮悬浮样式 */
.map-controls-overlay {
  position: absolute;
  /* 尽量与 BottomPanel 中的按钮位置接近 */
  bottom: 0;
  left: 20%;
  z-index: 10000;
  cursor: pointer;
  width: 60%;
  padding: 0 80px 20px;
  display: flex;
  justify-content: flex-end;

}

/* 笔记本等较小屏幕自适应调整退出按钮位置 */
/* @media (max-width: 1536px),
(max-height: 900px) {
  .map-controls-overlay {
    bottom: 25%;
    right: 21%;
  }

  .map-controls-overlay img {
    width: 24px;
    height: auto;
  }
} */

/* 确保主内容在默认情况下在地图之上 */
.main-content,
header {
  position: relative;
  z-index: 2;
}

.bottom-img {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
}

.mode-toggle {
  width: 32px;

}

.main-content {
  flex: 1;
  display: flex;
  justify-content: space-between;
  min-height: 0;
  position: relative;
  padding: 0 20px 20px 20px;
  overflow: hidden;
  gap: 20px;
  /* 让中间空白区域可以把事件透传到底层地图 */
  pointer-events: none;
}

.main-content>* {
  /* 左侧面板、中心列、右侧面板自身仍然可以响应事件 */
  pointer-events: auto;
}

.center-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: 20px;
  justify-content: space-between;
  /* 中心列整体默认不拦截事件，空白区域透传给地图 */
  pointer-events: none;
}

.center-area>* {
  /* 仅中间区域内部的实际面板组件继续接收事件（如 Filter、BottomPanel） */
  pointer-events: auto;
}

.center-top {
  flex: 1;
  min-height: 0;
}

.title-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0.5%;
  z-index: 1;
  pointer-events: none;
  /* 允许点击穿透 */
}

.title-left,
.title-right {
  height: 90%;
  pointer-events: auto;
  /* 图片区域恢复点击事件 */
}
</style>
