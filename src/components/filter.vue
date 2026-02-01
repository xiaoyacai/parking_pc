<template>
  <!-- 进入停车场后显示车位状态图例 -->
  <div v-if="parkingDetail" class="parking-legend-container">
    <div class="right-box">
      <div class="right-box-item" v-for="item in rightBoxData" :key="item.id">
        <div
          class="color-box"
          :style="{
            backgroundColor:
              item.filled !== false ? item.colorCode : 'transparent',
            border:
              item.filled === false
                ? `2px solid ${item.colorCode}`
                : `2px solid ${item.colorCode}`,
          }"
        ></div>
        <span class="legend-label">{{ item.label }}</span>
      </div>
    </div>
  </div>

  <!-- 默认状态显示筛选框和图例 -->
  <div v-else class="filter-container">
    <!-- 筛选框：停车场类型 + 行政区下钻组件 + 停车场选择 -->
    <div class="dropdown-wrapper">
      <!-- 1. 停车场类型 -->
      <div
        class="dropdown-item"
        :class="{ active: activeDropdown === 0 }"
        @click="toggleDropdown(0)"
        v-click-outside="() => closeDropdown(0)"
      >
        <span>{{ parkingTypeSelected }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === 0 }"></i>
        <div v-if="activeDropdown === 0" class="dropdown-menu">
          <div
            v-for="type in parkingTypes"
            :key="type.value"
            class="dropdown-option"
            :class="{ selected: selectedParkingType === type.value }"
            @click.stop="selectParkingType(type)"
          >
            {{ type.label }}
          </div>
        </div>
      </div>

      <!-- 2. 行政区下钻 - 级联选择器（commonTool 试用版） -->
      <div class="dropdown-item cascader-wrapper">
        <CommonTool
          ref="commonToolRef"
          class="cascader-common-tool"
          title="行政区下钻"
          :icon="drillIcon"
        >
          <template #title>
            <span>行政区下钻</span>
          </template>
          <template #customToolsPanel>
            <div class="cascader-common-panel">
              <el-cascader
                ref="areaCascaderRef"
                v-model="selectedAreaPath"
                :options="areaOptions"
                :props="cascaderProps"
                placeholder="行政区下钻"
                @change="handleAreaChange"
                clearable
                :popper-class="'custom-cascader-dropdown'"
              />
            </div>
          </template>
        </CommonTool>
        <div
          v-if="isAreaCollapsed"
          class="cascader-selected-display"
          @click="openAreaCascader"
        >
          <span>{{ areaDisplayText || "行政区下钻" }}</span>
        </div>
      </div>

      <!-- 3. 停车场选择 -->
      <div
        class="dropdown-item"
        :class="{ active: activeDropdown === 1 }"
        @click="toggleDropdown(1)"
        v-click-outside="() => closeDropdown(1)"
      >
        <span>{{ parkingSelected }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === 1 }"></i>
        <div v-if="activeDropdown === 1" class="dropdown-menu">
          <div
            v-for="(parking, index) in parkingOptions"
            :key="parking.value ?? index"
            class="dropdown-option"
            :class="{ selected: selectedParking === parking.value }"
            @click.stop="selectParking(parking)"
          >
            {{ parking.label }}
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧内容区域：霸占车位警告 + 停车场类型图例 -->
    <div class="filter-content">
      <!-- 霸占车位警告框 - 点击打开告警工单 -->
      <div
        class="display-boxes"
        @click="handleAlertOrder"
        style="cursor: pointer"
      >
        <img
          src="../assets/images/warning.png"
          alt="warning"
          class="warning-icon"
        />
        <div>
          <div class="display-box">
            <span class="label">长期占位</span>
            <span class="value">96</span>
          </div>
          <div class="display-box">
            <span class="label">霸占车位</span>
            <span class="value">96</span>
          </div>
        </div>
      </div>

      <!-- 停车场类型图例 -->
      <div class="right-box">
        <div
          class="right-box-item"
          v-for="item in parkingTypeData"
          :key="item.id"
        >
          <img :src="item.icon" alt="icon" class="right-box-icon" />
          <span class="right-box-label">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 原来的筛选器代码已注释 -->
  <!-- <div v-else class="filter-container"> -->
  <!-- 五个下拉框，选择即筛选 -->
  <!-- <div class="dropdown-wrapper">
      <div
        v-for="(level, index) in levelConfigs"
        :key="level.key"
        class="dropdown-item"
        :class="{ active: activeDropdown === index }"
        @click="toggleDropdown(index)"
        v-click-outside="() => closeDropdown(index)"
      >
        <span>{{ selectedValues[index] }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === index }"></i>
        <div v-if="activeDropdown === index" class="dropdown-menu">
          <div
            v-for="(option, optIndex) in dropdownOptions[index]"
            :key="option.value ?? optIndex"
            class="dropdown-option"
            :class="{ selected: selectedDeptIds[index] === option.value }"
            @click.stop="selectOption(index, option)"
          >
            {{ option.label }}
          </div>
        </div>
      </div>
    </div>

    <!-- <div class="filter-content">
      <!-- 两个显示框 -->
  <!-- <div class="display-boxes">
        <img
          src="../assets/images/warning.png"
          alt="warning"
          class="warning-icon"
        />
        <div>
          <div class="display-box">
            <span class="label">长期占位</span>
            <span class="value">96</span>
          </div>
          <div class="display-box">
            <span class="label">霸占车位</span>
            <span class="value">96</span>
          </div>
        </div>
      </div> -->
  <!-- <div class="right-box">
        <p>图例</p>
        <div class="right-box-item" v-for="item in rightBoxData" :key="item.id">
          <img :src="item.icon" alt="icon" class="right-box-icon" />
          <span class="right-box-label">{{ item.label }}</span>
        </div>
      </div> -->
  <!-- </div> -->
  <!-- </div> -->

  <!-- 告警工单弹窗 -->
  <AlertOrderDialog v-model:visible="showAlertDialog" />
