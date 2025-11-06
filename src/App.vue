<template>
  <div class="app">
    <!-- 头部区域 -->
    <Header />

    <!-- 主内容区域 -->
    <div class="main-content">
      <div class="title-container">
        <img src="./assets/images/border.png" alt="title-left" class="title-left" />
        <img src="./assets/images/border.png" alt="title-left" class="title-right" />
      </div>

      <!-- 左侧面板 -->
      <LeftPanel />

      <!-- 中间区域容器 -->
      <div class="center-area">
        <Filter />
        <!-- 中间上半部分（可以放置地图等） -->
        <div class="center-top">
          <!-- 中央地图区域 -->
          <!-- <MapPanel /> -->
        </div>
        <!-- 中间底部：图表区域 -->
        <BottomPanel />
      </div>

      <!-- 右侧面板 -->
      <RightPanel />
    </div>
  </div>
</template>

<script>
import Header from "./components/Header.vue";
import LeftPanel from "./components/LeftPanel.vue";
import MapPanel from "./components/MapPanel.vue";
import RightPanel from "./components/RightPanel.vue";
import BottomPanel from "./components/BottomPanel.vue";
import Filter from "./components/filter.vue";
export default {
  name: "App",
  components: {
    Header,
    LeftPanel,
    MapPanel,
    RightPanel,
    BottomPanel,
    Filter,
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
.bottom-img {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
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
}

.center-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: 20px;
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
  pointer-events: none; /* 允许点击穿透 */
}
.title-left {
  height: 90%;
  pointer-events: auto; /* 图片区域恢复点击事件 */
}
.title-right {
  height: 90%;
  pointer-events: auto; /* 图片区域恢复点击事件 */
}
</style>
