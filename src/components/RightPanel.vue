<template>
  <div class="right-panel">
    <!-- 车位热力图 -->

    <div class="stat-card">
      <div class="title-wrapper">
        <h3 class="section-title">车位热力图</h3>
        <img src="../assets/images/line.png" alt="title-left" class="title-left" />
      </div>
      <div class="stat-breakdown">
        <img
          v-for="item in parkingLotsRedius"
          :key="item.type"
          :src="item.icon"
          alt="park"
          :class="['reduis-icon', item.type]"
        />
      </div>
    </div>

    <div class="stat-card">
      <div class="title-wrapper">
        <h3 class="section-title">车位使用情况</h3>
        <img src="../assets/images/line.png" alt="title-left" class="title-left" />
      </div>
      <div class="stat-header">
        <div class="section-title">停车场使用情况</div>
      </div>

      <div class="status-list">
        <img
          v-for="item in parkingLotsRedius"
          :key="item.type"
          :src="item.icon"
          alt="park"
          :class="['reduis-icon', item.type]"
        />
        <div class="status-item" v-for="status in parkingLotStatus" :key="status.type">
          <img :src="status.icon" alt="park" class="status-icon" />
          <div class="status-content">
            <p class="status-label">{{ status.label }}</p>
            <p class="status-value">{{ status.value }}</p>
          </div>
        </div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-header">
        <div class="section-title">停车位使用情况</div>
      </div>

      <div class="stat-breakdown">
        <img
          v-for="item in parkingLotsRedius"
          :key="item.type"
          :src="item.icon"
          alt="park"
          :class="['reduis-icon', item.type]"
        />
        <div class="breakdown-item" v-for="item in parkingSpaceMetrics" :key="item.type">
          <img :src="item.icon" alt="park" class="breakdown-icon" />
          <div>
            <p class="breakdown-label">{{ item.label }}</p>
            <p class="status-value">{{ item.value }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 泊车位平均时长 -->
    <div class="stat-card stat-card-large">
      <div class="title-wrapper">
        <h3 class="section-title">泊车位平均时长</h3>
        <img src="../assets/images/line.png" alt="title-left" class="title-left" />
      </div>
      <div class="chart-wrapper">
        <img
          v-for="item in parkingLotsRedius"
          :key="item.type"
          :src="item.icon"
          alt="park"
          :class="['reduis-icon', item.type]"
        />
        <ParkingBehaviorChart />
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from "vue";
import ParkingBehaviorChart from "./ParkingBehaviorChart.vue";
import redius1 from "../assets/images/1.png";
import redius2 from "../assets/images/2.png";
import redius3 from "../assets/images/3.png";
import redius4 from "../assets/images/4.png";
import busy from "../assets/images/busy.png";
import normal from "../assets/images/normal.png";
import free from "../assets/images/free.png";
import parking1 from "../assets/images/parking1.png";
import parking2 from "../assets/images/parking2.png";
import parking3 from "../assets/images/parking3.png";
import parking4 from "../assets/images/parking4.png";

export default {
  name: "RightPanel",
  components: {
    ParkingBehaviorChart,
  },
  setup() {
    const parkingLotsRedius = ref([
      { type: "residential", icon: redius1, value: 73 },
      { type: "commercial", icon: redius2, value: 9 },
      { type: "roadside", icon: redius3, value: 5 },
      { type: "unit", icon: redius4, value: 4 },
    ]);
    // 热力图数据

    const legendItems = ref([
      { type: "residential", icon: "🏠", label: "小区停车" },
      { type: "commercial", icon: "P", label: "商业停车" },
      { type: "roadside", icon: "A", label: "道路停车" },
      { type: "unit", icon: "🏢", label: "单位停车" },
    ]);

    // 停车场使用情况
    const parkingLotStatus = ref([
      {
        type: "busy",
        icon: busy,
        label: "繁忙",
        value: 4,
        class: "status-busy",
      },
      {
        type: "normal",
        icon: normal,
        label: "正常",
        value: 13,
        class: "status-normal",
      },
      {
        type: "vacant",
        icon: free,
        label: "空闲",
        value: 12,
        class: "status-vacant",
      },
    ]);

    // 停车位使用情况指标
    const parkingSpaceMetrics = ref([
      { type: "vehicles", icon: parking1, label: "在场车辆数", value: "1,041" },
      {
        type: "congestion",
        icon: parking2,
        label: "车辆紧张指数",
        value: "148.5%",
      },
      { type: "occupied", icon: parking3, label: "泊车位占用数", value: "494" },
      {
        type: "utilization",
        icon: parking4,
        label: "泊车位使用率",
        value: "70%",
      },
    ]);

    // 平均时长图表数据
    const durationSegments = ref([
      {
        label: "1小时以内",
        percentage: 10,
        color: "#ff4444",
        style:
          "--start: 0deg; --end: 36deg; background: conic-gradient(#ff4444 0deg 36deg, transparent 36deg)",
      },
      {
        label: "1-3小时",
        percentage: 20,
        color: "#ffaa44",
        style:
          "--start: 36deg; --end: 108deg; background: conic-gradient(#ffaa44 36deg 108deg, transparent 108deg)",
      },
      {
        label: "3-6小时",
        percentage: 30,
        color: "#44ff44",
        style:
          "--start: 108deg; --end: 216deg; background: conic-gradient(#44ff44 108deg 216deg, transparent 216deg)",
      },
      {
        label: "6-12小时",
        percentage: 25,
        color: "#4444ff",
        style:
          "--start: 216deg; --end: 306deg; background: conic-gradient(#4444ff 216deg 306deg, transparent 306deg)",
      },
      {
        label: "12小时以上",
        percentage: 15,
        color: "#aa44ff",
        style:
          "--start: 306deg; --end: 360deg; background: conic-gradient(#aa44ff 306deg 360deg, transparent 360deg)",
      },
    ]);

    const durationLegend = ref([
      { label: "1小时以内", percentage: 10, color: "#ff4444" },
      { label: "1-3小时", percentage: 20, color: "#ffaa44" },
      { label: "3-6小时", percentage: 30, color: "#44ff44" },
      { label: "6-12小时", percentage: 25, color: "#4444ff" },
      { label: "12小时以上", percentage: 15, color: "#aa44ff" },
    ]);

    return {
      // heatmapData,
      legendItems,
      parkingLotStatus,
      parkingSpaceMetrics,
      durationSegments,
      parkingLotsRedius,
      durationLegend,
    };
  },
};
</script>

<style scoped>
.reduis-icon {
  position: absolute;
}
.reduis-icon.residential {
  top: 0;
  left: 0;
}
.reduis-icon.commercial {
  top: 0;
  right: 0;
}
.reduis-icon.roadside {
  bottom: 0;
  left: 0;
}
.reduis-icon.unit {
  bottom: 0;
  right: 0;
}
.breakdown-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.breakdown-icon {
  width: 35px;
}
.stat-breakdown {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  background: #0491fc2d;
  padding: 20px;
  position: relative;
  flex: 1; /* 让内容区域填充剩余空间 */
  min-height: 0; /* 允许收缩 */
  overflow: hidden; /* 防止内容溢出 */
}

.chart-wrapper {
  flex: 1;
  min-height: 0;
  background: #0491fc2d;
  padding: 15px;
  display: flex;
  flex-direction: column;
  position: relative;
}
.stat-card {
  flex: 1; /* 按比例分配，每个模块平均分配高度 */
  display: flex;
  flex-direction: column;
  min-height: 0; /* 允许 flex 子元素收缩 */
}

.stat-card-large {
  flex: 1.6; /* 泊车位平均时长卡片占更大的高度比例 */
}
.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 10px 0;
  flex-shrink: 0; /* 头部区域不收缩 */
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #4dd700;
  /* text-shadow: 0 0 15px rgba(0, 255, 136, 0.8); */
}