</template>

<script>
import { ref, computed, onMounted, nextTick } from "vue";
import shopping from "../assets/images/2k/商业80.png";
import round from "../assets/images/2k/道路80.png";
import house from "../assets/images/2k/小区80.png";
import company from "../assets/images/2k/单位80.png";
import request from "../utils/request";
import AlertOrderDialog from "./AlertOrderDialog.vue";
import CommonTool from "./commonTool.vue";
import drillIcon from "../assets/images/normal.png";
import * as WAYZMap from "@/assets/wayzmap.js";

export default {
  name: "Filter",
  components: {
    AlertOrderDialog,
    CommonTool,
  },
  props: {
    parkingDetail: {
      type: Object,
      default: null,
    },
  },
  setup(props, { emit }) {
    const activeDropdown = ref(null);
    const commonToolRef = ref(null);
    const areaCascaderRef = ref(null);
    const areaDisplayText = ref("行政区下钻");
    const isAreaCollapsed = ref(false);

    const openAreaCascader = () => {
      isAreaCollapsed.value = false;
      commonToolRef.value?.setStatus?.(true);
    };

    // 告警工单弹窗状态
    const showAlertDialog = ref(false);

    // ========== 1. 停车场类型 ==========
    const parkingTypes = [
      { label: "小区停车", value: "1" },
      { label: "商业停车", value: "2" },
      { label: "道路停车", value: "3" },
      { label: "单位停车", value: "4" },
    ];
    const selectedParkingType = ref(null);
    const parkingTypeSelected = computed(() => {
      const found = parkingTypes.find(
        (t) => t.value === selectedParkingType.value,
      );
      return found ? found.label : "停车场类型";
    });

    // ========== 2. 行政区下钻 ==========
    const areaOptions = ref([]);

    const selectedAreaPath = ref([]);
    const cascaderProps = {
      expandTrigger: "hover",
      checkStrictly: true,
      label: "label",
      value: "value",
      children: "children",
      lazy: true,
      lazyLoad: async (node, resolve) => {
        const { level, value } = node;
        console.log("=".repeat(60));
        console.log(`[Filter] 懒加载 - 级别: ${level}, 值:`, value);

        try {
          const params = {
            pageNum: 1,
            pageSize: 1000,
          };

          // 添加停车场类型参数
          if (selectedParkingType.value) {
            params.pType = selectedParkingType.value;
          }

          if (level === 0) {
            // 加载第一级：片区列表
            console.log("[Filter] 加载第一级 - 片区列表");
            console.log("[Filter] 请求参数:", params);

            const res = await request.get("/parking/parking_lot/list", {
              params,
            });
            const list = Array.isArray(res)
              ? res
              : Array.isArray(res?.rows)
                ? res.rows
                : Array.isArray(res?.data)
                  ? res.data
                  : [];

            console.log("[Filter] 接口返回数据:", res);
            console.log("[Filter] 数据数量:", list.length);

            // 提取唯一的片区
            const gridMap = new Map();
            list.forEach((item) => {
              const pianquId = item.pPianquId || item.PianquId || item.pianquId;
              const pianquName =
                item.pPianquName || item.PianquName || item.pianquName;
              if (pianquId && pianquName && !gridMap.has(pianquId)) {
                gridMap.set(pianquId, {
                  label: pianquName,
                  value: pianquId,
                  leaf: false,
                });
              }
            });

            const nodes = Array.from(gridMap.values());
            console.log("[Filter] 片区列表:", nodes);
            console.log("=".repeat(60));
            resolve(nodes);
          } else if (level === 1) {
            // 加载第二级：街区列表
            params.pPianquId = value;
            console.log("[Filter] 加载第二级 - 街区列表");
            console.log("[Filter] 片区ID:", value);
            console.log("[Filter] 请求参数:", params);

            const res = await request.get("/parking/parking_lot/list", {
              params,
            });
            const list = Array.isArray(res)
              ? res
              : Array.isArray(res?.rows)
                ? res.rows
                : Array.isArray(res?.data)
                  ? res.data
                  : [];

            console.log("[Filter] 接口返回数据:", res);
            console.log("[Filter] 数据数量:", list.length);

            // 提取唯一的街区
            const neighborhoodMap = new Map();
            list.forEach((item) => {
              const jiequId = item.pJiequId || item.JiequId || item.jiequId;
              const jiequName =
                item.pJiequName || item.JiequName || item.jiequName;
              if (jiequId && jiequName && !neighborhoodMap.has(jiequId)) {
                neighborhoodMap.set(jiequId, {
                  label: jiequName,
                  value: jiequId,
                  leaf: false,
                });
              }
            });

            const nodes = Array.from(neighborhoodMap.values());
            console.log("[Filter] 街区列表:", nodes);
            console.log("=".repeat(60));
            resolve(nodes);
          } else if (level === 2) {
            // 加载第三级：小区列表
            const parentData = node.parent?.data;
            params.pPianquId = parentData?.value;
            params.pJiequId = value;
            console.log("[Filter] 加载第三级 - 小区列表");
            console.log("[Filter] 片区ID:", params.pPianquId);
            console.log("[Filter] 街区ID:", value);
            console.log("[Filter] 请求参数:", params);

            const res = await request.get("/parking/parking_lot/list", {
              params,
            });
            const list = Array.isArray(res)
              ? res
              : Array.isArray(res?.rows)
                ? res.rows
                : Array.isArray(res?.data)
                  ? res.data
                  : [];

            console.log("[Filter] 接口返回数据:", res);
            console.log("[Filter] 数据数量:", list.length);

            // 提取唯一的小区
            const communityMap = new Map();
            list.forEach((item) => {
              const xiaoquId = item.pXiaoquId || item.XiaoquId || item.xiaoquId;
              const xiaoquName =
                item.pXiaoquName || item.XiaoquName || item.xiaoquName;
              if (xiaoquId && xiaoquName && !communityMap.has(xiaoquId)) {
                communityMap.set(xiaoquId, {
                  label: xiaoquName,
                  value: xiaoquId,
                  leaf: true,
                });
              }
            });

            const nodes = Array.from(communityMap.values());
            console.log("[Filter] 小区列表:", nodes);
            console.log("=".repeat(60));
            resolve(nodes);
          }
        } catch (error) {
          console.error(`[Filter] 加载第${level + 1}级数据失败:`, error);
          console.log("=".repeat(60));
          resolve([]);
        }
      },
    };

    // 行政区选择变化处理
    const handleAreaChange = async (value, selectedData) => {
      console.log("=".repeat(60));
      console.log("[Filter] 行政区选择变化:", value);
      selectedAreaPath.value = value || [];

      const checkedNodes =
        areaCascaderRef.value?.getCheckedNodes?.(false) || [];
      const currentNode = checkedNodes[0];
      const pathLabels =
        currentNode?.pathLabels || currentNode?.path?.map((n) => n.label) || [];
      areaDisplayText.value = pathLabels.length
        ? pathLabels.join(" / ")
        : "行政区下钻";

      // 判断当前选择的级别
      const level = value ? value.length : 0;
      console.log(`[Filter] 当前选择级别: ${level}级`);

      // 清空停车场选择
      selectedParking.value = null;

      // 构建请求参数 - 逐层累加
      const params = {
        pageNum: 1,
        pageSize: 10,
      };

      // 如果选择了停车场类型，添加到参数中
      if (selectedParkingType.value) {
        params.pType = selectedParkingType.value;
        console.log("[Filter] 停车场类型:", selectedParkingType.value);
      }

      // 根据不同级别添加对应的参数
      if (level >= 1) {
        // 第一级：片区（网格）
        params.pPianquId = value[0];
        console.log("[Filter] 片区ID:", value[0]);
      }

      if (level >= 2) {
        // 第二级：街区（居委）
        params.pJiequId = value[1];
        console.log("[Filter] 街区ID:", value[1]);
      }

      if (level >= 3) {
        // 第三级：小区
        params.pXiaoquId = value[2];
        console.log("[Filter] 小区ID:", value[2]);
      }

      // 调用接口获取筛选后的数据
      if (level > 0) {
        try {
          console.log(`[Filter] 第${level}级筛选 - 接口请求参数:`, params);

          const res = await request.get("/parking/parking_lot/list", {
            params,
          });
          const list = Array.isArray(res)
            ? res
            : Array.isArray(res?.rows)
              ? res.rows
              : Array.isArray(res?.data)
                ? res.data
                : [];

          console.log(`[Filter] 第${level}级筛选 - 接口返回数据:`, res);
          console.log(`[Filter] 第${level}级筛选 - 结果数量:`, list.length);
          console.log(`[Filter] 第${level}级筛选 - 结果列表:`, list);
        } catch (error) {
          console.error(`[Filter] 第${level}级筛选 - 接口调用失败:`, error);
        }
      }

      console.log("=".repeat(60));

      // 重新加载停车场列表
      fetchParkingOptions();

      handleSearch();

      const lastSelected = Array.isArray(selectedData)
        ? selectedData[selectedData.length - 1]
        : null;
      const shouldCollapse =
        lastSelected?.leaf === true ||
        currentNode?.isLeaf === true ||
        level >= 3;
      if (shouldCollapse) {
        isAreaCollapsed.value = true;
        await nextTick();
        areaCascaderRef.value?.togglePopperVisible?.(false);
        commonToolRef.value?.setStatus?.(false);
      } else {
        isAreaCollapsed.value = false;
      }
    };

    // ========== 3. 停车场选择 ==========
    const parkingOptions = ref([]);
    const selectedParking = ref(null);
    const parkingSelected = computed(() => {
      const found = parkingOptions.value.find(
        (p) => p.value === selectedParking.value,
      );
      return found ? found.label : "停车场";
    });

    // ========== 图例数据 ==========
    const parkingTypeData = [
      { id: 1, icon: house, label: "小区停车" },
      { id: 2, icon: shopping, label: "商业停车" },
      { id: 3, icon: round, label: "道路停车" },
      { id: 4, icon: company, label: "单位停车" },
    ];

    const parkingSpaceStatusData = [
      { id: 1, colorCode: "#40735d", label: "空闲车位" },
      { id: 2, colorCode: "#95587b", label: "占用车位" },
      { id: 3, colorCode: "#a33b0d", label: "车位紧张", filled: false },
      { id: 4, colorCode: "#e28140", label: "车位较紧张", filled: false },
      { id: 5, colorCode: "#90d4c0", label: "车位空闲", filled: false },
    ];

    const rightBoxData = computed(() => {
      const data = props.parkingDetail
        ? parkingSpaceStatusData
        : parkingTypeData;
      console.log("[Filter] rightBoxData 计算属性触发");
      console.log("[Filter] parkingDetail 是否存在:", !!props.parkingDetail);
      console.log(
        "[Filter] 当前使用的数据:",
        props.parkingDetail ? "车位状态数据" : "停车场类型数据",
      );
      console.log("[Filter] 数据内容:", data);
      return data;
    });

    // ========== 交互逻辑 ==========
    const toggleDropdown = (index) => {
      if (activeDropdown.value === index) {
        activeDropdown.value = null;
        return;
      }

      // 停车场下拉框(index=1)需要先选择行政区
      if (index === 1 && selectedAreaPath.value.length === 0) {
        console.log("[Filter] 请先选择行政区");
        return;
      }

      activeDropdown.value = index;
    };

    const closeDropdown = (index) => {
      if (activeDropdown.value === index) {
        activeDropdown.value = null;
      }
    };

    // 选择停车场类型
    const selectParkingType = (type) => {
      selectedParkingType.value = type.value;
      activeDropdown.value = null;

      // 清空行政区选择
      selectedAreaPath.value = [];

      // 清空停车场选择
      selectedParking.value = null;

      // 重新加载停车场列表
      fetchParkingOptions();

      handleSearch();
    };

    // 选择停车场
    const selectParking = (parking) => {
      console.log("=".repeat(60));
      console.log("[Filter] 停车场下拉框 - 选择数据详情");
      console.log("=".repeat(60));
      console.log("[选中的停车场对象]:", parking);
      console.log("[停车场名称 (label)]:", parking.label);
      console.log("[停车场ID (value)]:", parking.value);
      console.log("[停车场原始数据 (raw)]:", parking.raw);
      console.log("---");
      console.log("[当前所有停车场选项]:", parkingOptions.value);
      console.log("[停车场选项数量]:", parkingOptions.value.length);
      console.log("---");
      console.log("[当前选择的停车场类型]:", selectedParkingType.value);
      console.log("[当前选择的行政区路径]:", selectedAreaPath.value);
      console.log("=".repeat(60));

      selectedParking.value = parking.value;
      activeDropdown.value = null;

      // 调用 MapPanel 的 goToPoint 方法进行定位
      console.log("[Filter] 准备调用 goToPoint 定位到停车场");

      // 获取停车场坐标
      const rawData = parking.raw;
      const lng =
        rawData.pLongitude || rawData.longitude || rawData.pLng || rawData.lng;
      const lat =
        rawData.pLatitude || rawData.latitude || rawData.pLat || rawData.lat;

      console.log("[Filter] 停车场坐标信息:");
      console.log("  - 经度 (lng):", lng);
      console.log("  - 纬度 (lat):", lat);
      console.log("  - 原始数据字段:", Object.keys(rawData));

      if (lng && lat) {
        console.log("[Filter] 坐标有效，准备调用 goToPoint");

        // 获取地图实例
        const WAYZMap = window.WAYZMapInstance;

        if (!WAYZMap) {
          console.error("[Filter] WAYZMapInstance 未初始化");
          console.log("=".repeat(60));
        } else if (typeof WAYZMap.goToPoint !== "function") {
          console.error("[Filter] goToPoint 方法不存在");
          console.log("=".repeat(60));
        } else {
          console.log("[Filter] 地图实例已就绪，开始调用 goToPoint");

          const goToPointParams = {
            x: String(lng),
            y: String(lat),
            zoom: 16,
            hasimg: true,
            symbolStyle: {
              symbolType: "simple",
              color: "rgba(255,255,0,1)",
              size: 5,
            },
          };

          console.log("[Filter] goToPoint 调用参数:", goToPointParams);

          // try {
          //   WAYZMap.goToPoint(goToPointParams);
          //   console.log('[Filter] goToPoint 调用成功');
          // } catch (error) {
          //   console.error('[Filter] goToPoint 调用失败:', error);
          // }

          console.log("=".repeat(60));
        }
      } else {
        console.warn("[Filter] 停车场坐标缺失，无法定位");
        console.log("=".repeat(60));
      }

      // 调用小区定位方法
      const xiaoquName = rawData.pXiaoquName || rawData.xiaoquName;
      if (xiaoquName) {
        console.log("[Filter] 准备定位到小区:", xiaoquName);

        // 先清除之前的定位
        WAYZMap.PudongGrid(false);
        WAYZMap.PudongNeighborhood(false);
        WAYZMap.PudongCommunity(false);

        // 定位到小区
        WAYZMap.PudongCommunity(
          true,
          {
            lineColor: "rgb(100, 30, 245)",
          },
          [xiaoquName],
          true,
        );

        console.log("[Filter] 小区定位完成:", xiaoquName);
      } else {
        console.warn("[Filter] 停车场未关联小区，无法进行小区定位");
      }

      handleSearch();
    };

    // 获取停车场列表
    const fetchParkingOptions = async () => {
      try {
        const params = {};
        if (selectedParkingType.value) {
          params.pType = selectedParkingType.value;
        }
        // 根据行政区筛选 - 使用 ID（注意字段名是 pPianquId 等）
        if (selectedAreaPath.value && selectedAreaPath.value.length > 0) {
          if (selectedAreaPath.value[0])
            params.pPianquId = selectedAreaPath.value[0];
          if (selectedAreaPath.value[1])
            params.pJiequId = selectedAreaPath.value[1];
          if (selectedAreaPath.value[2])
            params.pXiaoquId = selectedAreaPath.value[2];
        }

        const res = await request.get("/parking/parking_lot/list", { params });
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.rows)
            ? res.rows
            : Array.isArray(res?.data)
              ? res.data
              : [];

        parkingOptions.value = list.map((item, index) => ({
          label: item.pName || item.name || `停车场${index + 1}`,
          value: item.pId || item.id || index,
          raw: item,
        }));
      } catch (error) {
        console.error("获取停车场列表失败:", error);
        parkingOptions.value = [];
      }
    };

    // 触发筛选
    const handleSearch = () => {
      const params = {};

      // 停车场类型
      if (selectedParkingType.value) {
        params.pType = selectedParkingType.value;
        const typeLabel = parkingTypes.find(
          (t) => t.value === selectedParkingType.value,
        )?.label;
        if (typeLabel) params.pTypeName = typeLabel;
      }

      // 行政区信息 - 使用 ID（注意字段名是 pPianquId 等）
      if (selectedAreaPath.value[0]) {
        params.pPianquId = selectedAreaPath.value[0];
      }
      if (selectedAreaPath.value[1]) {
        params.pJiequId = selectedAreaPath.value[1];
      }
      if (selectedAreaPath.value[2]) {
        params.pXiaoquId = selectedAreaPath.value[2];
      }

      // 停车场
      if (selectedParking.value) {
        params.pId = selectedParking.value;
        const parkingLabel = parkingOptions.value.find(
          (p) => p.value === selectedParking.value,
        )?.label;
        if (parkingLabel) params.pName = parkingLabel;
      }

      console.log("[Filter] 触发筛选，参数:", params);
      emit("search", params);
    };

    // 告警工单点击处理
    const handleAlertOrder = () => {
      console.log("[Filter] 点击告警工单按钮");
      showAlertDialog.value = true;
    };

    // ========== 组件挂载时初始化 ==========
    onMounted(() => {
      // 懒加载模式不需要在初始化时加载行政区数据
      // 数据会在用户点击级联选择器时动态加载
      commonToolRef.value?.setStatus?.(true);
    });

    return {
      // 下拉框状态
      activeDropdown,
      toggleDropdown,
      closeDropdown,

      // 停车场类型
      parkingTypes,
      selectedParkingType,
      parkingTypeSelected,
      selectParkingType,

      // 行政区下钻
      areaOptions,
      selectedAreaPath,
      cascaderProps,
      handleAreaChange,
      commonToolRef,
      areaCascaderRef,
      areaDisplayText,
      isAreaCollapsed,
      openAreaCascader,
      drillIcon,

      // 停车场选择
      parkingOptions,
      selectedParking,
      parkingSelected,
      selectParking,
      fetchParkingOptions,

      // 图例数据
      parkingTypeData,
      rightBoxData,

      // 搜索
      handleSearch,

      // 告警工单
      handleAlertOrder,
      showAlertDialog,
    };
  },
  directives: {
    "click-outside": {
      mounted(el, binding) {
        el.clickOutsideEvent = (event) => {
          if (!(el === event.target || el.contains(event.target))) {
            binding.value();
          }
        };
        document.addEventListener("click", el.clickOutsideEvent);
      },
      unmounted(el) {
        document.removeEventListener("click", el.clickOutsideEvent);
      },
    },
  },
};
</script>

