<template>
  <div class="traffic-flow-chart">
    <canvas ref="chartCanvas" class="chart-canvas"></canvas>

    <!-- 图例 -->
    <div class="chart-legend">
      <div class="legend-item">
        <div class="legend-color" style="background-color: #498ce9"></div>
        <span class="legend-label">进场</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background-color: #deb630"></div>
        <span class="legend-label">出场</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background-color: #02dd9e"></div>
        <span class="legend-label">在场</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch, onUnmounted } from 'vue';

export default {
  name: 'TrafficFlowChart',
  props: {
    parkingDetail: {
      type: Object,
      default: null,
    },
  },
  setup(props) {
    const chartCanvas = ref(null);

    // 生成模拟数据
    const generateChartData = () => {
      const timeLabels = ['12:00', '15:00', '18:00', '21:00', '00:00', '03:00', '06:00'];

      return {
        labels: timeLabels,
        datasets: [
          {
            label: '进场',
            data: [400, 600, 1200, 800, 500, 300, 600],
            color: '#498ce9',
          },
          {
            label: '出场',
            data: [300, 500, 800, 1000, 600, 400, 500],
            color: '#deb630',
          },
          {
            label: '在场',
            data: [600, 800, 1000, 700, 500, 400, 700],
            color: '#02dd9e',
          },
        ],
      };
    };

    // 绘制折线图
    const drawChart = () => {
      if (!chartCanvas.value) return;

      const canvas = chartCanvas.value;
      const ctx = canvas.getContext('2d');

      // 设置画布尺寸
      const container = canvas.parentElement;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight - 40; // 减去图例高度

      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const data = generateChartData();
      const padding = { top: 20, right: 30, bottom: 40, left: 50 };
      const chartWidth = canvas.width - padding.left - padding.right;
      const chartHeight = canvas.height - padding.top - padding.bottom;

      // 找出最大值用于缩放
      const maxValue = Math.max(
        ...data.datasets.flatMap(dataset => dataset.data)
      );
      const yScale = chartHeight / (maxValue * 1.2); // 留出20%空间
      const xStep = chartWidth / (data.labels.length - 1);

      // 绘制网格线和Y轴标签
      ctx.strokeStyle = 'rgba(135, 198, 244, 0.2)';
      ctx.lineWidth = 1;
      ctx.fillStyle = '#87c6f4';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';

      const ySteps = 5;
      for (let i = 0; i <= ySteps; i++) {
        const y = padding.top + chartHeight - (chartHeight / ySteps) * i;
        const value = Math.round((maxValue * 1.2 / ySteps) * i);

        // 绘制网格线
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        // 绘制Y轴标签
        ctx.fillText(value.toString(), padding.left - 10, y + 4);
      }

      // 绘制X轴标签
      ctx.textAlign = 'center';
      data.labels.forEach((label, index) => {
        const x = padding.left + xStep * index;
        ctx.fillText(label, x, canvas.height - padding.bottom + 20);
      });

      // 绘制折线
      data.datasets.forEach(dataset => {
        ctx.strokeStyle = dataset.color;
        ctx.lineWidth = 2;
        ctx.beginPath();

        dataset.data.forEach((value, index) => {
          const x = padding.left + xStep * index;
          const y = padding.top + chartHeight - value * yScale;

          if (index === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });

        ctx.stroke();

        // 绘制数据点
        ctx.fillStyle = dataset.color;
        dataset.data.forEach((value, index) => {
          const x = padding.left + xStep * index;
          const y = padding.top + chartHeight - value * yScale;

          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    };

    onMounted(() => {
      drawChart();
      window.addEventListener('resize', drawChart);
    });

    onUnmounted(() => {
      window.removeEventListener('resize', drawChart);
    });

    watch(() => props.parkingDetail, () => {
      drawChart();
    });

    return {
      chartCanvas,
    };
  },
};
</script>

<style scoped>
.traffic-flow-chart {
  width: 100%;
  height: 100%;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  position: relative;
}

.chart-canvas {
  flex: 1;
  width: 100%;
}

.chart-legend {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  padding: 10px 0;
  margin-top: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-color {
  width: 16px;
  height: 3px;
  border-radius: 1px;
}

.legend-label {
  font-size: 12pt;
  color: #fff;
}
</style>
