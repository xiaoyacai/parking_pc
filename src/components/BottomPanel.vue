<template>
  <div class="bottom-panel">
    <div class="bottom-panel-left">
      <img src="../assets/images/small.png" alt />
      <img src="../assets/images/screen.png" alt />
    </div>
    <img
      v-for="item in parkingLotsRedius"
      :key="item.type"
      :src="item.icon"
      alt="park"
      :class="['reduis-icon', item.type]"
    />
    <div class="chart-header">
      <div class="title-wrapper">
        <h3 class="section-title">实时进出车辆统计</h3>
        <img src="../assets/images/line.png" alt="title-left" class="title-left" />
      </div>
      <div class="chart-info">
        <span class="last-updated">最后更新: {{ lastUpdated }}</span>
        <div class="chart-legend">
          <div class="legend-item">
            <span class="legend-dot entering"></span>
            <span class="legend-label">进场车辆</span>
          </div>
          <div class="legend-item">
            <span class="legend-dot exiting"></span>
            <span class="legend-label">出场车辆</span>
          </div>
        </div>
      </div>
    </div>

    <div class="chart-container">
      <div ref="chartRef" class="chart-area"></div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, nextTick, watch } from "vue";
import * as echarts from "echarts";
import redius1 from "../assets/images/1.png";
import redius2 from "../assets/images/2.png";
import redius3 from "../assets/images/3.png";
import redius4 from "../assets/images/4.png";
export default {
  name: "BottomPanel",
  setup() {
    const chartRef = ref(null);
    let chartInstance = null;
    const lastUpdated = ref("");
    const xAxisLabels = ref([
      "15:00",
      "18:00",
      "21:00",
      "00:00",
      "03:00",
      "06:00",
      "09:00",
      "12:00",
      "14:00",
    ]);
    const parkingLotsRedius = ref([
      { type: "residential", icon: redius1, value: 73 },
      { type: "commercial", icon: redius2, value: 9 },
      { type: "roadside", icon: redius3, value: 5 },
      { type: "unit", icon: redius4, value: 4 },
    ]);
    // 模拟24小时数据
    const chartData = ref([]);

    const generateChartData = () => {
      const data = [];
      for (let i = 0; i < 24; i++) {
        const hour = (15 + i) % 24;
        const entering = Math.floor(Math.random() * 50) + 10;
        const exiting = Math.floor(Math.random() * 45) + 5;
        data.push({ hour, entering, exiting });
      }
      chartData.value = data;
    };

    const updateLastUpdated = () => {
      const now = new Date();
      lastUpdated.value = now.toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    };

    // 初始化图表
    const initChart = () => {
      if (!chartRef.value) return;

      chartInstance = echarts.init(chartRef.value);
      updateChart();
    };

    // 更新图表
    const updateChart = () => {
      if (!chartInstance || chartData.value.length === 0) return;

      const enteringData = chartData.value.map((item) => item.entering);
      const exitingData = chartData.value.map((item) => item.exiting);
      const hours = chartData.value.map((item) => {
        const hour = item.hour.toString().padStart(2, "0");
        return `${hour}:00`;
      });

      const option = {
        backgroundColor: "transparent",
        grid: {
          left: "3%",
          right: "4%",
          bottom: "15%",
          top: "5%",
          containLabel: false,
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: hours,
          axisLine: {
            lineStyle: {
              color: "rgba(255, 255, 255, 0.3)",
            },
          },
          axisLabel: {
            color: "#ccc",
            fontSize: 12,
            interval: Math.floor(hours.length / 8), // 显示部分标签
          },
          splitLine: {
            show: false,
          },
        },
        yAxis: {
          type: "value",
          max: 60,
          splitNumber: 4,
          axisLine: {
            show: false,
          },
          axisLabel: {
            color: "#ccc",
            fontSize: 12,
          },
          splitLine: {
            lineStyle: {
              color: "rgba(255, 255, 255, 0.1)",
              type: "dashed",
            },
          },
        },
        series: [
          {
            name: "进场车辆",
            type: "line",
            smooth: true,
            symbol: "none",
            lineStyle: {
              width: 2,
              color: "#40e0ff",
            },
            itemStyle: {
              color: "#40e0ff",
              borderColor: "#fff",
              borderWidth: 1,
            },
            areaStyle: {
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  {
                    offset: 0,
                    color: "rgba(64, 224, 255, 0.3)",
                  },
                  {
                    offset: 1,
                    color: "rgba(64, 224, 255, 0.05)",
                  },
                ],
              },
            },
            data: enteringData,
            emphasis: {
              focus: "series",
            },
          },
          {
            name: "出场车辆",
            type: "line",
            smooth: true,
            symbol: "none",
            lineStyle: {
              width: 2,
              color: "#00ff88",
            },
            itemStyle: {
              color: "#00ff88",
              borderColor: "#fff",
              borderWidth: 1,
            },
            areaStyle: {
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  {
                    offset: 0,
                    color: "rgba(0, 255, 136, 0.3)",
                  },
                  {
                    offset: 1,
                    color: "rgba(0, 255, 136, 0.05)",
                  },
                ],
              },
            },
            data: exitingData,
            emphasis: {
              focus: "series",
            },
          },
        ],
        tooltip: {
          trigger: "axis",
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          borderColor: "rgba(64, 224, 255, 0.5)",
          borderWidth: 1,
          textStyle: {
            color: "#fff",
          },
          axisPointer: {
            type: "cross",
            lineStyle: {
              color: "rgba(64, 224, 255, 0.5)",
            },
          },
        },
        legend: {
          show: false, // 使用自定义图例
        },
        animation: true,
        animationDuration: 1000,
        animationEasing: "cubicOut",
      };

      chartInstance.setOption(option);
    };

    // 监听窗口大小变化
    const handleResize = () => {
      if (chartInstance) {
        chartInstance.resize();
      }
    };

    let updateTimer = null;

    onMounted(() => {
      generateChartData();
      updateLastUpdated();
      nextTick(() => {
        initChart();
      });

      // 每30秒更新一次数据
      updateTimer = setInterval(() => {
        generateChartData();
        updateLastUpdated();
      }, 30000);

      window.addEventListener("resize", handleResize);
    });

    // 监听数据变化，更新图表
    watch(chartData, () => {
      updateChart();
    });

    onUnmounted(() => {
      if (updateTimer) {
        clearInterval(updateTimer);
      }
      if (chartInstance) {
        chartInstance.dispose();
      }
      window.removeEventListener("resize", handleResize);
    });

    return {
      chartRef,
      lastUpdated,
      xAxisLabels,
      parkingLotsRedius,
    };
  },
};
</script>