<style scoped>
/* 停车场状态下的图例容器 */
.parking-legend-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: 10px;
  width: 100%;
  pointer-events: none;
}

.parking-legend-container .right-box {
  margin: 0;
  pointer-events: auto;
}

.filter-container {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  pointer-events: none;
}

.filter-container .dropdown-wrapper,
.filter-container .dropdown-item,
.filter-container .dropdown-menu,
.filter-container .dropdown-option,
.filter-container .cascader-wrapper {
  pointer-events: auto;
}

:deep(.filter-container .el-cascader),
:deep(.filter-container .el-cascader__input),
:deep(.filter-container .el-input__inner),
:deep(.filter-container .el-cascader__dropdown),
:deep(.filter-container .el-popper) {
  pointer-events: auto;
}

/* 下拉框样式 */
.dropdown-wrapper {
  display: flex;
  gap: 10px;
  align-items: center;
  pointer-events: none; /* 容器穿透 */
}

.filter-content {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  pointer-events: none; /* 容器本身穿透 */
}

.dropdown-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
  padding: 8px 12px;
  font-size: 18px;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 150px;
  user-select: none;
  height: 42px;
  pointer-events: auto; /* 筛选框恢复交互 */
}

/* 级联选择器包装器特殊样式 */
.dropdown-item.cascader-wrapper {
  padding: 0;
  min-width: 180px;
  position: relative;
}

