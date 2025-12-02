<template>
  <div class="filter-container">
    <!-- 三个下拉框 -->
    <div class="dropdown-wrapper">
      <div
        class="dropdown-item"
        :class="{ active: activeDropdown === 0 }"
        @click="toggleDropdown(0)"
        v-click-outside="() => closeDropdown(0)"
      >
        <span>{{ selectedValues[0] }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === 0 }"></i>
        <div v-if="activeDropdown === 0" class="dropdown-menu">
          <div
            v-for="(option, index) in dropdownOptions[0]"
            :key="index"
            class="dropdown-option"
            :class="{ selected: selectedValues[0] === option }"
            @click.stop="selectOption(0, option)"
          >{{ option }}</div>
        </div>
      </div>
      <div
        class="dropdown-item"
        :class="{ active: activeDropdown === 1 }"
        @click="toggleDropdown(1)"
        v-click-outside="() => closeDropdown(1)"
      >
        <span>{{ selectedValues[1] }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === 1 }"></i>
        <div v-if="activeDropdown === 1" class="dropdown-menu">
          <div
            v-for="(option, index) in dropdownOptions[1]"
            :key="index"
            class="dropdown-option"
            :class="{ selected: selectedValues[1] === option }"
            @click.stop="selectOption(1, option)"
          >{{ option }}</div>
        </div>
      </div>
      <div
        class="dropdown-item"
        :class="{ active: activeDropdown === 2 }"
        @click="toggleDropdown(2)"
        v-click-outside="() => closeDropdown(2)"
      >
        <span>{{ selectedValues[2] }}</span>
        <i class="arrow-down" :class="{ rotate: activeDropdown === 2 }"></i>
        <div v-if="activeDropdown === 2" class="dropdown-menu">
          <div
            v-for="(option, index) in dropdownOptions[2]"
            :key="index"
            class="dropdown-option"
            :class="{ selected: selectedValues[2] === option }"
            @click.stop="selectOption(2, option)"
          >{{ option }}</div>
        </div>
      </div>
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
export default {
  name: 'Filter',
  setup() {
    const activeDropdown = ref(null);
    const selectedValues = ref(['小区停车场', '三林苑', '三林苑停车场']);
    const rightBoxData = ref([
      { id: 1, icon: house, label: '小区停车' },
      { id: 2, icon: shopping, label: '商业停车' },
      { id: 3, icon: round, label: '道路停车' },
      { id: 4, icon: company, label: '单位停车' },
    ]);
    const dropdownOptions = [
      ['小区停车场', '商业停车场', '道路停车场', '单位停车场'],
      ['三林苑', '其他小区1', '其他小区2', '其他小区3'],
      ['三林苑停车场', '停车场A', '停车场B', '停车场C'],
    ];

    const toggleDropdown = index => {
      if (activeDropdown.value === index) {
        activeDropdown.value = null;
      } else {
        activeDropdown.value = index;
      }
    };

    const closeDropdown = index => {
      if (activeDropdown.value === index) {
        activeDropdown.value = null;
      }
    };

    const selectOption = (index, option) => {
      selectedValues.value[index] = option;
      activeDropdown.value = null;
    };

    return {
      activeDropdown,
      selectedValues,
      dropdownOptions,
      toggleDropdown,
      rightBoxData,
      closeDropdown,
      selectOption,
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
  background-color: #014c84f5;
  padding: 8px 12px;
  font-size: 14px;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 150px;
  user-select: none;
}

.dropdown-item:hover {
}

.dropdown-item.active {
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
  background-color: #014c84f5;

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
  background: #014c84f5;
  padding: 10px 15px;
  align-items: center;
  height: fit-content;
}
.right-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #014c84f5;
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
.right-box-icon {
  width: 25px;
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
}

.display-box .value {
  color: #db3842;
  font-weight: 500;
  font-size: 16px;
  margin-left: auto;
}

/* 笔记本等较小屏幕自适应缩小 */
@media (max-width: 1280px), (max-height: 900px) {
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
}
</style>

