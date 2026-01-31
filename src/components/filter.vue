<template>
  <!-- 进入停车场后只显示车位状态图例 -->
  <div v-if="parkingDetail" class="parking-legend-container">
    <div class="right-box">
      <div class="right-box-item" v-for="item in rightBoxData" :key="item.id">
        <div
          class="color-box"
          :style="{
            backgroundColor: item.filled !== false ? item.colorCode : 'transparent',
            border: item.filled === false ? `2px solid ${item.colorCode}` : `2px solid ${item.colorCode}`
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

      <!-- 2. 行政区下钻 - 级联选择器 -->
      <div class="dropdown-item cascader-wrapper">
        <el-cascader
          v-model="selectedAreaPath"
          :options="areaOptions"
          :props="cascaderProps"
          placeholder="行政区下钻"
          @change="handleAreaChange"
          clearable
        />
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
      <!-- 霸占车位警告框 -->
      <div class="display-boxes">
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

      <!-- 告警工单按钮框 -->
      <div class="alert-order-box">
        <button class="alert-order-btn" @click="handleAlertOrder">
          <span class="btn-text">告警工单</span>
        </button>
      </div>

      <!-- 停车场类型图例 -->
      <div class="right-box">
        <div class="right-box-item" v-for="item in parkingTypeData" :key="item.id">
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
import { ref, computed, onMounted } from "vue";
import shopping from "../assets/images/2k/shangye.png";
import round from "../assets/images/2k/daolu.png";
import house from "../assets/images/2k/xiaoqu.png";
import company from "../assets/images/2k/danwei.png";
import request from "../utils/request";
import AlertOrderDialog from "./AlertOrderDialog.vue";

