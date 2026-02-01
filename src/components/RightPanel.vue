<template>
  <div class="right-panel">
    <!-- 停车场详情模式：显示车位热力图和车流情况 -->
    <template v-if="parkingDetail">
      <!-- 车位热力图 -->
      <div class="stat-card">
        <div class="title-wrapper">
          <div class="title-content">
            <img :src="reli" alt="" />
            <div class="section-title first-title">车位热力图</div>
          </div>
          <img src="../assets/images/line.png" alt="title-left" class="title-left" />
        </div>
        <div class="stat-breakdown">
          <ParkingHeatmap :parkingDetail="parkingDetail" />
        </div>
      </div>

      <!-- 车流情况 -->
      <div class="stat-card stat-card-large">
        <div class="title-wrapper">
          <div class="title-content">
            <img :src="shichang" alt="" />
            <div class="section-title first-title">车流情况</div>
          </div>
          <img src="../assets/images/line.png" alt="title-left" class="title-left" />
        </div>
        <div class="chart-wrapper">
          <TrafficFlowChart :parkingDetail="parkingDetail" />
        </div>
      </div>
    </template>

    <!-- 默认模式：显示原有的车位使用情况等 -->
    <template v-else>
      <!-- 车位热力图（默认模式不显示内容） -->
      <div class="stat-card">
        <div class="title-wrapper">
          <div class="title-content">
            <img :src="reli" alt="" />
            <div class="section-title first-title">车位热力图</div>
          </div>
          <img src="../assets/images/line.png" alt="title-left" class="title-left" />
        </div>
        <div class="stat-breakdown">
        </div>
      </div>

      <div class="stat-card">
      <div class="title-wrapper">
        <div class="title-content">
          <img :src="shiyon" alt="" />

          <div class="section-title first-title">车位使用情况</div>
        </div>
        <img src="../assets/images/line.png" alt="title-left" class="title-left" />
      </div>
      <div class="stat-header">
        <div class="title-content">
          <img :src="erji" alt="" />

          <div class="section-title">停车场使用情况</div>
        </div>
      </div>

      <div class="status-list">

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
        <div class="title-content">
          <img :src="erji" alt="" />

          <div class="section-title">停车位使用情况</div>
        </div>
      </div>
      <div class="stat-breakdown">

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
          <div class="title-content">
            <img :src="shichang" alt="" />

            <div class="section-title first-title">泊车位平均时长</div>
          </div>
          <img src="../assets/images/line.png" alt="title-left" class="title-left" />
        </div>
        <div class="chart-wrapper">

          <ParkingBehaviorChart :segments="durationSegments" />
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import ParkingBehaviorChart from './ParkingBehaviorChart.vue';
import ParkingHeatmap from './ParkingHeatmap.vue';
import TrafficFlowChart from './TrafficFlowChart.vue';
import redius1 from '../assets/images/1.png';
import redius2 from '../assets/images/2.png';
import redius3 from '../assets/images/3.png';
import redius4 from '../assets/images/4.png';
import busy from '../assets/images/busy.png';
import normal from '../assets/images/normal.png';
import free from '../assets/images/free.png';
import parking1 from '../assets/images/parking1.png';
import parking2 from '../assets/images/parking2.png';
import parking3 from '../assets/images/parking3.png';
import parking4 from '../assets/images/parking4.png';
import reli from '../assets/images/2k/reli2.png';
import shichang from '../assets/images/2k/shichang2.png';
import shiyon from '../assets/images/2k/shiyon2.png';
import erji from '../assets/images/2k/erji2.png';
import { getSpaceUsage, getLotUsage, getAvgDuration } from '../api/bigscreen';
export default {
  name: 'RightPanel',
  components: {
    ParkingBehaviorChart,
    ParkingHeatmap,
    TrafficFlowChart,
  },
  props: {
    selectedDeptId: {
      type: [Number, String],
      default: null,
    },
    parkingDetail: {
      type: Object,
      default: null,
    },
  },
  setup(props) {
    const parkingLotsRedius = ref([
      { type: 'residential', icon: redius1, value: 73 },
      { type: 'commercial', icon: redius2, value: 9 },
      { type: 'roadside', icon: redius3, value: 5 },
      { type: 'unit', icon: redius4, value: 4 },
    ]);
    // 热力图数据

    const legendItems = ref([
      { type: 'residential', icon: '🏠', label: '小区停车' },
      { type: 'commercial', icon: 'P', label: '商业停车' },
      { type: 'roadside', icon: 'A', label: '道路停车' },
      { type: 'unit', icon: '🏢', label: '单位停车' },
    ]);

    // 停车场使用情况
    const parkingLotStatus = ref([
      {
        type: 'busy',
        icon: busy,
        label: '繁忙',
        value: 4,
        class: 'status-busy',
      },
      {
        type: 'normal',
        icon: normal,
        label: '正常',
        value: 13,
        class: 'status-normal',
      },
      {
        type: 'vacant',
        icon: free,
        label: '空闲',
        value: 12,
        class: 'status-vacant',
      },
    ]);

    const normalizeSpaceUsage = data => {
      if (!data) return;
      const busyCount =
        data.busy ?? data.busyCount ?? data.busyLots ?? data.busyNum ?? data.busyNumber;
      const normalCount =
        data.normal ?? data.normalCount ?? data.normalLots ?? data.normalNum ?? data.normalNumber;
      const freeCount =
        data.free ??
        data.idle ??
        data.freeCount ??
        data.freeLots ??
        data.freeNum ??
        data.freeNumber;

      if (busyCount !== undefined || normalCount !== undefined || freeCount !== undefined) {
        parkingLotStatus.value = [
          { type: 'busy', icon: busy, label: '繁忙', value: busyCount ?? 0, class: 'status-busy' },
          {
            type: 'normal',
            icon: normal,
            label: '正常',
            value: normalCount ?? 0,
            class: 'status-normal',
          },
          {
            type: 'vacant',
            icon: free,
            label: '空闲',
            value: freeCount ?? 0,
            class: 'status-vacant',
          },
        ];
      } else if (Array.isArray(data)) {
        parkingLotStatus.value = data.map(item => ({
          type: item.type ?? item.status ?? item.label ?? '',
          icon:
            item.icon === 'busy'
              ? busy
              : item.icon === 'normal'
                ? normal
                : item.icon === 'free'
                  ? free
                  : item.icon ?? normal,
          label: item.label ?? item.statusLabel ?? item.type ?? '',
          value: item.value ?? item.count ?? item.number ?? 0,
          class: item.class ?? `status-${item.type ?? 'normal'}`,
        }));
      }
    };

    const buildParams = () =>
      props.selectedDeptId != null && props.selectedDeptId !== ''
        ? { deptId: props.selectedDeptId }
        : undefined;

    const fetchSpaceUsage = async () => {
      try {
        const res = await getSpaceUsage(buildParams());
        console.log('getSpaceUsage 响应:', res);
        if (res && res.code === 200) {
          normalizeSpaceUsage(res.data);
        } else {
          console.warn('车位使用情况数据异常:', res);
        }
      } catch (error) {
        console.error('获取车位使用情况失败:', error);
      }
    };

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

    const formatNumber = value => {
      const numeric = toNumber(value);
      return numeric.toLocaleString('zh-CN');
    };

    const formatPercent = value => {
      if (value === undefined || value === null || value === '') return '0%';
      if (typeof value === 'string' && value.includes('%')) {
        return value;
      }
      const numeric = toNumber(value);
      if (numeric <= 1 && numeric >= 0) {
        const percent = numeric * 100;
        return Number.isInteger(percent) ? `${percent}%` : `${percent.toFixed(1)}%`;
      }
      return Number.isInteger(numeric) ? `${numeric}%` : `${numeric.toFixed(1)}%`;
    };

    const metricTemplates = [
      { key: 'vehicles', icon: parking1, label: '在场车辆数 ' },
      { key: 'congestion', icon: parking2, label: '车辆紧张指数' },
      { key: 'occupied', icon: parking3, label: '泊车位占用数' },
      { key: 'utilization', icon: parking4, label: '泊车位使用率' },
    ];

    const percentMetricKeys = new Set(['congestion', 'utilization']);

    const parkingSpaceMetrics = ref(
      metricTemplates.map(item => ({
        type: item.key,
        icon: item.icon,
        label: item.label,
        value: percentMetricKeys.has(item.key) ? '0%' : '0',
      }))
    );

    const normalizeMetricKey = value =>
      value
        ?.toString()
        .replace(/[\s_%（）()]/g, '')
        .toLowerCase() ?? '';

    const metricKeyHints = {
      vehicles: [
        'vehicles',
        'vehicle',
        '在场车辆数',
        '车辆数',
        '车辆',
        'current',
        'inpark',
        'totalvehicles',
      ],
      congestion: [
        'congestion',
        'tension',
        '紧张指数',
        '紧张',
        '车辆紧张',
        'vehicleindex',
        'tensionrate',
      ],
      occupied: [
        'occupied',
        'used',
        '占用数',
        '占用',
        '占用量',
        'usedspaces',
        'takeup',
        'usedtotal',
      ],
      utilization: ['utilization', 'usage', '使用率', '使用', '利用率', 'occupancyrate', 'rate'],
    };

    const matchMetricKey = rawKey => {
      const normalized = normalizeMetricKey(rawKey);
      if (!normalized) return null;
      return (
        Object.entries(metricKeyHints).find(([, hints]) =>
          hints.some(h => normalized.includes(normalizeMetricKey(h)))
        )?.[0] ?? null
      );
    };

    const applyMetricValues = valuesMap => {
      parkingSpaceMetrics.value = metricTemplates.map(template => {
        const rawValue =
          valuesMap[template.key] ??
          valuesMap[template.label] ??
          valuesMap[normalizeMetricKey(template.label)] ??
          0;
        return {
          type: template.key,
          icon: template.icon,
          label: template.label,
          value: percentMetricKeys.has(template.key)
            ? formatPercent(rawValue)
            : formatNumber(rawValue),
        };
      });
    };

    const normalizeLotUsage = data => {
      if (!data) return;
      const valueMap = {};

      const assignValue = (key, value) => {
        valueMap[key] = toNumber(value);
      };

      const processEntry = (labelOrKey, value, index = 0) => {
        const keyFromLabel = matchMetricKey(labelOrKey);
        const template =
          metricTemplates.find(item => item.key === keyFromLabel) ?? metricTemplates[index] ?? null;
        if (!template) return;
        assignValue(template.key, value);
      };

      const extractValue = item =>
        item?.value ?? item?.count ?? item?.number ?? item?.total ?? item?.amount ?? item?.rate;

      if (Array.isArray(data)) {
        data.forEach((item, index) => {
          const label = item?.label ?? item?.name ?? item?.title ?? item?.type ?? `metric${index}`;
          processEntry(label, extractValue(item), index);
        });
      } else if (Array.isArray(data?.records)) {
        normalizeLotUsage(data.records);
        return;
      } else if (Array.isArray(data?.list)) {
        normalizeLotUsage(data.list);
        return;
      } else if (Array.isArray(data?.items)) {
        normalizeLotUsage(data.items);
        return;
      } else if (
        Array.isArray(data?.labels) &&
        Array.isArray(data?.values) &&
        data.labels.length === data.values.length
      ) {
        data.labels.forEach((label, index) => {
          processEntry(label, data.values[index], index);
        });
      } else if (typeof data === 'object') {
        Object.entries(data).forEach(([key, value], index) => {
          if (value && typeof value === 'object' && !Array.isArray(value)) {
            const label = value.label ?? value.name ?? key;
            processEntry(label, extractValue(value), index);
          } else {
            processEntry(key, value, index);
          }
        });
      }

      applyMetricValues(valueMap);
    };

    const fetchLotUsage = async () => {
      try {
        const res = await getLotUsage(buildParams());
        console.log('getLotUsage 响应:', res);
        if (res && res.code === 200) {
          normalizeLotUsage(res.data);
        } else {
          console.warn('停车位使用情况指标数据异常:', res);
        }
      } catch (error) {
        console.error('获取停车位使用情况指标失败:', error);
      }
    };

    const durationTemplates = [
      {
        key: '0-1h',
        label: '0-1小时',
        color: '#498ce9',
        aliases: [
          { match: '0-1h', display: '0-1小时' },
          { match: '0至1h', display: '0-1小时' },
          { match: '0~1h', display: '0-1小时' },
          { match: '0_1h', display: '0-1小时' },
          { match: '0-1hour', display: '0-1小时' },
          { match: '0-1小时', display: '0-1小时' },
          { match: '小于1小时', display: '小于1小时' },
        ],
      },
      {
        key: '1-3h',
        label: '1-3小时',
        color: '#05e4e8',
        aliases: [
          { match: '1-3h', display: '1-3小时' },
          { match: '1至3h', display: '1-3小时' },
          { match: '1~3h', display: '1-3小时' },
          { match: '1_3h', display: '1-3小时' },
          { match: '1-3小时', display: '1-3小时' },
        ],
      },
      {
        key: '3-6h',
        label: '3-6小时',
        color: '#02dd9e',
        aliases: [
          { match: '3-6h', display: '3-6小时' },
          { match: '3至6h', display: '3-6小时' },
          { match: '3~6h', display: '3-6小时' },
          { match: '3_6h', display: '3-6小时' },
          { match: '3-6小时', display: '3-6小时' },
        ],
      },
      {
        key: '6-12h',
        label: '6-12小时',
        color: '#deb630',
        aliases: [
          { match: '6-12h', display: '6-12小时' },
          { match: '6至12h', display: '6-12小时' },
          { match: '6~12h', display: '6-12小时' },
          { match: '6_12h', display: '6-12小时' },
          { match: '6-12小时', display: '6-12小时' },
        ],
      },
      {
        key: '12h+',
        label: '12小时以上',
        color: '#e07f40',
        aliases: [
          { match: '12h+', display: '12小时以上' },
          { match: '12小时以上', display: '12小时以上' },
          { match: '超过12小时', display: '超过12小时' },
          { match: '大于12小时', display: '大于12小时' },
          { match: '12+', display: '12小时以上' },
        ],
      },
    ];

    const durationLabelOverrides = ref({});

    const durationSegments = ref(
      durationTemplates.slice(0, 5).map(item => ({
        label: item.label,
        value: 0,
        color: item.color,
      }))
    );

    const durationLegend = ref(
      durationTemplates.slice(0, 5).map(item => ({
        label: item.label,
        value: '0%',
        color: item.color,
      }))
    );

    const normalizeDurationKey = value =>
      value
        ?.toString()
        .trim()
        .toLowerCase()
        .replace(/[：:]/g, ':')
        .replace(/[～~至to_]/g, '-')
        .replace(/\s/g, '');

    const matchDurationKey = rawKey => {
      const normalized = normalizeDurationKey(rawKey);
      if (!normalized) return null;

      for (const template of durationTemplates) {
        for (const alias of template.aliases ?? []) {
          if (normalizeDurationKey(alias.match) === normalized) {
            return {
              key: template.key,
              label: alias.display ?? template.label,
            };
          }
        }
      }

      return null;
    };

    const applyDurationValues = valuesMap => {
      const segments = durationTemplates
        .filter(template => valuesMap[template.key] !== undefined)
        .map(template => ({
          label: durationLabelOverrides.value[template.key] ?? template.label,
          value: valuesMap[template.key],
          color: template.color,
        }));

      if (segments.length === 0) {
        durationSegments.value = durationTemplates.slice(0, 5).map(template => ({
          label: template.label,
          value: 0,
          color: template.color,
        }));
        durationLegend.value = durationSegments.value.map(item => ({
          label: item.label,
          value: '0%',
          color: item.color,
        }));
        return;
      }

      durationSegments.value = segments;

      const total = segments.reduce(
        (sum, item) => sum + (Number.isFinite(item.value) ? item.value : 0),
        0
      );
      durationLegend.value = segments.map(segment => ({
        label: segment.label,
        value: total > 0 ? `${((segment.value / total) * 100).toFixed(1)}%` : '0%',
        color: segment.color,
      }));
    };

    const normalizeAvgDuration = data => {
      if (!data) return;
      durationLabelOverrides.value = {};
      const valueMap = {};

      const assignValue = (key, value, displayLabel) => {
        const numeric = toNumber(value);
        valueMap[key] = (valueMap[key] ?? 0) + numeric;
        if (displayLabel) {
          durationLabelOverrides.value[key] = displayLabel;
        }
      };

      const processEntry = (labelOrKey, value, index = 0) => {
        const match = matchDurationKey(labelOrKey);
        const template =
          durationTemplates.find(item => item.key === match?.key) ??
          durationTemplates.find(
            item => normalizeDurationKey(item.label) === normalizeDurationKey(labelOrKey)
          ) ??
          durationTemplates[index] ??
          null;
        if (!template) return;
        const displayLabel =
          match?.label ??
          (typeof labelOrKey === 'string' && labelOrKey.trim() !== ''
            ? labelOrKey
            : template.label);
        assignValue(template.key, value, displayLabel);
      };

      const extractValue = item => {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          return (
            item.value ??
            item.count ??
            item.number ??
            item.total ??
            item.amount ??
            item.percentage ??
            item.percent ??
            item.minutes ??
            item.minute ??
            0
          );
        }
        return item;
      };

      const handleArray = arr => {
        arr.forEach((item, index) => {
          const label = item?.label ?? item?.name ?? item?.title ?? item?.type ?? `segment${index}`;
          processEntry(label, extractValue(item), index);
        });
      };

      const handleObject = obj => {
        Object.entries(obj).forEach(([key, value], index) => {
          processEntry(key, extractValue(value), index);
        });
      };

      if (Array.isArray(data)) {
        handleArray(data);
      } else if (typeof data === 'object') {
        if (Array.isArray(data.records)) {
          handleArray(data.records);
        }
        if (Array.isArray(data.list)) {
          handleArray(data.list);
        }
        if (Array.isArray(data.items)) {
          handleArray(data.items);
        }
        if (
          Array.isArray(data.labels) &&
          Array.isArray(data.values) &&
          data.labels.length === data.values.length
        ) {
          data.labels.forEach((label, index) => {
            processEntry(label, data.values[index], index);
          });
        }
        if (data.buckets && typeof data.buckets === 'object') {
          handleObject(data.buckets);
        }
        Object.entries(data).forEach(([key, value], index) => {
          if (key === 'buckets' || key === 'avgMinutes7d' || key === 'avgMinutes') return;
          if (value && typeof value === 'object' && !Array.isArray(value)) {
            const label = value.label ?? value.name ?? key;
            processEntry(label, extractValue(value), index);
          } else {
            processEntry(key, value, index);
          }
        });
      }

      applyDurationValues(valueMap);
    };

    const fetchAvgDuration = async () => {
      try {
        const res = await getAvgDuration(buildParams());
        console.log('getAvgDuration 响应:', res);
        if (res && res.code === 200) {
          normalizeAvgDuration(res.data);
        } else {
          console.warn('平均时长数据异常:', res);
        }
      } catch (error) {
        console.error('获取平均时长数据失败:', error);
      }
    };

    onMounted(() => {
      fetchSpaceUsage();
      fetchLotUsage();
      fetchAvgDuration();
    });

    watch(
      () => props.selectedDeptId,
      () => {
        fetchSpaceUsage();
        fetchLotUsage();
        fetchAvgDuration();
      }
    );

    return {
      // heatmapData,
      legendItems,
      parkingLotStatus,
      parkingSpaceMetrics,
      durationSegments,
      parkingLotsRedius,
      durationLegend,
      reli,
      shichang,
      shiyon,
      erji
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
  gap: 10px;
}

/* 图标 */
.breakdown-icon,
.status-icon {
  width: 40px;
  height: 40px;
}

.status-list {
  flex: 1 1 auto;
  display: flex;
  justify-content: space-around;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98%);
  border: 1px solid;
  border-image-source: linear-gradient(180deg,
      rgba(135, 198, 244, 0.2) 0%,
      rgba(135, 198, 244, 0.7) 100%);
  border-image-slice: 1;
  overflow: hidden;

}