.title-wrapper {
  position: relative;
  display: inline-block;
  width: 100%;
  flex-shrink: 0; /* 标题区域不收缩 */
  margin-bottom: 10px;
}
.right-panel {
  width: 20%;
  display: flex;
  flex-direction: column;
  overflow-y: hidden;
  overflow-x: hidden;
  position: relative;
  margin-right: 10px;
  height: 100%;
  gap: 10px;
}
.section-title {
  font-size: 18px;
  font-weight: bold;
  /* font-family: "CustomFont"; */
  margin: 0;
  padding: 0;
  position: relative;
  display: inline-block;
  /* 文字渐变效果：从 #FAFCFD 到 #C3CDD5 */
  background: linear-gradient(180deg, #fafcfd 50%, #c3cdd5 50%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  /* 每个文字的单独投影效果：向下偏移，集中在底部 */
  /* 注意：text-shadow 在透明文字上仍然有效，会在文字轮廓周围渲染 */
  text-shadow: 0 0px 2px rgba(255, 255, 255, 0.3),
    /* 第一层投影：轻微向下 */ 0 0 0 rgba(255, 255, 255, 0.4),
    /* 第二层投影：中等向下 */ 0 0 0 rgba(255, 255, 255, 0.5),
    /* 第三层投影：主要向下 */ 0 4px 10px #78c4fe,
    /* 第四层投影：更深向下 */ 0 0 0 #78c4fe,
    /* 蓝色发光效果 */ 0 0 0 rgba(120, 196, 254, 0.6); /* 柔和的蓝色发光 */
}

.heatmap-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.heatmap-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 2px;
  width: 100%;
  aspect-ratio: 1;
}

