<template>
  <div class="screen-root">
    <div class="screen" ref="screenRef">
      <div class="app">
        <MapPanel
          ref="mapRef"
          :selected-dept-id="selectedDeptId"
          :selected-filters="selectedFilters"
          :class="{ 'map-top': isMapTop }"
          @space-count-update="handleSpaceCountUpdate"
          @enter-community="handleEnterCommunity"
          @map-loaded="handleMapLoaded"
        />

        <div
          class="side-overlay"
          :style="{ backgroundImage: `url(${backgroundImg})` }"
        ></div>

        <div class="map-controls-overlay" v-if="isMapTop">
          <img
            :src="smallImg"
            alt="Exit fullscreen"
            class="mode-toggle"
            @click="setMapLayer(false)"
          />
        </div>

        <!-- 行政区下钻组件 - 固定在左上角 -->
        <!-- <div class="area-drill-container" v-if="!parkingDetail && isMapLoaded">
          <AreaDrill />
        </div> -->

        <HeaderBar
          :parking-detail="parkingDetail"
          @exit-parking-detail="handleExitParkingDetail"
        />

        <div class="main-content">
          <div class="title-container">
            <img :src="borderImg" alt="title-left" class="title-left" />
            <img :src="borderImg" alt="title-right" class="title-right" />
          </div>

          <LeftPanel
            :selected-dept-id="selectedDeptId"
            :residential-space-count="residentialSpaceCount"
            :parking-detail="parkingDetail"
            @exit-parking-detail="handleExitParkingDetail"
          />

          <div class="center-area">
            <!-- 默认显示筛选框，不显示行政区下钻 -->
            <Filter v-if="!parkingDetail" @search="handleDeptSearch" />
            <Filter
              v-else
              :parkingDetail="parkingDetail"
              @search="handleDeptSearch"
            />
            <BottomPanel
              :selected-dept-id="selectedDeptId"
              :is-map-top="isMapTop"
              @toggle-map-layer="setMapLayer"
            />
          </div>

          <RightPanel
            :selected-dept-id="selectedDeptId"
            :parking-detail="parkingDetail"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { onBeforeUnmount, onMounted, ref } from "vue";
import HeaderBar from "./components/Header.vue";
import LeftPanel from "./components/LeftPanel.vue";
import MapPanel from "./components/MapPanel.vue";
import RightPanel from "./components/RightPanel.vue";
import BottomPanel from "./components/BottomPanel.vue";
import Filter from "./components/filter.vue";
import AreaDrill from "./components/AreaDrill/index.vue";

import smallImg from "./assets/images/small.png";
import borderImg from "./assets/images/border.png";
import backgroundImg from "./assets/images/background.png";

export default {
  name: "App",
  components: {
    HeaderBar,
    LeftPanel,
    MapPanel,
    RightPanel,
    BottomPanel,
    Filter,
    AreaDrill,
  },
  setup() {
    const isMapTop = ref(false);
    const selectedDeptId = ref(null);
    const selectedFilters = ref(null);
    const residentialSpaceCount = ref(0);
    const parkingDetail = ref(null);
    const mapRef = ref(null);
    const isMapLoaded = ref(false);

    const setMapLayer = (top) => {
      isMapTop.value = top;
    };

    const handleSpaceCountUpdate = (count) => {
      residentialSpaceCount.value = count;
    };

    const handleMapLoaded = () => {
      isMapLoaded.value = true;
      console.log("地图加载完成，显示行政区下钻组件");
    };

    const handleEnterCommunity = (detail) => {
      parkingDetail.value = detail;
    };

    const handleExitParkingDetail = () => {
      parkingDetail.value = null;
      try {
        mapRef.value?.resetAfterExit?.();
      } catch (e) {
        console.warn("[App] resetAfterExit 调用失败", e);
      }
    };

    const DESIGN_WIDTH = 1920;
    const DESIGN_HEIGHT = 1080;
    const screenRef = ref(null);
    const SCALE_MODE = "stretch"; // 'stretch' | 'contain' | 'cover'

    const resizeScreen = () => {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const scaleX = viewportWidth / DESIGN_WIDTH;
      const scaleY = viewportHeight / DESIGN_HEIGHT;

      if (screenRef.value) {
        if (SCALE_MODE === "stretch") {
          screenRef.value.style.transform = `scale(${scaleX}, ${scaleY})`;
          screenRef.value.style.left = "0px";
          screenRef.value.style.top = "0px";
          return;
        }

        const scale =
          SCALE_MODE === "cover"
            ? Math.max(scaleX, scaleY)
            : Math.min(scaleX, scaleY);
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
      window.addEventListener("resize", resizeScreen);
    });

    onBeforeUnmount(() => {
      window.removeEventListener("resize", resizeScreen);
    });

    const handleDeptSearch = (params) => {
      // 保存完整筛选参数，供地图高亮使用
      selectedFilters.value =
        params && typeof params === "object" ? { ...params } : null;

      // 兼容旧逻辑：将最下级 ID 传递给地图过滤
      if (params && typeof params === "object") {
        const candidate =
          params.pXiaoquId ||
          params.pJiequId ||
          params.pPianquId ||
          params.pType ||
          null;
        selectedDeptId.value = candidate ?? null;
      } else {
        selectedDeptId.value = params ?? null;
      }
    };

    const handleAreaChange = (val) => {
      console.log("行政区下钻选择:", val);
      // 这里可以根据选中的区域进行相应的处理
      // 例如：通知地图组件高亮显示选中的区域
    };

    return {
      isMapTop,
      setMapLayer,
      screenRef,
      smallImg,
      borderImg,
      backgroundImg,
      selectedDeptId,
      selectedFilters,
      handleDeptSearch,
      residentialSpaceCount,
      handleSpaceCountUpdate,
      parkingDetail,
      handleEnterCommunity,
      handleExitParkingDetail,
      mapRef,
      isMapLoaded,
      handleMapLoaded,
      handleAreaChange,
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

:deep(.filter-container) {
  pointer-events: none;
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

/* 行政区下钻组件容器 */
.area-drill-container {
  position: absolute;
  top: 100px;
  left: 30px;
  z-index: 1000;
  pointer-events: auto;
}
</style>
