<template>
  <div class="left-panel">
    <!-- 泊车位详情视图 -->
    <template v-if="parkingDetail">
      <div class="parking-detail-view">
        <div class="detail-title">
          <div class="title-content">
            <img :src="jiedao" alt="" />
            <div class="section-title first-title">泊车位信息</div>
          </div>
          <img
            src="../assets/images/line.png"
            alt="title-left"
            class="title-left"
          />
        </div>

        <div class="detail-top">
          <div class="circle-card">
            <div class="circle-outer">
              <div class="circle-inner">
                <div class="circle-number">{{ totalSpaces }}</div>
                <div class="circle-label">总泊车位</div>
              </div>
            </div>
          </div>
          <div class="free-card">
            <div class="free-label">空闲泊车位</div>
            <div class="free-value">{{ freeSpaces }}</div>
          </div>
        </div>

        <div class="gauge-column">
          <div class="gauge-card">
            <div class="gauge-circle-wrapper">
              <div class="gauge-circle" :style="usageGaugeStyle">
                <div class="gauge-circle-inner">
                  <div class="gauge-percent">{{ usagePercent }}%</div>
                </div>
              </div>
            </div>
            <div class="gauge-text">
              <div class="gauge-label">泊车位使用率</div>
              <div class="gauge-number">{{ usagePercent }}%</div>
            </div>
          </div>
          <div class="gauge-card">
            <div class="gauge-circle-wrapper">
              <div class="gauge-circle warning" :style="congestionGaugeStyle">
                <div class="gauge-circle-inner">
                  <div class="gauge-percent">{{ usagePercent }}%</div>
                </div>
              </div>
            </div>
            <div class="gauge-text">
              <div class="gauge-label">车位紧张指数</div>
              <div class="gauge-number warning">{{ usagePercent }}%</div>
            </div>
          </div>
        </div>

        <div class="stat-list">
          <div class="stat-row" v-for="idx in 3" :key="idx">
            <div class="stat-row-label">在场车辆数</div>
            <div class="stat-row-value">{{ usedSpaces }} 辆</div>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="title-top">
        <div class="title-content">
          <img :src="jiedao" alt="" />
          <div class="section-title first-title">街道停车数据统计</div>
        </div>
        <img
          src="../assets/images/line.png"
          alt="title-left"
          class="title-left"
        />
      </div>
      <!-- 公共停车场总数 -->
      <div class="stat-card">
        <div class="stat-header">
          <div class="title-content">
            <img :src="erji" alt="" />
            <div class="section-title">公共停车场总数</div>
          </div>
          <div class="stat-value">{{ parkingLots.total }}</div>
        </div>
        <div class="stat-breakdown">
          <div
            class="breakdown-item"
            v-for="item in parkingLots.breakdown"
            :key="item.type"
          >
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
          <div class="title-content">
            <img :src="erji" alt="" />
            <div class="section-title">公共泊车位总数</div>
          </div>
          <div class="stat-value">{{ parkingSpaces.total }}</div>
        </div>

        <div class="stat-breakdown">
          <div
            class="breakdown-item"
            v-for="item in parkingSpaces.breakdown"
            :key="item.type"
          >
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
          <div class="title-content">
            <img :src="ganzhi" alt="" />

            <div class="section-title first-title">智慧停车感知设备</div>
            <img
              src="../assets/images/line.png"
              alt="title-left"
              class="title-left"
            />
          </div>
        </div>
        <div class="stat-breakdown gap">
          <div
            class="breakdown-item2"
            :class="{ 'breakdown-item-full-width': item.type === 'sensors' }"
            v-for="item in devices.breakdown"
            :key="item.type"
          >
            <img :src="item.icon" alt="park" class="breakdown-icon2" />
            <div
              :class="[item.type === 'sensors' ? 'breakdown-item-content' : '']"
            >
              <p class="breakdown-label">{{ item.label }}</p>
              <p class="breakdown-value2">{{ item.value }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 实时监控画面 -->
      <div class="stat-card chart-card">
        <div class="title-wrapper">
          <div class="section-header">
            <div class="title-content">
              <img :src="xingzhuang" alt="" />

              <div class="section-title first-title">实时进出车辆统计</div>
            </div>
            <div class="chart-info">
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
          <img
            src="../assets/images/line.png"
            alt="title-left"
            class="title-left"
          />
        </div>

        <div class="chart-container">
          <div ref="chartRef" class="chart-area"></div>
        </div>
      </div>
    </template>

  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from "vue";
import * as echarts from "echarts";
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
import jiedao from "../assets/images/2k/jiedao2.png";
import erji from "../assets/images/2k/erji2.png";
import ganzhi from "../assets/images/2k/ganzhi2.png";

import xingzhuang from "../assets/images/2k/xingzhuang2.png";
import {
  getDashboardData,
  getDeviceSummary,
  getRealtime,
} from "../api/bigscreen";
export default {
  name: "LeftPanel",
  props: {
    selectedDeptId: {
      type: [Number, String],
      default: null,
    },
    residentialSpaceCount: {
      type: Number,
      default: 0,
    },
    parkingDetail: {
      type: Object,
      default: null,
    },
  },
  setup(props, { emit }) {
    // 泊车位详情相关
    const exitParkingDetail = () => {
      emit("exit-parking-detail");
      console.log("[LeftPanel] 用户返回，清除泊车位详情");
    };

    const detail = computed(() => props.parkingDetail || {});
    const totalSpaces = computed(() => Number(detail.value.totalSpaces) || 0);
    const usedSpaces = computed(() => Number(detail.value.usedSpaces) || 0);
    const freeSpaces = computed(() => {
      // 优先使用 payload 中的 freeSpaces 字段
      if (detail.value.freeSpaces !== undefined && detail.value.freeSpaces !== null) {
        return Number(detail.value.freeSpaces) || 0;
      }
      // 否则通过计算得出
      return Math.max(totalSpaces.value - usedSpaces.value, 0);
    });
    const usagePercent = computed(() => {
      const val = Number(detail.value.usageRate);
      if (!Number.isFinite(val)) return 0;
      return Math.min(100, Math.max(0, Math.round(val)));
    });

    const buildGaugeStyle = (percent, color, trail) => ({
      background: `conic-gradient(${color} ${percent}%, ${trail} 0)`,
    });

    const usageGaugeStyle = computed(() =>
      buildGaugeStyle(usagePercent.value, "#3cdace", "rgba(60, 218, 206, 0.2)"),
    );
    const congestionGaugeStyle = computed(() =>
      buildGaugeStyle(usagePercent.value, "#f6a04d", "rgba(246, 160, 77, 0.2)"),
    );

    // 固定数据：停车场数量
    const FIXED_COMMERCIAL_LOTS = 10;
    const FIXED_ROADSIDE_LOTS = 5;
    const FIXED_UNIT_LOTS = 4;

    // 小区停车场数量（动态获取）
    const residentialLotsCount = ref(0);

    // 使用 computed 计算停车场数据
    const parkingLots = computed(() => {
      const residential = residentialLotsCount.value;
      const commercial = FIXED_COMMERCIAL_LOTS;
      const roadside = FIXED_ROADSIDE_LOTS;
      const unit = FIXED_UNIT_LOTS;
      const total = residential + commercial + roadside + unit;

      return {
        total,
        breakdown: [
          {
            type: "residential",
            icon: park2,
            label: "小区停车场",
            value: residential,
          },
          {
            type: "commercial",
            icon: park3,
            label: "商业停车场",
            value: commercial,
          },
          {
            type: "roadside",
            icon: park4,
            label: "道路停车场",
            value: roadside,
          },
          { type: "unit", icon: park5, label: "单位停车场", value: unit },
        ],
      };
    });

    const parkingLotsRedius = computed(() => [
      {
        type: "residential",
        icon: redius1,
        value: parkingLots.value.breakdown[0].value,
      },
      {
        type: "commercial",
        icon: redius2,
        value: parkingLots.value.breakdown[1].value,
      },
      {
        type: "roadside",
        icon: redius3,
        value: parkingLots.value.breakdown[2].value,
      },
      {
        type: "unit",
        icon: redius4,
        value: parkingLots.value.breakdown[3].value,
      },
    ]);

    // 固定数据：商业、道路、单位泊车位
    const FIXED_COMMERCIAL_SPACES = 1929;
    const FIXED_ROADSIDE_SPACES = 558;
    const FIXED_UNIT_SPACES = 450;

    // 使用 computed 计算泊车位数据
    const parkingSpaces = computed(() => {
      const residential = props.residentialSpaceCount || 0;
      const commercial = FIXED_COMMERCIAL_SPACES;
      const roadside = FIXED_ROADSIDE_SPACES;
      const unit = FIXED_UNIT_SPACES;
      const total = residential + commercial + roadside + unit;

      return {
        total,
        breakdown: [
          {
            type: "residential",
            icon: park1,
            label: "小区泊车位",
            value: residential,
          },
          {
            type: "commercial",
            icon: park6,
            label: "商业泊车位",
            value: commercial,
          },
          {
            type: "roadside",
            icon: park7,
            label: "道路泊车位",
            value: roadside,
          },
          { type: "unit", icon: park8, label: "单位泊车位", value: unit },
        ],
      };
    });

    const devices = ref({
      total: 0,
      breakdown: [
        { type: "gates", icon: park9, label: "车辆道闸", value: 0 },
        { type: "cameras", icon: park10, label: "视频监控", value: 0 },
        { type: "sensors", icon: park11, label: "地磁传感器", value: 0 },
      ],
    });

    const parseApiResponse = (raw) => {
      if (raw == null) return null;
      if (typeof raw === "string") {
        const trimmed = raw.trim();
        if (!trimmed) return null;
        let candidate = trimmed;
        let separatorIndex = trimmed.indexOf("}{");
        if (separatorIndex === -1) {
          separatorIndex = trimmed.indexOf("}\n{");
        }
        if (separatorIndex !== -1) {
          candidate = trimmed.slice(0, separatorIndex + 1);
        }
        try {
          return JSON.parse(candidate);
        } catch (error) {
          console.warn("接口响应解析失败:", error, candidate);
          return null;
        }
      }
      return raw;
    };

    const normalizeKey = (value) =>
      value
        ?.toString()
        .replace(/\s+/g, "")
        .replace(/停车场|泊车位|停车位|场|数|数量|总数/g, "")
        .toLowerCase() ?? "";

    const updateBreakdownValues = (
      list,
      breakdownMap,
      radiusList,
      aliasMap,
    ) => {
      if (!Array.isArray(list)) return;
      const normalizedMap = {};
      Object.entries(breakdownMap || {}).forEach(([key, val]) => {
        if (key == null) return;
        const mappedKey =
          aliasMap?.[key] ?? aliasMap?.[normalizeKey(key)] ?? key;
        const normalized = normalizeKey(mappedKey);
        normalizedMap[normalized] = Number(val) || 0;
      });

      list.forEach((item) => {
        const candidates = [
          item.label,
          item.type,
          item.label?.replace(/停车场|泊车位|停车位/g, ""),
        ];
        let value = 0;
        for (const candidate of candidates) {
          const normalized = normalizeKey(candidate);
          if (Object.prototype.hasOwnProperty.call(normalizedMap, normalized)) {
            value = normalizedMap[normalized];
            break;
          }
        }
        item.value = value;
        if (radiusList) {
          const target = radiusList.find((r) => r.type === item.type);
          if (target) {
            target.value = value;
          }
        }
      });
    };

    const extractSummary = (data) => {
      if (!data || typeof data !== "object") {
        return { total: 0, breakdown: {} };
      }

      const convertArrayToMap = (array) => {
        const map = {};
        array.forEach((entry) => {
          if (!entry) return;
          const key =
            entry.label ??
            entry.name ??
            entry.title ??
            entry.type ??
            entry.category ??
            entry.key;
          if (key == null) return;
          const value =
            entry.value ??
            entry.count ??
            entry.number ??
            entry.total ??
            entry.amount ??
            entry.quantity ??
            0;
          map[key] = value;
        });
        return map;
      };

      let total = 0;
      let breakdown = {};

      if (typeof data.total !== "undefined") {
        total = Number(data.total) || 0;
      }

      if (data.breakdown && typeof data.breakdown === "object") {
        breakdown = Array.isArray(data.breakdown)
          ? convertArrayToMap(data.breakdown)
          : data.breakdown;
      } else if (data.byType && typeof data.byType === "object") {
        breakdown = data.byType;
      } else if (Array.isArray(data.records)) {
        breakdown = convertArrayToMap(data.records);
      } else if (Array.isArray(data.list)) {
        breakdown = convertArrayToMap(data.list);
      } else if (Array.isArray(data.items)) {
        breakdown = convertArrayToMap(data.items);
      } else if (Array.isArray(data)) {
        breakdown = convertArrayToMap(data);
      } else {
        breakdown = { ...data };
        delete breakdown.total;
      }

      if (!total) {
        total = Object.values(breakdown).reduce(
          (sum, val) => sum + (Number(val) || 0),
          0,
        );
      }

      return { total, breakdown };
    };

    const applyParkingLotsSummary = (data) => {
      if (!data) return;
      const source = data.overview
        ? { total: data.overview.lotTotal, breakdown: data.overview.lotByType }
        : data;
      const { breakdown } = extractSummary(source);

      // 只提取小区停车场的数量
      const normalizedBreakdown = {};
      Object.entries(breakdown || {}).forEach(([key, value]) => {
        const normalized = normalizeKey(key);
        normalizedBreakdown[normalized] = Number(value) || 0;
      });

      // 查找小区停车场的值
      const residentialKeys = ["residential", "xiaoqu", "小区"];
      for (const key of residentialKeys) {
        const normalized = normalizeKey(key);
        if (
          Object.prototype.hasOwnProperty.call(normalizedBreakdown, normalized)
        ) {
          residentialLotsCount.value = normalizedBreakdown[normalized];
          break;
        }
      }
    };

    const applyDeviceSummary = (data) => {
      if (!data) return;
      const { total, breakdown } = extractSummary(data);
      devices.value.total = total;

      const deviceAliasMap = {
        gate: "gates",
        gates: "gates",
        道闸: "gates",
        gatecount: "gates",
        "vehicle gate": "gates",
        monitor: "cameras",
        monitors: "cameras",
        camera: "cameras",
        cameras: "cameras",
        monitorcount: "cameras",
        视频监控: "cameras",
        geomagnetism: "sensors",
        geomagnetic: "sensors",
        sensors: "sensors",
        sensor: "sensors",
        地磁: "sensors",
        地磁传感器: "sensors",
      };

      const normalizedBreakdown = {};
      Object.entries(breakdown || {}).forEach(([key, value]) => {
        const canonical =
          deviceAliasMap[key] ?? deviceAliasMap[normalizeKey(key)] ?? key;
        normalizedBreakdown[canonical] = value;
      });

      const mapForComponents = {
        gates: normalizedBreakdown.gates ?? normalizedBreakdown.gate ?? 0,
        cameras:
          normalizedBreakdown.cameras ??
          normalizedBreakdown.camera ??
          normalizedBreakdown.monitor ??
          normalizedBreakdown.monitors ??
          0,
        sensors:
          normalizedBreakdown.sensors ??
          normalizedBreakdown.geomagnetism ??
          normalizedBreakdown.geomagnetic ??
          0,
      };

      updateBreakdownValues(devices.value.breakdown, mapForComponents);
    };

    const videos = ref([
      { id: 1, title: "东西灵通道" },
      { id: 2, title: "快鱼安踏车位" },
    ]);

    const buildParams = () =>
      props.selectedDeptId != null && props.selectedDeptId !== ""
        ? { deptId: props.selectedDeptId }
        : undefined;

    const chartRef = ref(null);
    let chartInstance = null;
    const lastUpdated = ref("");
    const chartData = ref([]);
    let realtimeTimer = null;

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

    const formatTimeLabel = (value, index) => {
      if (typeof value === "number") {
        return `${value.toString().padStart(2, "0")}:00`;
      }
      if (typeof value === "string" && value.trim() !== "") {
        return value;
      }
      const hour = index.toString().padStart(2, "0");
      return `${hour}:00`;
    };

    const normalizeRealtimeData = (source) => {
      const result = [];
      if (!source) return result;

      const resolveArray = (arr) => {
        arr.forEach((item, index) => {
          const entering =
            item.entering ??
            item.enterCount ??
            item.enter ??
            item.inCount ??
            item.in ??
            0;
          const exiting =
            item.exiting ??
            item.exitCount ??
            item.exit ??
            item.outCount ??
            item.out ??
            0;
          const time =
            item.time ??
            item.hour ??
            item.timestamp ??
            item.timeLabel ??
            item.timeStr;
          result.push({
            label: formatTimeLabel(time, index),
            entering: Number(entering) || 0,
            exiting: Number(exiting) || 0,
          });
        });
      };

      if (Array.isArray(source)) {
        resolveArray(source);
      } else if (Array.isArray(source.records)) {
        resolveArray(source.records);
      } else if (Array.isArray(source.list)) {
        resolveArray(source.list);
      } else {
        const enteringArray = Array.isArray(source.entering)
          ? source.entering
          : Array.isArray(source.enter)
            ? source.enter
            : Array.isArray(source.inCount)
              ? source.inCount
              : null;
        const exitingArray = Array.isArray(source.exiting)
          ? source.exiting
          : Array.isArray(source.exit)
            ? source.exit
            : Array.isArray(source.outCount)
              ? source.outCount
              : null;
        const timeArray = Array.isArray(source.times)
          ? source.times
          : Array.isArray(source.hours)
            ? source.hours
            : Array.isArray(source.time)
              ? source.time
              : null;

        if (enteringArray && exitingArray) {
          const length = Math.min(
            enteringArray.length,
            exitingArray.length,
            timeArray ? timeArray.length : Infinity,
          );
          for (let i = 0; i < length; i++) {
            result.push({
              label: formatTimeLabel(timeArray ? timeArray[i] : i, i),
              entering: Number(enteringArray[i]) || 0,
              exiting: Number(exitingArray[i]) || 0,
            });
          }
        }
      }

      return result;
    };

    const shouldUseMockRealtime =
      import.meta.env.VITE_MOCK_REALTIME === "true" || import.meta.env.DEV;

    const WINDOW_HOURS = 6;

    const createMockRealtimeData = (points = 24) => {
      const now = new Date();
      const result = [];

      const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

      for (let i = points - 1; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 60 * 60 * 1000);
        const hour = time.getHours().toString().padStart(2, "0");
        const wave = (Math.sin((points - i) / 2) + 1) / 2;

        const enteringBase = 10 + wave * 40;
        const exitingBase = 8 + (1 - wave) * 35;
        const entering = clamp(
          Math.round(enteringBase + Math.random() * 12 - 6),
          0,
          99,
        );
        const exiting = clamp(
          Math.round(exitingBase + Math.random() * 12 - 6),
          0,
          99,
        );

        result.push({
          label: `${hour}:00`,
          entering,
          exiting,
        });
      }

      return result;
    };

    const updateChart = () => {
      if (!chartInstance || chartData.value.length === 0) return;

      const dataToRender =
        chartData.value.length > WINDOW_HOURS
          ? chartData.value.slice(chartData.value.length - WINDOW_HOURS)
          : chartData.value;

      const enteringData = dataToRender.map((item) => item.entering);
      const exitingData = dataToRender.map((item) => item.exiting);
      const hours = dataToRender.map((item) => item.label);
      const maxVal = Math.max(...enteringData, ...exitingData, 0);
      const yAxisMax = maxVal === 0 ? 10 : Math.ceil((maxVal * 1.2) / 10) * 10;

      chartInstance.setOption({
        backgroundColor: "transparent",
        grid: {
          left: "2%",
          right: "4%",
          bottom: "1%",
          top: 30,
          containLabel: true,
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
          axisTick: {
            show: false,
          },
          axisLabel: {
            color: "#ccc",
            fontSize: 10,
            interval: 0,
            hideOverlap: true,
            margin: 6,
            formatter: (value) => value,
          },
          splitLine: {
            show: false,
          },
        },
        yAxis: {
          type: "value",
          max: yAxisMax,
          splitNumber: 4,
          axisLine: {
            show: false,
          },
          axisLabel: {
            color: "#ccc",
            fontSize: 10,
            margin: 6,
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
              width: 1.5,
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
              width: 1.5,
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
          show: false,
        },
        animation: true,
        animationDuration: 1000,
        animationEasing: "cubicOut",
      });
    };

    const initChart = () => {
      if (!chartRef.value) return;
      chartInstance = echarts.init(chartRef.value);
      updateChart();
    };

    const handleResize = () => {
      if (chartInstance) chartInstance.resize();
    };

    const fetchRealtimeData = async () => {
      try {
        const res = parseApiResponse(await getRealtime(buildParams()));
        if (res && res.code === 200) {
          const normalized = normalizeRealtimeData(res.data);
          if (normalized.length > 0) {
            chartData.value = normalized;
            updateLastUpdated();
          } else if (shouldUseMockRealtime) {
            chartData.value = createMockRealtimeData();
            updateLastUpdated();
          }
        } else if (shouldUseMockRealtime) {
          chartData.value = createMockRealtimeData();
          updateLastUpdated();
        }
      } catch (error) {
        console.error("获取实时进出数据失败:", error);
        if (shouldUseMockRealtime) {
          chartData.value = createMockRealtimeData();
          updateLastUpdated();
        }
      }
    };

    const fetchAll = async () => {
      try {
        const params = buildParams();
        const [dashboardRaw, deviceRaw] = await Promise.all([
          getDashboardData(params),
          getDeviceSummary(params),
        ]);

        const dashboardRes = parseApiResponse(dashboardRaw);
        if (dashboardRes && dashboardRes.code === 200 && dashboardRes.data) {
          applyParkingLotsSummary(dashboardRes.data);
        } else if (dashboardRes) {
          console.warn("街道停车数据格式异常:", dashboardRes);
        }

        const deviceRes = parseApiResponse(deviceRaw);
        if (deviceRes && deviceRes.code === 200 && deviceRes.data) {
          applyDeviceSummary(deviceRes.data);
        } else if (deviceRes) {
          console.warn("设备总览数据格式异常:", deviceRes);
        }
      } catch (error) {
        console.error("获取大屏数据失败:", error);
      }
    };

    onMounted(() => {
      fetchAll();
      nextTick(() => initChart());
      fetchRealtimeData();
      realtimeTimer = setInterval(fetchRealtimeData, 30000);
      window.addEventListener("resize", handleResize);
    });

    onUnmounted(() => {
      if (realtimeTimer) clearInterval(realtimeTimer);
      window.removeEventListener("resize", handleResize);
      if (chartInstance) {
        chartInstance.dispose();
        chartInstance = null;
      }
    });

    watch(
      chartData,
      () => {
        updateChart();
      },
      { deep: true },
    );

    watch(
      () => props.selectedDeptId,
      () => {
        fetchAll();
        fetchRealtimeData();
      },
    );

    return {
      parkingLots,
      parkingLotsRedius,
      parkingSpaces,
      devices,
      videos,
      chartRef,
      lastUpdated,
      jiedao,
      erji,
      ganzhi,
      xingzhuang,
      exitParkingDetail,
      // 泊车位详情相关
      detail,
      totalSpaces,
      usedSpaces,
      freeSpaces,
      usagePercent,
      usageGaugeStyle,
      congestionGaugeStyle,
    };
  },
};
</script>

<style scoped>
.left-panel {
  width: 20%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  /* 改为 auto，内容过多可滚动 */
  position: relative;
  margin-left: 10px;
  height: 100%;
  gap: 10px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 5px;
}

.chart-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.last-updated {
  font-size: 12px;
  color: #ffffff;
}

.chart-legend {
  display: flex;
  gap: 5px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #ccc;
}

.legend-dot {
  width: 10px;
  height: 10px;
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

.title-content {
  display: flex;
  align-items: center;
}

.title-content img {
  height: 28px;
}

.title-wrapper,
.title-top {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-shrink: 0;
  /* 不收缩 */
  margin-bottom: 10px;
}

.chart-container {
  flex: 1 1 auto;
  /* 占满剩余空间 */
  min-height: 180px;
  /* 保证可见 */
  position: relative;
  display: flex;
  flex-direction: column;
}

.breakdown-item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

/* 让 sensors 类型的 breakdown-item 撑满整行 */
.breakdown-item-full-width {
  flex: 0 0 100%;
  justify-content: center;
}

.section-title {
  background: linear-gradient(180deg, #fafcfd 29.64%, #c3cdd5 72.75%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 4px 8px rgba(120, 196, 254, 0.5);
  font-family: "PangMenZhengDao1", system-ui;
  font-size: 22px;
}

.first-title {
  font-size: 26px !important;
}

.gap {
  gap: 1px !important;
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  justify-content: space-between;
}

.title-left {
  position: absolute;
  width: 100%;
  bottom: -5px;
  left: 0;
}

.stat-card {
  flex: 1 1 auto;
  /* 可收缩但保留最小高度 */

  /* 最小高度，保证 chart-area 有空间 */
  display: flex;
  flex-direction: column;
}

.stat-card.chart-card {
  flex: 1;
  min-height: 260px;
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
  flex-shrink: 0;
  /* 头部区域不收缩 */
}

.stat-value {
  font-size: 26px;
  color: #ffffffff;
  font-family: "PangMenZhengDao1", system-ui;
}

.stat-breakdown {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  flex: 1 1 auto;
  min-height: 0;
  /* 避免被 flex 挤扁 */
  overflow: hidden;
  /* 防止内容溢出 */
  padding: 15px;
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
}

.stat-breakdown.chart-breakdown {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 12px 12px 8px;
}

.chart-area {
  width: 100%;
  height: 100%;
  min-height: 180px;
  /* 保证 flex 父被压缩时图表可见 */
}

/* chart 渲染区域 */
.chart-area {
  width: 100%;
  flex: 1 1 auto;
  /* 占满 chart-container */
  min-height: 180px;
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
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

.breakdown-item,
.breakdown-item2 {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  flex: 0 0 calc(50% - 5px);
  min-width: 0;
}

.breakdown-item-full-width {
  flex: 0 0 100%;
  justify-content: center;
}

.breakdown-icon {
  width: 50px;
}

.breakdown-icon2 {
  width: 60px;
  height: 61px;
}

.breakdown-label {
  font-size: 14pt;
  color: #ffffff;
}

.breakdown-value2 {
  font-size: 18pt;
  font-weight: bold;
  color: #ffffff;
}

.breakdown-value {
  font-size: 22px;
  font-family: "PangMenZhengDao1", system-ui;
  color: #ffffff;
}

.legend-label {
  font-size: 14px;
}

/* 泊车位详情视图样式 */
.parking-detail-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: transparent;
}

.detail-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-top {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 12px;
  align-items: center;
}

.circle-card {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.circle-outer {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: url('../assets/images/9fa5b43993062f86ee152efbac1e14c7.png') no-repeat center center;
  background-size: cover;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: none;
}

.circle-inner {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: none;
  box-shadow: none;
  margin-left: 15px;
}

.circle-number {
  font-size: 38px;
  font-weight: 800;
  color: #3cdace;
}

.circle-label {
  margin-top: 6px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.free-card {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-shadow: none;
}

.free-label {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 6px;
}

.free-value {
  font-size: 32px;
  font-weight: 800;
  color: #3cdace;
}

.gauge-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: stretch;
  width: 100%;
}

.gauge-card {
  background: transparent;
  border: 2px solid transparent;
  border-right: none;
  border-radius: 9999px 0 0 9999px;
  padding: 25px 20px 25px 30px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 20px;
  box-shadow: none;
  width: 100%;
  position: relative;
  min-height: 100px;
}

.gauge-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 9999px 0 0 9999px;
  padding: 2px;
  background: linear-gradient(to right,
    rgba(135, 198, 244, 0.6) 0%,
    rgba(135, 198, 244, 0.6) 60%,
    rgba(135, 198, 244, 0) 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.gauge-circle-wrapper {
  flex-shrink: 0;
}

.gauge-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: none;
  background: conic-gradient(
    #3cdace 0deg,
    #3cdace calc(var(--progress) * 3.6deg),
    rgba(60, 218, 206, 0.2) calc(var(--progress) * 3.6deg),
    rgba(60, 218, 206, 0.2) 360deg
  );
}

.gauge-circle.warning {
  background: conic-gradient(
    #f6a04d 0deg,
    #f6a04d calc(var(--progress) * 3.6deg),
    rgba(246, 160, 77, 0.2) calc(var(--progress) * 3.6deg),
    rgba(246, 160, 77, 0.2) 360deg
  );
}

.gauge-circle-inner {
  width: calc(100% - 16px);
  height: calc(100% - 16px);
  border-radius: 50%;
  background: #0f2337;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 2;
}

.gauge-percent {
  font-size: 20px;
  font-weight: 800;
  color: #3cdace;
  text-shadow: 0 0 10px rgba(60, 218, 206, 0.5);
}

.gauge-circle.warning .gauge-percent {
  color: #f6a04d;
  text-shadow: 0 0 10px rgba(246, 160, 77, 0.5);
}

.gauge-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.gauge-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  text-align: left;
}

.gauge-number {
  font-size: 24px;
  font-weight: 700;
  color: #3cdace;
}

.gauge-number.warning {
  color: #f6a04d;
}

.stat-list {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 4px;
  border-radius: 0;
  background: transparent;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.stat-row-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
}

.stat-row-value {
  font-size: 18px;
  font-weight: 700;
  color: #3cdace;
}

.detail-back {
  margin-top: 8px;
  text-align: center;
}

.back-button {
  padding: 10px 30px;
  background: linear-gradient(90deg, #2d8cff, #3cdace);
  border: none;
  border-radius: 4px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.3s;
}

.back-button:hover {
  opacity: 0.8;
}
</style>