.dropdown-item.cascader-wrapper .el-cascader {
  width: 100%;
  padding: 0;
  height: 100%;
}

.dropdown-item.cascader-wrapper .el-cascader .el-input__wrapper {
  padding: 8px 12px !important;
}

:deep(.cascader-common-tool .box) {
  width: 100%;
  margin-right: 0;
}

:deep(.cascader-common-tool .customBtn) {
  display: none;
}

:deep(.cascader-common-tool .defaultBtn) {
  display: none;
}

:deep(.cascader-common-tool .activeBtn) {
  display: none;
}

:deep(.cascader-common-tool .customToolsPanel) {
  position: static;
  background: transparent;
  box-shadow: none;
  border-radius: 0;
  backdrop-filter: none;
  top: auto;
}

:deep(.cascader-common-panel) {
  width: 100%;
  display: flex;
  align-items: center;
}

.cascader-selected-display {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  padding: 8px 12px;
  font-size: 18px;
  color: #fff;
  cursor: pointer;
  background: transparent;
}

.cascader-selected-display span {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dropdown-query-button {
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
  padding: 8px 12px;
  font-size: 18px;
  color: #fff;

  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 80px;
}

.dropdown-query-button:hover {
  background-color: rgba(64, 224, 255, 0.3);
}

.dropdown-item:hover {
  background: linear-gradient(180deg, #5386ad33, #5386ad88 98.02%);
}

.dropdown-item.active {
  background: linear-gradient(180deg, #5386ad33, #5386ad88 98.02%);
}

.dropdown-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dropdown-item span {
  margin-right: 8px;
  flex: 1;
}

.arrow-down {
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 5px solid #fff;
  display: inline-block;
  transition: transform 0.3s ease;
  flex-shrink: 0;
}

.arrow-down.rotate {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;

  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-option {
  padding: 10px 12px;
  font-size: 14px;
  color: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dropdown-option:hover {
  background-color: rgba(64, 224, 255, 0.2);
}

.dropdown-option.selected {
  background-color: rgba(64, 224, 255, 0.3);
  color: #40e0ff;
}

/* 滚动条样式 */
.dropdown-menu::-webkit-scrollbar {
  width: 6px;
}

.dropdown-menu::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.dropdown-menu::-webkit-scrollbar-thumb {
  background: rgba(64, 224, 255, 0.5);
  border-radius: 3px;
}

.dropdown-menu::-webkit-scrollbar-thumb:hover {
  background: rgba(64, 224, 255, 0.7);
}

/* 显示框样式 */
.display-boxes {
  display: flex;
  gap: 8px;
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
  padding: 10px 15px;
  align-items: center;
  height: fit-content;
  transition: all 0.3s ease;
  pointer-events: auto; /* 可点击框恢复交互 */
}

.display-boxes:hover {
  background: linear-gradient(180deg, #5386ad33, #5386ad88 98.02%);
  box-shadow: 0 0 10px rgba(135, 198, 244, 0.5);
}

.right-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
  padding: 10px 15px;
  align-items: flex-start;
  text-align: left;
}

.right-box-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #fff;
}

.right-box-label {
  font-size: 12pt;
}

.right-box-icon {
  width: 33px;
  height: 42px;
}

.display-box {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #fff;
}

.warning-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  color: #fff;
  font-weight: bold;
  font-style: normal;
  font-size: 12px;
  position: relative;
  flex-shrink: 0;
  /* animation: pulse 1.5s infinite ease-out; */
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 #952121;
  }

  70% {
    box-shadow: 0 0 0 8px rgba(255, 77, 79, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(255, 77, 79, 0);
  }
}

.display-box .label {
  white-space: nowrap;
  font-size: 12pt;
}

.display-box .value {
  color: #db3842;
  font-weight: 500;
  font-size: 14pt;
  margin-left: auto;
}

/* 车位状态图例样式 */
.color-code {
  font-size: 10px;
  color: #fff;
  font-family: monospace;
  min-width: 60px;
}

.color-box {
  width: 16px;
  height: 16px;
  border-radius: 2px;
  flex-shrink: 0;
}

.legend-label {
  font-size: 12pt;
  color: #fff;
}

/* 级联选择器包装器样式 - 仅展示用 */
.cascader-wrapper-display {
  min-width: 180px;
  pointer-events: none;
  opacity: 0.7;
}

.cascader-wrapper-display span {
  color: #87c6f4;
}
</style>

<!-- 级联选择器全局样式（来自 AreaDrill 组件） -->
<style lang="less">
/* 级联选择器输入框样式 - 与其他筛选框保持一致 */
.el-cascader {
  background: transparent !important;
  border: none !important;
  border-radius: 0;
  height: 100%;

  .el-input__wrapper {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-start;
  }

  .el-input__inner {
    color: #fff !important;
    background: transparent !important;
    height: 100%;
    line-height: 1;
    font-size: 18px;
    text-align: left;
    margin-left: 12px;
  }

  .el-input__inner::placeholder {
    color: #fff !important;
  }

  .el-input__suffix {
    display: flex;
    align-items: center;
  }

  .el-input__suffix .el-icon {
    color: transparent !important;
    width: 0;
    height: 0;
    margin-left: 0;
    position: relative;
  }

  .el-input__suffix .el-icon::after {
    content: "";
    display: inline-block;
    width: 0;
    height: 0;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-top: 5px solid #fff;
    vertical-align: middle;
  }
}

.el-cascader:hover {
  background: transparent !important;
}

.el-cascader-panel {
  --el-cascader-menu-border: transparent;
  --el-scrollbar-hover-bg-color: transparent;
  --el-cascader-node-background-hover: transparent;
  --el-text-color-regular: #fff;
  --el-text-color-secondary: #4892f336;

  .el-cascader-node__label {
    color: #fff;
  }
}

/* 级联选择器下拉面板背景样式 */
.el-cascader__dropdown {
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%) !important;
  backdrop-filter: blur(10px);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
  z-index: 1000;
}

/* 级联选择器菜单样式 */
.el-cascader-menu {
  background: transparent !important;
  border-right: 1px solid rgba(135, 198, 244, 0.3);
}

/* 级联选择器选项样式对齐下拉框 */
.el-cascader-node {
  padding: 10px 12px;
  font-size: 14px;
  color: #fff;
  transition: all 0.2s ease;
  cursor: pointer;
  border-radius: 0;
}

.el-cascader-node__label {
  color: #fff;
}

/* 级联选择器选项悬停样式 */
.el-cascader-node:hover {
  background-color: rgba(64, 224, 255, 0.2) !important;
  color: #fff;
}

.el-cascader-node:hover .el-cascader-node__label {
  color: #fff;
}

/* 级联选择器选中选项样式 */
.el-cascader-node.is-active {
  background-color: rgba(64, 224, 255, 0.3) !important;
  color: #40e0ff;
}

.el-cascader-node.is-active .el-cascader-node__label {
  color: #40e0ff;
}

/* 级联选择器路径/勾选节点也使用相同的选中颜色 */
.el-cascader-node.in-active-path,
.el-cascader-node.in-checked-path,
.el-cascader-node.is-checked {
  background-color: rgba(64, 224, 255, 0.3) !important;
  color: #40e0ff;
}

.el-cascader-node.in-active-path .el-cascader-node__label,
.el-cascader-node.in-checked-path .el-cascader-node__label,
.el-cascader-node.is-checked .el-cascader-node__label {
  color: #40e0ff;
}
</style>
