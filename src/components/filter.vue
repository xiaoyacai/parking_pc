<template>
  <div class="filter-container">
    <!-- 三个下拉框 + 查询按钮 -->
    <div class="dropdown-wrapper">
      <div class="dropdown-item" :class="{ active: activeDropdown === 0 }" @click="toggleDropdown(0)"
        v-click-outside="() => closeDropdown(0)">
        <span>{{ selectedValues[0] }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === 0 }"></i>
        <div v-if="activeDropdown === 0" class="dropdown-menu">
          <div v-for="(option, index) in dropdownOptions[0]" :key="option.value ?? index" class="dropdown-option"
            :class="{ selected: selectedDeptIds[0] === option.value }" @click.stop="selectOption(0, option)">{{
              option.label }}</div>
        </div>
      </div>
      <div class="dropdown-item" :class="{ active: activeDropdown === 1 }" @click="toggleDropdown(1)"
        v-click-outside="() => closeDropdown(1)">
        <span>{{ selectedValues[1] }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === 1 }"></i>
        <div v-if="activeDropdown === 1" class="dropdown-menu">
          <div v-for="(option, index) in dropdownOptions[1]" :key="option.value ?? index" class="dropdown-option"
            :class="{ selected: selectedDeptIds[1] === option.value }" @click.stop="selectOption(1, option)">{{
              option.label }}</div>
        </div>
      </div>
      <div class="dropdown-item" :class="{ active: activeDropdown === 2 }" @click="toggleDropdown(2)"
        v-click-outside="() => closeDropdown(2)">
        <span>{{ selectedValues[2] }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === 2 }"></i>
        <div v-if="activeDropdown === 2" class="dropdown-menu">
          <div v-for="(option, index) in dropdownOptions[2]" :key="option.value ?? index" class="dropdown-option"
            :class="{ selected: selectedDeptIds[2] === option.value }" @click.stop="selectOption(2, option)">{{
              option.label }}</div>
        </div>
      </div>
      <button class="dropdown-query-button" @click.stop="handleSearch">查询</button>
    </div>
    <div class="filter-content">
      <!-- 两个显示框 -->
      <div class="display-boxes">
        <img src="../assets/images/warning.png" alt="warning" class="warning-icon" />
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
      <div class="right-box">
        <p>图例</p>
        <div class="right-box-item" v-for="item in rightBoxData" :key="item.id">
          <img :src="item.icon" alt="icon" class="right-box-icon" />
          <span class="right-box-label">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import shopping from '../assets/images/shopping.png';
import round from '../assets/images/round.png';
import house from '../assets/images/house.png';
import company from '../assets/images/company.png';
import request from '../utils/request';