<style scoped>
.bottom-panel {
  width: 100%;
  height: 25vh; /* 占页面高度的20% */
  min-height: 200px;
  flex-shrink: 0;
  background: #0491fc2d;
  padding: 10px;
  display: flex;
  flex-direction: column;
  min-height: 0; /* 允许 flex 子元素收缩 */
  position: relative;
}
.bottom-panel-left {
  position: absolute;
  top: -20%;
  right: 0;
  width: fit-content;
  display: flex;
  cursor: pointer;
  gap: 10px;
}
.title-wrapper {
  position: relative;
  display: inline-block;
  width: 25%;
  flex-shrink: 0; /* 标题区域不收缩 */
  margin-bottom: 10px;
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
.title-left {
  width: 100%;
}
.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  flex-shrink: 0; /* 头部区域不收缩 */
}

.chart-title {
  font-size: 20px;
  font-weight: bold;
  color: #40e0ff;
  text-shadow: 0 0 10px rgba(64, 224, 255, 0.6);
}

.chart-info {
  display: flex;
  align-items: center;
  gap: 30px;
}

.last-updated {
  font-size: 14px;
  color: #ffffff;
}

.chart-legend {
  display: flex;
  gap: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #ccc;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-dot.entering {
  background: #40e0ff;
  box-shadow: 0 0 8px rgba(64, 224, 255, 0.6);
}

.legend-dot.exiting {
  background: #00ff88;
  box-shadow: 0 0 8px rgba(0, 255, 136, 0.6);
}

.chart-container {
  flex: 1; /* 占满剩余高度 */
  min-height: 0; /* 允许收缩 */
  position: relative;
  display: flex;
  flex-direction: column;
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
.chart-area {
  width: 100%;
  height: 100%;
  background: rgba(30, 40, 60, 0.3);
  border-radius: 8px;
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .chart-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .chart-info {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
}
</style>