export default {
  name: "Filter",
  components: {
    AlertOrderDialog,
  },
  props: {
    parkingDetail: {
      type: Object,
      default: null,
    },
  },
  setup(props, { emit }) {
    const activeDropdown = ref(null);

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
      const found = parkingTypes.find(t => t.value === selectedParkingType.value);
      return found ? found.label : "停车场类型";
    });

    // ========== 2. 行政区下钻 ==========
    const areaOptions = ref([]);

    const selectedAreaPath = ref([]);
    const cascaderProps = {
      expandTrigger: "hover",
      label: "label",
      value: "value",
      children: "children",
      lazy: true,
      lazyLoad: async (node, resolve) => {
        const { level, value } = node;
        console.log('='.repeat(60));
        console.log(`[Filter] 懒加载 - 级别: ${level}, 值:`, value);

        try {
          const params = {
            pageNum: 1,
            pageSize: 1000
          };

          // 添加停车场类型参数
          if (selectedParkingType.value) {
            params.pType = selectedParkingType.value;
          }

          if (level === 0) {
            // 加载第一级：片区列表
            console.log('[Filter] 加载第一级 - 片区列表');
            console.log('[Filter] 请求参数:', params);

            const res = await request.get("/parking/parking_lot/list", { params });
            const list = Array.isArray(res) ? res : Array.isArray(res?.rows) ? res.rows : Array.isArray(res?.data) ? res.data : [];

            console.log('[Filter] 接口返回数据:', res);
            console.log('[Filter] 数据数量:', list.length);

            // 提取唯一的片区
            const gridMap = new Map();
            list.forEach(item => {
              const pianquId = item.pPianquId || item.PianquId || item.pianquId;
              const pianquName = item.pPianquName || item.PianquName || item.pianquName;
              if (pianquId && pianquName && !gridMap.has(pianquId)) {
                gridMap.set(pianquId, {
                  label: pianquName,
                  value: pianquId,
                  leaf: false
                });
              }
            });

            const nodes = Array.from(gridMap.values());
            console.log('[Filter] 片区列表:', nodes);
            console.log('='.repeat(60));
            resolve(nodes);

          } else if (level === 1) {
            // 加载第二级：街区列表
            params.pPianquId = value;
            console.log('[Filter] 加载第二级 - 街区列表');
            console.log('[Filter] 片区ID:', value);
            console.log('[Filter] 请求参数:', params);

            const res = await request.get("/parking/parking_lot/list", { params });
            const list = Array.isArray(res) ? res : Array.isArray(res?.rows) ? res.rows : Array.isArray(res?.data) ? res.data : [];

            console.log('[Filter] 接口返回数据:', res);
            console.log('[Filter] 数据数量:', list.length);

            // 提取唯一的街区
            const neighborhoodMap = new Map();
            list.forEach(item => {
              const jiequId = item.pJiequId || item.JiequId || item.jiequId;
              const jiequName = item.pJiequName || item.JiequName || item.jiequName;
              if (jiequId && jiequName && !neighborhoodMap.has(jiequId)) {
                neighborhoodMap.set(jiequId, {
                  label: jiequName,
                  value: jiequId,
                  leaf: false
                });
              }
            });

            const nodes = Array.from(neighborhoodMap.values());
            console.log('[Filter] 街区列表:', nodes);
            console.log('='.repeat(60));
            resolve(nodes);

          } else if (level === 2) {
            // 加载第三级：小区列表
            const parentData = node.parent?.data;
            params.pPianquId = parentData?.value;
            params.pJiequId = value;
            console.log('[Filter] 加载第三级 - 小区列表');
            console.log('[Filter] 片区ID:', params.pPianquId);
            console.log('[Filter] 街区ID:', value);
            console.log('[Filter] 请求参数:', params);

            const res = await request.get("/parking/parking_lot/list", { params });
            const list = Array.isArray(res) ? res : Array.isArray(res?.rows) ? res.rows : Array.isArray(res?.data) ? res.data : [];

            console.log('[Filter] 接口返回数据:', res);
            console.log('[Filter] 数据数量:', list.length);

            // 提取唯一的小区
            const communityMap = new Map();
            list.forEach(item => {
              const xiaoquId = item.pXiaoquId || item.XiaoquId || item.xiaoquId;
              const xiaoquName = item.pXiaoquName || item.XiaoquName || item.xiaoquName;
              if (xiaoquId && xiaoquName && !communityMap.has(xiaoquId)) {
                communityMap.set(xiaoquId, {
                  label: xiaoquName,
                  value: xiaoquId,
                  leaf: true
                });
              }
            });

            const nodes = Array.from(communityMap.values());
            console.log('[Filter] 小区列表:', nodes);
            console.log('='.repeat(60));
            resolve(nodes);
          }
        } catch (error) {
          console.error(`[Filter] 加载第${level + 1}级数据失败:`, error);
          console.log('='.repeat(60));
          resolve([]);
        }
      }
    };


    // 行政区选择变化处理
    const handleAreaChange = async (value) => {
      console.log('='.repeat(60));
      console.log('[Filter] 行政区选择变化:', value);
      selectedAreaPath.value = value || [];

      // 判断当前选择的级别
      const level = value ? value.length : 0;
      console.log(`[Filter] 当前选择级别: ${level}级`);

      // 清空停车场选择
      selectedParking.value = null;

      // 构建请求参数 - 逐层累加
      const params = {
        pageNum: 1,
        pageSize: 10
      };

      // 如果选择了停车场类型，添加到参数中
      if (selectedParkingType.value) {
        params.pType = selectedParkingType.value;
        console.log('[Filter] 停车场类型:', selectedParkingType.value);
      }

      // 根据不同级别添加对应的参数
      if (level >= 1) {
        // 第一级：片区（网格）
        params.pPianquId = value[0];
        console.log('[Filter] 片区ID:', value[0]);
      }

      if (level >= 2) {
        // 第二级：街区（居委）
        params.pJiequId = value[1];
        console.log('[Filter] 街区ID:', value[1]);
      }

      if (level >= 3) {
        // 第三级：小区
        params.pXiaoquId = value[2];
        console.log('[Filter] 小区ID:', value[2]);
      }

      // 调用接口获取筛选后的数据
      if (level > 0) {
        try {
          console.log(`[Filter] 第${level}级筛选 - 接口请求参数:`, params);

          const res = await request.get("/parking/parking_lot/list", { params });
          const list = Array.isArray(res) ? res : Array.isArray(res?.rows) ? res.rows : Array.isArray(res?.data) ? res.data : [];

          console.log(`[Filter] 第${level}级筛选 - 接口返回数据:`, res);
          console.log(`[Filter] 第${level}级筛选 - 结果数量:`, list.length);
          console.log(`[Filter] 第${level}级筛选 - 结果列表:`, list);
        } catch (error) {
          console.error(`[Filter] 第${level}级筛选 - 接口调用失败:`, error);
        }
      }

      console.log('='.repeat(60));

      // 重新加载停车场列表
      fetchParkingOptions();

      handleSearch();
    };

    // ========== 3. 停车场选择 ==========
    const parkingOptions = ref([]);
    const selectedParking = ref(null);
    const parkingSelected = computed(() => {
      const found = parkingOptions.value.find(p => p.value === selectedParking.value);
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
      { id: 3, colorCode: "#a33b0d", label: "车位紧张", filled: true },
      { id: 4, colorCode: "#e28140", label: "车位较紧张", filled: false },
      { id: 5, colorCode: "#90d4c0", label: "车位空闲", filled: false },
    ];

    const rightBoxData = computed(() => {
      return props.parkingDetail ? parkingSpaceStatusData : parkingTypeData;
    });

    // ========== 交互逻辑 ==========
    const toggleDropdown = (index) => {
      if (activeDropdown.value === index) {
        activeDropdown.value = null;
        return;
      }

      // 停车场下拉框(index=1)需要先选择行政区
      if (index === 1 && selectedAreaPath.value.length === 0) {
        console.log('[Filter] 请先选择行政区');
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
      console.log('='.repeat(60));
      console.log('[Filter] 停车场下拉框 - 选择数据详情');
      console.log('='.repeat(60));
      console.log('[选中的停车场对象]:', parking);
      console.log('[停车场名称 (label)]:', parking.label);
      console.log('[停车场ID (value)]:', parking.value);
      console.log('[停车场原始数据 (raw)]:', parking.raw);
      console.log('---');
      console.log('[当前所有停车场选项]:', parkingOptions.value);
      console.log('[停车场选项数量]:', parkingOptions.value.length);
      console.log('---');
      console.log('[当前选择的停车场类型]:', selectedParkingType.value);
      console.log('[当前选择的行政区路径]:', selectedAreaPath.value);
      console.log('='.repeat(60));

      selectedParking.value = parking.value;
      activeDropdown.value = null;

      // 调用 MapPanel 的 goToPoint 方法进行定位
      console.log('[Filter] 准备调用 goToPoint 定位到停车场');

      // 获取停车场坐标
      const rawData = parking.raw;
      const lng = rawData.pLongitude || rawData.longitude || rawData.pLng || rawData.lng;
      const lat = rawData.pLatitude || rawData.latitude || rawData.pLat || rawData.lat;

      console.log('[Filter] 停车场坐标信息:');
      console.log('  - 经度 (lng):', lng);
      console.log('  - 纬度 (lat):', lat);
      console.log('  - 原始数据字段:', Object.keys(rawData));

      if (lng && lat) {
        console.log('[Filter] 坐标有效，准备调用 goToPoint');

        // 获取地图实例
        const WAYZMap = window.WAYZMapInstance;

        if (!WAYZMap) {
          console.error('[Filter] WAYZMapInstance 未初始化');
          console.log('='.repeat(60));
        } else if (typeof WAYZMap.goToPoint !== "function") {
          console.error('[Filter] goToPoint 方法不存在');
          console.log('='.repeat(60));
        } else {
          console.log('[Filter] 地图实例已就绪，开始调用 goToPoint');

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

          console.log('[Filter] goToPoint 调用参数:', goToPointParams);

          try {
            WAYZMap.goToPoint(goToPointParams);
            console.log('[Filter] goToPoint 调用成功');
          } catch (error) {
            console.error('[Filter] goToPoint 调用失败:', error);
          }

          console.log('='.repeat(60));
        }
      } else {
        console.warn('[Filter] 停车场坐标缺失，无法定位');
        console.log('='.repeat(60));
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
          if (selectedAreaPath.value[0]) params.pPianquId = selectedAreaPath.value[0];
          if (selectedAreaPath.value[1]) params.pJiequId = selectedAreaPath.value[1];
          if (selectedAreaPath.value[2]) params.pXiaoquId = selectedAreaPath.value[2];
        }

        const res = await request.get("/parking/parking_lot/list", { params });
        const list = Array.isArray(res) ? res : Array.isArray(res?.rows) ? res.rows : Array.isArray(res?.data) ? res.data : [];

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
        const typeLabel = parkingTypes.find(t => t.value === selectedParkingType.value)?.label;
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
        const parkingLabel = parkingOptions.value.find(p => p.value === selectedParking.value)?.label;
        if (parkingLabel) params.pName = parkingLabel;
      }

      console.log('[Filter] 触发筛选，参数:', params);
      emit("search", params);
    };

    // 告警工单点击处理
    const handleAlertOrder = () => {
      console.log('[Filter] 点击告警工单按钮');
      showAlertDialog.value = true;
    };

    // ========== 组件挂载时初始化 ==========
    onMounted(() => {
      // 懒加载模式不需要在初始化时加载行政区数据
      // 数据会在用户点击级联选择器时动态加载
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
}

.parking-legend-container .right-box {
  margin: 0;
}

.filter-container {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
}

/* 下拉框样式 */
.dropdown-wrapper {
  display: flex;
  gap: 10px;
  align-items: center;
}

.filter-content {
  display: flex;
  gap: 8px;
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

/* 告警工单按钮框样式 */
.alert-order-box {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 10px;
}

.alert-order-btn {
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
  padding: 10px 30px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
}

.alert-order-btn:hover {
  background: linear-gradient(180deg, #5386ad33, #5386ad99 98.02%);
  box-shadow: 0 0 10px rgba(135, 198, 244, 0.5);
}

.btn-text {
  font-weight: 500;
  letter-spacing: 1px;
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
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
  border-radius: 0;

  .el-input__wrapper {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
  }

  .el-input__inner {
    color: #fff !important;
    background: transparent !important;
  }

  .el-input__inner::placeholder {
    color: rgba(255, 255, 255, 0.6) !important;
  }

  .el-icon {
    color: #fff !important;
  }
}

.el-cascader:hover {
  background: linear-gradient(180deg, #5386ad33, #5386ad88 98.02%);
}

.el-cascader-panel {
  --el-cascader-menu-border: transparent;
  --el-scrollbar-hover-bg-color: transparent;
  --el-cascader-node-background-hover: transparent;
  --el-text-color-regular: #d6e8ff;
  --el-text-color-secondary: #4892f336;

  .el-cascader-node__label {
    color: #d6e8ff;
  }
}

/* 级联选择器下拉面板背景样式 */
.el-cascader__dropdown {
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(
    180deg,
    rgba(135, 198, 244, 0.2) 0%,
    rgba(135, 198, 244, 0.7) 100%
  );
  border-image-slice: 1;
}

/* 级联选择器菜单样式 */
.el-cascader-menu {
  background: transparent;
  border-right: 1px solid rgba(135, 198, 244, 0.3);
}

/* 级联选择器选项悬停样式 */
.el-cascader-node:hover {
  background-color: rgba(64, 224, 255, 0.2);
}

/* 级联选择器选中选项样式 */
.el-cascader-node.is-active {
  background-color: rgba(64, 224, 255, 0.3);
  color: #40e0ff;
}
</style>