export default {
  name: 'Filter',
  setup(props, { emit }) {
    const activeDropdown = ref(null);
    // 下拉显示的文字
    const selectedValues = ref(['请选择', '请选择', '请选择']);
    // 每级选中的 deptId
    const selectedDeptIds = ref([null, null, null]);
    // 每个下拉框的选项列表（接口返回的数据做过格式化）
    const dropdownOptions = ref([[], [], []]);

    const rightBoxData = ref([
      { id: 1, icon: house, label: '小区停车' },
      { id: 2, icon: shopping, label: '商业停车' },
      { id: 3, icon: round, label: '道路停车' },
      { id: 4, icon: company, label: '单位停车' },
    ]);

    // 根据 id 调用 /system/dept/deptList/{id}，并格式化为下拉选项
    const fetchDeptOptions = async (level, id) => {
      try {
        const res = await request.get(`/system/dept/deptList/${id}`);
        // 兼容两种常见返回结构：直接数组 或 { data: [] }
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];

        dropdownOptions.value[level] = list.map((item, index) => {
          const label = item.deptName || item.name || item.label || `选项${index + 1}`;
          const value = item.deptId ?? item.id ?? item.value ?? index;
          return {
            label,
            value,
            raw: item,
          };
        });
      } catch (error) {
        console.error('获取部门列表失败:', error);
        dropdownOptions.value[level] = [];
      }
    };

    const toggleDropdown = async index => {
      // 再次点击关闭
      if (activeDropdown.value === index) {
        activeDropdown.value = null;
        return;
      }

      if (index === 0) {
        // 第一个下拉框：点击时直接用 id = 100 调接口
        await fetchDeptOptions(0, 100);
      } else if (index === 1) {
        // 第二个下拉框：需要第一项已选择 deptId
        const parentId = selectedDeptIds.value[0];
        if (!parentId) {
          // 没有上一级选择就不展开
          return;
        }
        await fetchDeptOptions(1, parentId);
      } else if (index === 2) {
        // 第三个下拉框：需要第二项已选择 deptId
        const parentId = selectedDeptIds.value[1];
        if (!parentId) {
          return;
        }
        await fetchDeptOptions(2, parentId);
      }

      activeDropdown.value = index;
    };

    const closeDropdown = index => {
      if (activeDropdown.value === index) {
        activeDropdown.value = null;
      }
    };

    const selectOption = (index, option) => {
      selectedValues.value[index] = option.label;
      selectedDeptIds.value[index] = option.value;

      // 当选择上级时，清空下级的选择与选项
      if (index === 0) {
        selectedValues.value[1] = '请选择';
        selectedValues.value[2] = '请选择';
        selectedDeptIds.value[1] = null;
        selectedDeptIds.value[2] = null;
        dropdownOptions.value[1] = [];
        dropdownOptions.value[2] = [];
      } else if (index === 1) {
        selectedValues.value[2] = '请选择';
        selectedDeptIds.value[2] = null;
        dropdownOptions.value[2] = [];
      }

      activeDropdown.value = null;
    };

    // 点击“查询”按钮时，把当前选择的层级 id 往外抛
    const handleSearch = () => {
      const id =
        selectedDeptIds.value[2] ?? selectedDeptIds.value[1] ?? selectedDeptIds.value[0] ?? null;
      emit('search', id);
    };

    return {
      activeDropdown,
      selectedValues,
      selectedDeptIds,
      dropdownOptions,
      toggleDropdown,
      rightBoxData,
      closeDropdown,
      selectOption,
      handleSearch,
    };
  },
  directives: {
    'click-outside': {
      mounted(el, binding) {
        el.clickOutsideEvent = event => {
          if (!(el === event.target || el.contains(event.target))) {
            binding.value();
          }
        };
        document.addEventListener('click', el.clickOutsideEvent);
      },
      unmounted(el) {
        document.removeEventListener('click', el.clickOutsideEvent);
      },
    },
  },
};
</script>

<style scoped>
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
  border-image-source: linear-gradient(180deg, rgba(135, 198, 244, .2) 0%, rgba(135, 198, 244, .7) 100%);
  border-image-slice: 1;
  padding: 8px 12px;
  font-size: 14px;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 150px;
  user-select: none;
}

.dropdown-query-button {
  background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
  border: 1px solid;
  border-image-source: linear-gradient(180deg, rgba(135, 198, 244, .2) 0%, rgba(135, 198, 244, .7) 100%);
  border-image-slice: 1;
  padding: 8px 12px;
  font-size: 14px;
  color: #fff;

  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 80px;
}

.dropdown-query-button:hover {
  background-color: rgba(64, 224, 255, 0.3);
}

.dropdown-item:hover {}

.dropdown-item.active {}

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
  border-image-source: linear-gradient(180deg, rgba(135, 198, 244, .2) 0%, rgba(135, 198, 244, .7) 100%);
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
  border-image-source: linear-gradient(180deg, rgba(135, 198, 244, .2) 0%, rgba(135, 198, 244, .7) 100%);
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
  border-image-source: linear-gradient(180deg, rgba(135, 198, 244, .2) 0%, rgba(135, 198, 244, .7) 100%);
  border-image-slice: 1;
  padding: 10px 15px;
  align-items: flex-end;
  text-align: right;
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

/* 笔记本等较小屏幕自适应缩小 */
/* @media (max-width: 1280px),
(max-height: 900px) {
  .filter-container {
    gap: 6px;
    margin-top: 6px;
  }

  .dropdown-wrapper {
    gap: 6px;
  }

  .filter-content {
    gap: 6px;
  }

  .dropdown-item {
    padding: 6px 10px;
    font-size: 12px;
    min-width: 120px;
  }

  .dropdown-option {
    padding: 8px 10px;
    font-size: 12px;
  }

  .display-boxes {
    gap: 6px;
    padding: 8px 10px;
  }

  .display-box {
    gap: 6px;
    font-size: 12px;
  }

  .display-box .value {
    font-size: 14px;
  }

  .warning-icon {
    width: 36px;
    height: auto;
  }

  .right-box {
    gap: 5px;
    padding: 8px 10px;
  }

  .right-box p {
    font-size: 12px;
    margin: 0;
  }

  .right-box-item {
    gap: 5px;
    font-size: 12px;
  }

  .right-box-icon {
    width: 20px;
  }
} */
</style>
