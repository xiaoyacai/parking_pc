<template>
  <div class="left-panel">
    <!-- <img src="../assets/images/border.png" alt="title-left" class="border_img" /> -->
    <!-- 街道停车数据统计 -->
    <div class="title-wrapper">
      <h3 class="section-title">街道停车数据统计</h3>
      <img src="../assets/images/line.png" alt="title-left" class="title-left" />
    </div>
    <!-- 公共停车场总数 -->
    <div class="stat-card">
      <div class="stat-header">
        <div class="section-title">公共停车场总数</div>
        <div class="stat-value">{{ parkingLots.total }}</div>
      </div>

      <div class="stat-breakdown">
        <img
          v-for="item in parkingLotsRedius"
          :key="item.type"
          :src="item.icon"
          alt="park"
          :class="['reduis-icon', item.type]"
        />
        <div class="breakdown-item" v-for="item in parkingLots.breakdown" :key="item.type">
          <img :src="item.icon" alt="park" class="breakdown-icon" />
          <div>
            <p class="breakdown-label">{{ item.label }}</p>
            <p class="breakdown-value">{{ item.value }}</p>
          </div>
        </div>
      </div>
    </div>
    <!-- 公共泊车位总数 -->
    <div class="stat-card">
      <div class="stat-header">
        <div class="section-title">公共泊车位总数</div>
        <div class="stat-value">{{ parkingLots.total }}</div>
      </div>

      <div class="stat-breakdown">
        <img
          v-for="item in parkingLotsRedius"
          :key="item.type"
          :src="item.icon"
          alt="park"
          :class="['reduis-icon', item.type]"
        />
        <div class="breakdown-item" v-for="item in parkingSpaces.breakdown" :key="item.type">
          <img :src="item.icon" alt="park" class="breakdown-icon" />
          <div>
            <p class="breakdown-label">{{ item.label }}</p>
            <p class="breakdown-value">{{ item.value }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 智慧停车感知设备 -->
    <div class="stat-card">
      <div class="title-wrapper">
        <h3 class="section-title">智慧停车感知设备</h3>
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
        <div
          class="breakdown-item"
          :class="{ 'breakdown-item-full-width': item.type === 'sensors' }"
          v-for="item in devices.breakdown"
          :key="item.type"
        >
          <img :src="item.icon" alt="park" class="breakdown-icon2" />
          <div :class="[ item.type === 'sensors' ? 'breakdown-item-content' : '']">
            <p class="breakdown-label">{{ item.label }}</p>
            <p class="breakdown-value2">{{ item.value }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 实时监控画面 -->
    <div class="stat-card">
      <div class="title-wrapper">
        <div class="section-header">
          <h3 class="section-title">实时监控画面</h3>
          <p class="view-more-link">查看更多</p>
        </div>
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
        <div class="breakdown-item" v-for="item in parkingLots.breakdown" :key="item.type">
          <img :src="item.icon" alt="park" class="breakdown-icon" />
          <div>
            <p class="breakdown-label">{{ item.label }}</p>
            <p class="breakdown-value">{{ item.value }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from "vue";
import park2 from "../assets/images/park2.png";
import park3 from "../assets/images/park3.png";
import park4 from "../assets/images/park4.png";
import park5 from "../assets/images/park5.png";
import park6 from "../assets/images/park6.png";
import park7 from "../assets/images/park7.png";
import park8 from "../assets/images/park8.png";
import park1 from "../assets/images/park1.png";
import park9 from "../assets/images/park9.png";
import park10 from "../assets/images/park10.png";
import park11 from "../assets/images/park11.png";
import redius1 from "../assets/images/1.png";
import redius2 from "../assets/images/2.png";
import redius3 from "../assets/images/3.png";
import redius4 from "../assets/images/4.png";
export default {
  name: "LeftPanel",
  setup() {
    const parkingLots = ref({
      total: 91,
      breakdown: [
        { type: "residential", icon: park2, label: "小区停车场", value: 73 },
        { type: "commercial", icon: park3, label: "商业停车场", value: 9 },
        { type: "roadside", icon: park4, label: "道路停车场", value: 5 },
        { type: "unit", icon: park5, label: "单位停车场", value: 4 },
      ],
    });
    const parkingLotsRedius = ref([
      { type: "residential", icon: redius1, value: 73 },
      { type: "commercial", icon: redius2, value: 9 },
      { type: "roadside", icon: redius3, value: 5 },
      { type: "unit", icon: redius4, value: 4 },
    ]);
    const parkingSpaces = ref({
      total: "19,579",
      breakdown: [
        {
          type: "residential",
          icon: park1,
          label: "小区泊车位",
          value: "16,642",
        },
        {
          type: "commercial",
          icon: park6,
          label: "商业泊车位",
          value: "1,929",
        },
        { type: "roadside", icon: park7, label: "道路泊车位", value: "558" },
        { type: "unit", icon: park8, label: "单位泊车位", value: "450" },
      ],
    });

    const devices = ref({
      total: 730,
      breakdown: [
        { type: "gates", icon: park9, label: "车辆道闸", value: 96 },
        { type: "cameras", icon: park10, label: "视频监控", value: 488 },
        { type: "sensors", icon: park11, label: "地磁传感器", value: 146 },
      ],
    });

    const videos = ref([
      { id: 1, title: "东西灵通道" },
      { id: 2, title: "快鱼安踏车位" },
    ]);

    return {
      parkingLots,
      parkingLotsRedius,
      parkingSpaces,
      devices,
      videos,
    };
  },
};
</script>

<style scoped>
.left-panel {
  width: 20%;
  display: flex;
  flex-direction: column;
  overflow-y: hidden;
  position: relative;
  margin-left: 10px;
  height: 100%;
  gap: 10px; /* 模块之间的间距 */
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.title-wrapper {
  position: relative;
  display: inline-block;
  width: 100%;
  flex-shrink: 0; /* 标题区域不收缩 */
  margin-bottom: 10px;
}
.breakdown-item-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 让 sensors 类型的 breakdown-item 撑满整行 */
.breakdown-item-full-width {
  grid-column: 1 / -1; /* 跨越所有列，撑满整行 */
  width: 100%;
}
.section-title {
  font-size: 18px;
  font-weight: bold;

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

.title-left {
  width: 100%;
}
.stat-card {
  flex: 1; /* 按比例分配，每个模块平均分配高度 */
  display: flex;
  flex-direction: column;
  min-height: 0; /* 允许 flex 子元素收缩 */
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
.breakdown-icon2 {
  width: 40px;
}
.breakdown-label {
  font-size: 14px;
  color: #ffffff;
}
.breakdown-value2 {
  font-size: 20px;
  font-weight: bold;
  color: #ffffff;
}
.breakdown-value {
  font-size: 14px;
  font-weight: bold;
  color: #0784ea;
}
</style>
