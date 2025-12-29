<template>
  <div class="parking-behavior-chart">
    <div class="chart-content">
      <div class="chart-left">
        <div ref="chartRef" class="chart-container"></div>
      </div>
      <div class="chart-right">
        <div class="legend-item" v-for="item in legendItems" :key="item.name">
          <span class="legend-label">{{ item.name }}</span>
          <div class="legend-color" :style="{ backgroundColor: item.color }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, nextTick, watch, computed } from 'vue';
import * as echarts from 'echarts';

export default {
  name: 'ParkingBehaviorChart',
  props: {
    segments: {
      type: Array,
      default: () => [
        { label: '0-30分钟', value: 15, color: '#3b82f6' },
        { label: '31-60分钟', value: 25, color: '#06b6d4' },
        { label: '61-120分钟', value: 35, color: '#10b981' },
        { label: '120+分钟', value: 25, color: '#f97316' },
      ],
    },
  },
  setup(props) {
    const chartRef = ref(null);
    let chart = null;

    const defaultSegments = [
      { label: '0-30分钟', value: 15, color: '#3b82f6' },
      { label: '31-60分钟', value: 25, color: '#06b6d4' },
      { label: '61-120分钟', value: 35, color: '#10b981' },
      { label: '120+分钟', value: 25, color: '#f97316' },
    ];

    const toNumber = value => {
      if (value === undefined || value === null || value === '') return 0;
      if (typeof value === 'number') {
        return Number.isFinite(value) ? value : 0;
      }
      if (typeof value === 'string') {
        const cleaned = value.replace(/[^\d.\-]/g, '');
        if (!cleaned) return 0;
        const numeric = Number(cleaned);
        return Number.isFinite(numeric) ? numeric : 0;
      }
      const numeric = Number(value);
      return Number.isFinite(numeric) ? numeric : 0;
    };

    const normalizeSegments = segments => {
      const source = Array.isArray(segments) && segments.length > 0 ? segments : defaultSegments;
      return source.map((item, index) => {
        const base = defaultSegments[index] || defaultSegments[0];
        const label = item.label ?? item.name ?? item.title ?? base?.label ?? `分类${index + 1}`;
        const rawValue =
          item.value ?? item.count ?? item.number ?? item.total ?? item.percentage ?? 0;
        const numericValue = toNumber(rawValue);
        const color =
          item.color ?? base?.color ?? defaultSegments[index % defaultSegments.length].color;
        return {
          value: numericValue,
          name: label,
          itemStyle: {
            color,
          },
        };
      });
    };

    const chartSegments = ref(normalizeSegments(props.segments));
    const legendItems = computed(() =>
      chartSegments.value.map(segment => ({
        name: segment.name,
        color: segment.itemStyle?.color ?? '#ffffff',
      }))
    );

    const chartOption = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: 'rgba(64, 224, 255, 0.5)',
        borderWidth: 1,
        textStyle: {
          color: '#fff',
        },
        formatter: function (params) {
          return (
            '<div >' +
            params.seriesName +
            '</div>' +
            '<div >' +
            params.name +
            ': ' +
            params.value +
            ' (' +
            params.percent +
            '%)' +
            '</div>'
          );
        },
        position: function (point, params, dom, rect, size) {
          return [point[0] + 20, point[1]];
        },
        confine: false,
      },
      series: [
        {
          name: '停车时长分布',
          type: 'pie',
          radius: '65%',
          center: ['50%', '50%'],
          avoidLabelOverlap: false,
          minShowLabelAngle: 0,
          itemStyle: {
            borderRadius: 8,
            borderWidth: 0,
          },
          labelLayout: params => {

            const dyByIndex = {
              0: -15,
              1: -5,
              2: 10,
              3: -2,
              4: -10,

            };
            return {
              moveOverlap: 'shiftY',
              hideOverlap: false,
              dy: dyByIndex[params.dataIndex] ?? 0,
            };
          },
          label: {
            show: true,
            position: 'outside',
            color: '#fff',
            formatter: function (params) {
              const name = params.name;
              const percent = params.percent + '%';
              return name + '\n' + percent;
            },
            fontSize: 12,
            lineHeight: 14,
            align: 'left',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 13,
              fontWeight: '500',
            },
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(64, 224, 255, 0.5)',
            },
          },
          labelLine: {
            show: true,
            length: 8,
            length2: 6,
            lineStyle: {
              color: '#fff',
              width: 1,
            },
          },
          data: chartSegments.value,
        },
      ],
      media: [
        {
          query: {
            maxWidth: 1280,
          },
          option: {
            series: [
              {
                radius: '55%',
                label: {
                  fontSize: 10,
                  lineHeight: 12,
                },
              },
            ],
          },
        },
      ],
    };

    const updateChartSegments = segments => {
      chartSegments.value = normalizeSegments(segments);
      if (chart) {
        chart.setOption({
          series: [
            {
              data: chartSegments.value,
            },
          ],
        });
      }
    };

    watch(
      () => props.segments,
      newSegments => {
        updateChartSegments(newSegments);
      },
      { deep: true, immediate: true }
    );

    const initChart = () => {
      if (!chartRef.value) return;
      chart = echarts.init(chartRef.value);
      chart.setOption({
        ...chartOption,
        series: chartOption.series.map(series => ({
          ...series,
          data: chartSegments.value,
        })),
      });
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
      window.addEventListener('resize', handleResize);
    });

    onBeforeUnmount(() => {
      if (chart) {
        chart.dispose();
        chart = null;
      }
      window.removeEventListener('resize', handleResize);
    });

    return {
      chartRef,
      legendItems,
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
  width: 70%;
  height: 100%;
}

.chart-container {
  width: 100%;
  height: 100%;
}

.chart-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
  gap: 10px;
  width: 30%;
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
  font-size: 12pt;
  white-space: nowrap;
}

/* 笔记本等较小屏幕自适应缩小 */
/* @media (max-width: 1280px), (max-height: 900px) {
  .chart-container {
    min-height: 120px;
    min-width: 120px;
  }
  .chart-left {
    width: 75%;
  }
  .chart-right {
    width: 25%;
    gap: 4px;
    align-items: flex-end;
    justify-content: center;
  }
  .legend-item {
    gap: 4px;
    justify-content: flex-end;
    width: 100%;
  }
  .legend-color {
    width: 8px;
    height: 8px;
  }
  .legend-label {
    font-size: 10px;
  }
} */
</style>