.heatmap-cell {
  border-radius: 2px;
  transition: transform 0.2s ease;
}

.heatmap-cell:hover {
  transform: scale(1.2);
}

.heatmap-legend {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #ccc;
}

.legend-icon {
  font-size: 14px;
}

.usage-card {
  margin-bottom: 20px;
}

.card-title {
  font-size: 16px;
  color: #40e0ff;
  margin-bottom: 15px;
  font-weight: 500;
}

.status-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  background: #207eca49;
  padding: 20px;
  position: relative;
  flex: 1; /* 让内容区域填充剩余空间 */
  min-height: 0; /* 允许收缩 */
  overflow: hidden; /* 防止内容溢出 */
}

.status-item {
  display: flex;
  align-items: center;
  gap: 5px;
}
.title-left {
  width: 100%;
}
.status-icon {
  width: 35px;
}

.status-busy {
  background: #ff4444;
  color: #fff;
}

.status-normal {
  background: #44ff44;
  color: #000;
}

.status-vacant {
  background: #4444ff;
  color: #fff;
}

.status-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.status-label {
  flex: 1;
  font-size: 14px;
  color: #ccc;
}

.status-value {
  font-size: 18px;
  font-weight: bold;
  color: #0784ea;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  background: rgba(30, 40, 60, 0.6);
  border-radius: 8px;
  border: 1px solid rgba(64, 224, 255, 0.2);
}

.metric-icon {
  font-size: 24px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(64, 224, 255, 0.2);
  border-radius: 50%;
}

.metric-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.metric-label {
  font-size: 12px;
  color: #ccc;
}

.metric-value {
  font-size: 16px;
  font-weight: bold;
  color: #40e0ff;
}

.duration-chart {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chart-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.donut-chart {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: conic-gradient(
    #ff4444 0deg 36deg,
    #ffaa44 36deg 108deg,
    #44ff44 108deg 216deg,
    #4444ff 216deg 306deg,
    #aa44ff 306deg 360deg
  );
  position: relative;
}

.donut-chart::before {
  content: "";
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  bottom: 20px;
  background: #1a1f2e;
  border-radius: 50%;
}

.chart-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  z-index: 1;
}

.center-text {
  font-size: 12px;
  color: #ccc;
  margin-bottom: 5px;
}

.center-value {
  font-size: 16px;
  font-weight: bold;
  color: #40e0ff;
}

.chart-legend {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: #ccc;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-text {
  flex: 1;
}
</style>
