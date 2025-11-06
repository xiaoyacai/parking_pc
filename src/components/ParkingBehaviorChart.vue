<template>
  <div class="parking-behavior-chart">
    <div class="chart-content">
      <div class="chart-left">
        <div ref="chartRef" class="chart-container"></div>
      </div>
      <div class="chart-right">
        <div class="legend-item">
          <span class="legend-label">1小时以内</span>
          <div class="legend-color within-1h"></div>
        </div>
        <div class="legend-item">
          <span class="legend-label">1-3小时</span>
          <div class="legend-color one-to-three"></div>
        </div>
        <div class="legend-item">
          <span class="legend-label">3-6小时</span>
          <div class="legend-color three-to-six"></div>
        </div>
        <div class="legend-item">
          <span class="legend-label">6-12小时</span>
          <div class="legend-color six-to-twelve"></div>
        </div>
        <div class="legend-item">
          <span class="legend-label">12小时以上</span>
          <div class="legend-color over-twelve"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import * as echarts from "echarts";

export default {
  name: "ParkingBehaviorChart",
  setup() {
    const chartRef = ref(null);
    let chart = null;

    const chartOption = {
      backgroundColor: "transparent",
      tooltip: {
        trigger: "item",
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        borderColor: "rgba(64, 224, 255, 0.5)",
        borderWidth: 1,
        textStyle: {
          color: "#fff",
        },
        formatter: function (params) {
          return (
            '<div style="font-size: 16px; font-weight: bold; margin-bottom: 5px;">' +
            params.seriesName +
            "</div>" +
            '<div style="font-size: 14px;">' +
            params.name +
            ": " +
            params.value +
            " (" +
            params.percent +
            "%)" +
            "</div>"
          );
        },
        position: function (point, params, dom, rect, size) {
          return [point[0] + 20, point[1]];
        },
        confine: false,
      },
      series: [
        {
          name: "停车时长分布",
          type: "pie",
          radius: "60%",
          center: ["50%", "50%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderWidth: 0,
          },
          label: {
            show: true,
            position: "outside",
            color: "#fff",
            formatter: function (params) {
              const name = params.name;
              const percent = params.percent + "%";
              return name + "\n" + percent;
            },
            fontSize: 12,
            lineHeight: 16,
            align: "left",
          },
          emphasis: {
            label: {
              show: true,
              fontSize: "14",
              fontWeight: "bold",
            },
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(64, 224, 255, 0.5)",
            },
          },
          labelLine: {
            show: true,
            length: 10,
            length2: 8,
            lineStyle: {
              color: "#fff",
              width: 1,
            },
          },
          data: [
            { value: 10, name: "1小时以内", itemStyle: { color: "#3b82f6" } },
            { value: 20, name: "1-3小时", itemStyle: { color: "#06b6d4" } },
            { value: 30, name: "3-6小时", itemStyle: { color: "#10b981" } },
            { value: 25, name: "6-12小时", itemStyle: { color: "#f59e0b" } },
            {
              value: 15,
              name: "12小时以上",
              itemStyle: { color: "#ef4444" },
            },
          ],
        },
      ],
    };

    const initChart = () => {
      if (!chartRef.value) return;
      chart = echarts.init(chartRef.value);
      chart.setOption(chartOption);
    };

    const handleResize = () => {
      if (chart) {
        chart.resize();
      }
    };

    onMounted(() => {
      nextTick(() => {
        initChart();
      });
      window.addEventListener("resize", handleResize);
    });

    onBeforeUnmount(() => {
      if (chart) {
        chart.dispose();
        chart = null;
      }
      window.removeEventListener("resize", handleResize);
    });

    return {
      chartRef,
    };
  },
};
</script>

<style scoped>
.parking-behavior-chart {
  height: 100%;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.chart-content {
  display: flex;
  align-items: center;
  flex: 1;
  min-height: 0;
}

.chart-left {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: visible;
  width: 100%;
}

.chart-container {
  width: 100%;
  height: 100%;
  min-height: 200px;
  min-width: 180px;
}

.chart-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
  gap: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  flex-shrink: 0;
}

.legend-color.within-1h {
  background-color: #3b82f6;
}

.legend-color.one-to-three {
  background-color: #06b6d4;
}

.legend-color.three-to-six {
  background-color: #10b981;
}

.legend-color.six-to-twelve {
  background-color: #f59e0b;
}

.legend-color.over-twelve {
  background-color: #ef4444;
}

.legend-label {
  color: #fff;
  font-size: 12px;
  white-space: nowrap;
}
</style>

