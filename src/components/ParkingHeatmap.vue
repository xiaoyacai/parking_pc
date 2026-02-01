<template>
  <div class="heatmap-container">
    <!-- 热力图画布 -->
    <canvas ref="heatmapCanvas" class="heatmap-canvas"></canvas>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';

export default {
  name: 'ParkingHeatmap',
  props: {
    parkingDetail: {
      type: Object,
      default: null,
    },
  },
  setup(props) {
    const heatmapCanvas = ref(null);

    // 生成热力图数据（模拟数据，实际应从 API 获取）
    const generateHeatmapData = () => {
      const data = [];
      const rows = 8;
      const cols = 15;

      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          // 生成随机热力值 0-1
          const value = Math.random();
          data.push({
            x: j,
            y: i,
            value: value,
          });
        }
      }

      return data;
    };

    // 根据热力值获取颜色（简化为3种颜色）
    const getHeatColor = (value) => {
      // 简化颜色映射：绿色(空闲) -> 黄色(一般) -> 红色(拥挤)
      if (value < 0.33) {
        // 绿色 - 空闲
        return 'rgba(64, 115, 93, 0.85)';
      } else if (value < 0.66) {
        // 黄色 - 一般
        return 'rgba(226, 129, 64, 0.85)';
      } else {
        // 红色 - 拥挤
        return 'rgba(163, 59, 13, 0.85)';
      }
    };

    // 绘制热力图
    const drawHeatmap = () => {
      if (!heatmapCanvas.value) return;

      const canvas = heatmapCanvas.value;
      const ctx = canvas.getContext('2d');

      // 设置画布尺寸
      const container = canvas.parentElement;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;

      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 获取热力图数据
      // const data = generateHeatmapData();

      // 计算每个格子的大小
      // const cols = 15;
      // const rows = 8;
      // const cellWidth = canvas.width / cols;
      // const cellHeight = canvas.height / rows;

      // 绘制热力图格子 - 已删除色彩块
      // data.forEach(point => {
      //   const x = point.x * cellWidth;
      //   const y = point.y * cellHeight;
      //   const color = getHeatColor(point.value);

      //   ctx.fillStyle = color;
      //   ctx.fillRect(x, y, cellWidth, cellHeight);
      // });
    };

    // 组件挂载后绘制
    onMounted(() => {
      drawHeatmap();

      // 监听窗口大小变化
      window.addEventListener('resize', drawHeatmap);
    });

    // 监听 props 变化重新绘制
    watch(() => props.parkingDetail, () => {
      drawHeatmap();
    });

    return {
      heatmapCanvas,
    };
  },
};
</script>

<style scoped>
.heatmap-container {
  width: 100%;
  height: 100%;
  min-height: 200px;
  position: relative;
  background: rgba(10, 20, 40, 0.3);
  border-radius: 4px;
  overflow: hidden;
}

.heatmap-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
