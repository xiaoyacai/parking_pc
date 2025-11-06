<template>
  <div class="map-panel">
    <!-- 地图控制栏 -->
    <div class="map-controls">
      <div class="filters">
        <select v-model="selectedFilter1" class="filter-select">
          <option value="residential">小区停车场</option>
          <option value="commercial">商业停车场</option>
          <option value="roadside">道路停车场</option>
        </select>
        <select v-model="selectedFilter2" class="filter-select">
          <option value="sanlinyuan">三林苑</option>
          <option value="dongming">东明路</option>
          <option value="zhonghuan">中环路</option>
        </select>
        <select v-model="selectedFilter3" class="filter-select">
          <option value="sanlinyuan-parking">三林苑停车场</option>
          <option value="dongming-parking">东明路停车场</option>
        </select>
      </div>

      <div class="alerts">
        <div class="alert-item">
          <span class="alert-icon">⚠️</span>
          <span class="alert-text">长期占位 96</span>
        </div>
        <div class="alert-item">
          <span class="alert-icon">⚠️</span>
          <span class="alert-text">霸占车位 96</span>
        </div>
      </div>
    </div>

    <!-- 地图容器 -->
    <div class="map-container">
      <div class="map-placeholder">
        <div class="map-content">
          <div class="map-title">智慧停车地图</div>
          <div class="map-subtitle">东明路街道区域</div>

          <!-- 模拟地图区域 -->
          <div class="map-areas">
            <div
              class="map-area residential"
              v-for="area in mapAreas"
              :key="area.id"
              :style="area.style"
            >
              <div class="area-icon">{{ area.icon }}</div>
              <div class="area-label">{{ area.label }}</div>
            </div>
          </div>

          <!-- 道路线条 -->
          <div class="roads">
            <div class="road horizontal" style="top: 20%; left: 10%; width: 80%;"></div>
            <div class="road vertical" style="left: 30%; top: 10%; height: 80%;"></div>
            <div class="road horizontal" style="top: 60%; left: 20%; width: 60%;"></div>
            <div class="road vertical" style="left: 70%; top: 30%; height: 50%;"></div>
          </div>

          <!-- 建筑物 -->
          <div class="buildings">
            <div class="building" style="top: 15%; left: 20%;">
              <div class="building-icon">🏥</div>
              <div class="building-label">上海明珠医院</div>
            </div>
            <div class="building" style="top: 25%; left: 60%;">
              <div class="building-icon">🏛️</div>
              <div class="building-label">三林镇人民政府</div>
            </div>
            <div class="building" style="top: 70%; left: 15%;">
              <div class="building-icon">🏢</div>
              <div class="building-label">商业中心</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from "vue";

export default {
  name: "MapPanel",
  setup() {
    const selectedFilter1 = ref("residential");
    const selectedFilter2 = ref("sanlinyuan");
    const selectedFilter3 = ref("sanlinyuan-parking");

    const mapAreas = ref([
      {
        id: 1,
        icon: "🏠",
        label: "小区",
        style: "top: 10%; left: 10%; background: rgba(0, 255, 136, 0.3);",
      },
      {
        id: 2,
        icon: "P",
        label: "商业",
        style: "top: 10%; left: 60%; background: rgba(255, 165, 0, 0.3);",
      },
      {
        id: 3,
        icon: "A",
        label: "道路",
        style: "top: 50%; left: 20%; background: rgba(64, 224, 255, 0.3);",
      },
      {
        id: 4,
        icon: "🏢",
        label: "单位",
        style: "top: 60%; left: 70%; background: rgba(255, 99, 132, 0.3);",
      },
    ]);

    return {
      selectedFilter1,
      selectedFilter2,
      selectedFilter3,
      mapAreas,
    };
  },
};
</script>

<style scoped>
.map-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgba(20, 30, 50, 0.8);
  border-radius: 12px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(64, 224, 255, 0.2);
}

.map-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: rgba(30, 40, 60, 0.9);
  border-bottom: 1px solid rgba(64, 224, 255, 0.3);
}

.filters {
  display: flex;
  gap: 10px;
}

.filter-select {
  padding: 8px 12px;
  background: rgba(20, 30, 50, 0.8);
  border: 1px solid rgba(64, 224, 255, 0.3);
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.filter-select:focus {
  border-color: #40e0ff;
  box-shadow: 0 0 10px rgba(64, 224, 255, 0.3);
}

.filter-select option {
  background: #1a1f2e;
  color: #fff;
}

.alerts {
  display: flex;
  gap: 20px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(255, 99, 132, 0.2);
  border: 1px solid rgba(255, 99, 132, 0.4);
  border-radius: 6px;
  color: #ff6384;
  font-size: 14px;
  font-weight: 500;
}

.alert-icon {
  font-size: 16px;
}

.map-container {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.map-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1f2e 0%, #2a3f5f 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.map-content {
  position: relative;
  width: 90%;
  height: 90%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.map-title {
  font-size: 24px;
  font-weight: bold;
  color: #40e0ff;
  text-shadow: 0 0 15px rgba(64, 224, 255, 0.8);
  margin-bottom: 10px;
}

.map-subtitle {
  font-size: 16px;
  color: #ccc;
  margin-bottom: 30px;
}

.map-areas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.map-area {
  position: absolute;
  width: 80px;
  height: 60px;
  border-radius: 8px;
  border: 2px solid rgba(64, 224, 255, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.map-area:hover {
  transform: scale(1.1);
  box-shadow: 0 0 20px rgba(64, 224, 255, 0.4);
}

.area-icon {
  font-size: 20px;
}

.area-label {
  font-size: 12px;
  color: #fff;
  font-weight: 500;
}

.roads {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.road {
  position: absolute;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
}

.road.horizontal {
  height: 4px;
}

.road.vertical {
  width: 4px;
}

.buildings {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.building {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 8px;
  background: rgba(30, 40, 60, 0.8);
  border-radius: 6px;
  border: 1px solid rgba(64, 224, 255, 0.3);
}

.building-icon {
  font-size: 20px;
}

.building-label {
  font-size: 10px;
  color: #ccc;
  text-align: center;
  white-space: nowrap;
}
</style>
