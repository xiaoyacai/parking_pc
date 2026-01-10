<template>
  <div class="screen-root">
    <div class="screen" ref="screenRef">
      <div class="app">
        <MapPanel :selected-dept-id="selectedDeptId" :class="{ 'map-top': isMapTop }" />

        <div class="side-overlay" :style="{ backgroundImage: `url(${backgroundImg})` }"></div>

        <div class="map-controls-overlay" v-if="isMapTop">
          <img
            :src="smallImg"
            alt="Exit fullscreen"
            class="mode-toggle"
            @click="setMapLayer(false)"
          />
        </div>

        <HeaderBar />

        <div class="main-content">
          <div class="title-container">
            <img :src="borderImg" alt="title-left" class="title-left" />
            <img :src="borderImg" alt="title-right" class="title-right" />
          </div>

          <LeftPanel :selected-dept-id="selectedDeptId" />

          <div class="center-area">
            <Filter @search="handleDeptSearch" />
            <BottomPanel
              :selected-dept-id="selectedDeptId"
              :is-map-top="isMapTop"
              @toggle-map-layer="setMapLayer"
            />
          </div>

          <RightPanel :selected-dept-id="selectedDeptId" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import HeaderBar from './components/Header.vue';
import LeftPanel from './components/LeftPanel.vue';
import MapPanel from './components/MapPanel.vue';
import RightPanel from './components/RightPanel.vue';
import BottomPanel from './components/BottomPanel.vue';
import Filter from './components/filter.vue';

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

    const setMapLayer = (top) => {
      isMapTop.value = top;
    };

    const DESIGN_WIDTH = 1920;
    const DESIGN_HEIGHT = 1080;
    const screenRef = ref(null);
    const SCALE_MODE = 'stretch'; // 'stretch' | 'contain' | 'cover'

    const resizeScreen = () => {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const scaleX = viewportWidth / DESIGN_WIDTH;
      const scaleY = viewportHeight / DESIGN_HEIGHT;

      if (screenRef.value) {
        if (SCALE_MODE === 'stretch') {
          screenRef.value.style.transform = `scale(${scaleX}, ${scaleY})`;
          screenRef.value.style.left = '0px';
          screenRef.value.style.top = '0px';
          return;
        }

        const scale = SCALE_MODE === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
        const scaledWidth = DESIGN_WIDTH * scale;
        const scaledHeight = DESIGN_HEIGHT * scale;
        const left = (viewportWidth - scaledWidth) / 2;
        const top = (viewportHeight - scaledHeight) / 2;

        screenRef.value.style.transform = `scale(${scale})`;
        screenRef.value.style.left = `${left}px`;
        screenRef.value.style.top = `${top}px`;
      }
    };

    onMounted(() => {
      resizeScreen();
      window.addEventListener('resize', resizeScreen);
    });

    onBeforeUnmount(() => {
      window.removeEventListener('resize', resizeScreen);
    });

    const handleDeptSearch = (id) => {
      selectedDeptId.value = id;
    };

    return {
      isMapTop,
      setMapLayer,
      screenRef,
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
.screen-root {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background: #000;
  overflow: hidden;
}

.screen {
  position: absolute;
  left: 0;
  top: 0;
  width: 1920px;
  height: 1080px;
  transform-origin: left top;
  will-change: transform;
}

.app {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #0a0e1a 0%, #1a1f2e 100%);
  position: relative;
}

:deep(.map-panel) {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

:deep(.map-panel.map-top) {
  z-index: 9999;
}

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

.map-controls-overlay {
  position: absolute;
  bottom: 0;
  left: 20%;
  z-index: 10000;
  cursor: pointer;
  width: 60%;
  padding: 0 80px 20px;
  display: flex;
  justify-content: flex-end;
}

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
  pointer-events: none;
}

.main-content > * {
  pointer-events: auto;
}

.center-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: 20px;
  justify-content: space-between;
  pointer-events: none;
}

.center-area > * {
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
}

.title-left,
.title-right {
  height: 90%;
  pointer-events: auto;
}
</style>