.chart-wrapper,
.stat-breakdown {
  flex: 1 1 auto;
  /* 占满剩余空间 */
  min-height: 180px;
  /* 保证可见 */
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98%);
  border: 1px solid;
  border-image-source: linear-gradient(180deg,
      rgba(135, 198, 244, 0.2) 0%,
      rgba(135, 198, 244, 0.7) 100%);
  border-image-slice: 1;
  overflow: hidden;
}

.title-content {
  display: flex;
  align-items: center;
}

.title-content img {
  height: 28px;


}

.chart-wrapper {
  flex: 1 1 auto;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  position: relative;
}

.stat-breakdown {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  min-height: 180px;
  flex: 1 1 auto;
}

.stat-card {
  flex: 1 1 auto;
  /* 可以收缩，但有最小高度 */

  /* 保证图表或内容可见 */
  display: flex;
  flex-direction: column;




  overflow: hidden;
  /* 防止内容溢出 */
}

/* 大卡片，比如泊车位平均时长 */
.stat-card-large {
  flex: 1.6 1 0;
  /* 占比更大 */
  min-height: 300px;
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 10px 0;
  flex-shrink: 0;
  /* 头部区域不收缩 */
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
  flex-shrink: 0;
  /* 标题区域不收缩 */
  margin-bottom: 10px;
}

.right-panel {
  width: 20%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  /* 卡片间距 */
  overflow-y: auto;
  /* 内容过多可滚动 */
  margin-right: 10px;
  height: 100%;
  position: relative;
  padding-bottom: 10px;
}

.section-title {
  background: linear-gradient(180deg, #fafcfd 29.64%, #c3cdd5 72.75%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-fill-color: transparent;
  text-shadow: 0 4px 8px rgba(120, 196, 254, .5);
  font-family: 'PangMenZhengDao1', system-ui;
  font-size: 22px;
}

.first-title {
  font-size: 26px !important;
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



.status-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.title-left {
  width: 100%;
  position: absolute;
  bottom: -5px;
  left: 0;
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

.status-label,
.breakdown-label {
  font-size: 14pt;
  color: #ffffff;
}

.status-value {
  font-size:22px;
font-family: "PangMenZhengDao1", system-ui;
  color: #ffffffff;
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
  background: conic-gradient(#ff4444 0deg 36deg,
      #ffaa44 36deg 108deg,
      #44ff44 108deg 216deg,
      #4444ff 216deg 306deg,
      #aa44ff 306deg 360deg);
  position: relative;
}

.donut-chart::before {
  content: '';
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
