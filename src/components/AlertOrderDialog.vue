<template>
  <div v-if="visible" class="alert-dialog-overlay" @click.self="handleClose">
    <div class="alert-dialog">
      <!-- 标题栏 -->
      <div class="dialog-header">
        <h2 class="dialog-title">告警工单</h2>
        <button class="close-btn" @click="handleClose" title="关闭">✕</button>
      </div>

      <!-- 筛选区域 -->
      <div class="filter-section">
        <div class="filter-item">
          <label>告警类型</label>
          <select v-model="filters.eventType" @change="handleSearch">
            <option value="">告警类型</option>
            <option value="长期占位">长期占位</option>
            <option value="停车告警">停车告警</option>
            <option value="停车告警">停车告警</option>
          </select>
        </div>

        <div class="filter-item">
          <label>小区名称</label>
          <input
            v-model="filters.communityName"
            type="text"
            placeholder="小区名称"
            @input="handleSearch"
          />
        </div>

        <div class="filter-item">
          <label>状态</label>
          <select v-model="filters.status" @change="handleSearch">
            <option value="">状态</option>
            <option value="待提单">待提单</option>
            <option value="已提单">已提单</option>
            <option value="处置中">处置中</option>
          </select>
        </div>
      </div>

      <!-- 表格区域 -->
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>告警类型</th>
              <th>内容</th>
              <th>时间</th>
              <th>小区名称</th>
              <th>责任人</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in tableData" :key="item.id || index">
              <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
              <td>{{ item.eventType || '-' }}</td>
              <td>{{ item.eventName || '-' }}</td>
              <td>{{ getDisplayTime(item) }}</td>
              <td>{{ item.xiaoquName || '-' }}</td>
              <td>{{ item.fzrName || '-' }}</td>
              <td>{{ getStatusText(item.eventResults) }}</td>
            </tr>
            <tr v-if="tableData.length === 0">
              <td colspan="7" class="no-data">暂无数据</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页区域 -->
      <div class="pagination">
        <span class="total-info">共{{ total }}条</span>
        <button
          class="page-btn"
          :disabled="currentPage === 1"
          @click="handlePageChange(currentPage - 1)"
        >
          &lt;
        </button>
        <button
          v-for="page in visiblePages"
          :key="page"
          class="page-btn"
          :class="{ active: page === currentPage }"
          @click="handlePageChange(page)"
        >
          {{ page }}
        </button>
        <button
          class="page-btn"
          :disabled="currentPage === totalPages"
          @click="handlePageChange(currentPage + 1)"
        >
          &gt;
        </button>
        <span class="page-jump">
          前往
          <input
            v-model.number="jumpPage"
            type="number"
            min="1"
            :max="totalPages"
            @keyup.enter="handleJumpPage"
          />
          页
        </span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue';
import { getParkingEventList } from '../api/bigscreen';

export default {
  name: 'AlertOrderDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:visible', 'close'],
  setup(props, { emit }) {
    // 筛选条件
    const filters = ref({
      eventType: '',
      communityName: '',
      status: ''
    });

    // 表格数据
    const tableData = ref([]);
    const total = ref(0);
    const currentPage = ref(1);
    const pageSize = ref(8);
    const jumpPage = ref(1);

    // 计算总页数
    const totalPages = computed(() => {
      return Math.ceil(total.value / pageSize.value) || 1;
    });

    // 计算可见页码
    const visiblePages = computed(() => {
      const pages = [];
      const maxVisible = 3;
      let start = Math.max(1, currentPage.value - 1);
      let end = Math.min(totalPages.value, start + maxVisible - 1);

      if (end - start < maxVisible - 1) {
        start = Math.max(1, end - maxVisible + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      return pages;
    });

    // 加载数据
    const loadData = async () => {
      try {
        const params = {
          pageNum: currentPage.value,
          pageSize: pageSize.value,
          ...filters.value
        };

        // 移除空值参数
        Object.keys(params).forEach(key => {
          if (params[key] === '' || params[key] === null || params[key] === undefined) {
            delete params[key];
          }
        });

        console.log('[AlertOrderDialog] 请求参数:', params);
        const response = await getParkingEventList(params);
        console.log('[AlertOrderDialog] 响应数据:', response);

        if (response && response.code === 200) {
          tableData.value = response.rows || response.data || [];
          total.value = response.total || 0;
        } else {
          console.warn('[AlertOrderDialog] 接口返回异常:', response);
          tableData.value = [];
          total.value = 0;
        }
      } catch (error) {
        console.error('[AlertOrderDialog] 加载数据失败:', error);
        tableData.value = [];
        total.value = 0;
      }
    };

    // 搜索
    const handleSearch = () => {
      currentPage.value = 1;
      loadData();
    };

    // 翻页
    const handlePageChange = (page) => {
      if (page < 1 || page > totalPages.value) return;
      currentPage.value = page;
      jumpPage.value = page;
      loadData();
    };

    // 跳转页码
    const handleJumpPage = () => {
      if (jumpPage.value >= 1 && jumpPage.value <= totalPages.value) {
        handlePageChange(jumpPage.value);
      }
    };

    // 关闭弹窗
    const handleClose = () => {
      emit('update:visible', false);
      emit('close');
    };

    // 获取显示时间：优先显示 updateTime，如果没有则显示 createTime
    const getDisplayTime = (item) => {
      if (item.updateTime) {
        return item.updateTime;
      }
      if (item.createTime) {
        return item.createTime;
      }
      return '-';
    };

    // 获取状态文本：根据 eventResults 字段值转换为对应的状态文本
    const getStatusText = (eventResults) => {
      if (eventResults === 0 || eventResults === '0') {
        return '待接单';
      }
      if (eventResults === 1 || eventResults === '1') {
        return '处置中';
      }
      if (eventResults === 2 || eventResults === '2') {
        return '已处置';
      }
      return '-';
    };

    // 监听弹窗显示状态
    watch(() => props.visible, (newVal) => {
      if (newVal) {
        // 弹窗打开时加载数据
        currentPage.value = 1;
        jumpPage.value = 1;
        filters.value = {
          eventType: '',
          communityName: '',
          status: ''
        };
        loadData();
      }
    });

    return {
      filters,
      tableData,
      total,
      currentPage,
      pageSize,
      jumpPage,
      totalPages,
      visiblePages,
      handleSearch,
      handlePageChange,
      handleJumpPage,
      handleClose,
      getDisplayTime,
      getStatusText
    };
  }
};
</script>

<style scoped>
.alert-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(4px);
  pointer-events: auto;
}

.alert-dialog {
  width: 90%;
  max-width: 1200px;
  background: linear-gradient(180deg, #0a2540 0%, #0d3a5f 100%);
  border: 2px solid #3cdace;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  overflow: hidden;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 24px;
  background: url('../assets/images/header.png') no-repeat center center;
  background-size: cover;
  border-bottom: 1px solid rgba(60, 218, 206, 0.3);
  position: relative;
}

.dialog-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: 2px;
  text-align: center;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 24px;
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
}

.filter-section {
  display: flex;
  gap: 16px;
  padding: 20px 24px;
  background: rgba(30, 131, 186, 0.1);
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-item label {
  color: #ffffff;
  font-size: 14px;
  white-space: nowrap;
}

.filter-item select,
.filter-item input {
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(60, 218, 206, 0.3);
  border-radius: 4px;
  color: #ffffff;
  font-size: 14px;
  min-width: 150px;
  outline: none;
  transition: all 0.3s ease;
}

.filter-item select:focus,
.filter-item input:focus {
  border-color: #3cdace;
  background: rgba(255, 255, 255, 0.15);
}

.filter-item select option {
  background: #0a2540;
  color: #ffffff;
}

.table-container {
  flex: 1;
  overflow-y: auto;
  padding: 0 24px;
  margin: 20px 0;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  color: #ffffff;
  border: 1px solid rgba(60, 218, 206, 0.3);
}

.data-table thead {
  position: sticky;
  top: 0;
  background: rgba(30, 131, 186, 0.3);
  z-index: 1;
}

.data-table th {
  padding: 12px 16px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #3cdace;
  border-bottom: 2px solid rgba(60, 218, 206, 0.3);
}

.data-table th:first-child {
  border-right: 1px solid rgba(60, 218, 206, 0.3);
}

.data-table td {
  padding: 12px 16px;
  text-align: center;
  font-size: 13px;
  border-bottom: 1px solid rgba(60, 218, 206, 0.1);
}

.data-table td:first-child {
  border-right: 1px solid rgba(60, 218, 206, 0.2);
}

.data-table tbody tr {
  transition: background 0.3s ease;
}

.data-table tbody tr:hover {
  background: rgba(60, 218, 206, 0.1);
}

.no-data {
  padding: 40px !important;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px 24px;
  background: rgba(30, 131, 186, 0.1);
  border-top: 1px solid rgba(60, 218, 206, 0.2);
}

.total-info {
  color: #ffffff;
  font-size: 14px;
  margin-right: auto;
}

.page-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(60, 218, 206, 0.3);
  border-radius: 4px;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.page-btn:hover:not(:disabled) {
  background: rgba(60, 218, 206, 0.2);
  border-color: #3cdace;
}

.page-btn.active {
  background: #3cdace;
  border-color: #3cdace;
  color: #0a2540;
  font-weight: 600;
}

.page-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.page-jump {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ffffff;
  font-size: 14px;
}

.page-jump input {
  width: 50px;
  padding: 6px 8px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(60, 218, 206, 0.3);
  border-radius: 4px;
  color: #ffffff;
  font-size: 14px;
  text-align: center;
  outline: none;
}

.page-jump input:focus {
  border-color: #3cdace;
  background: rgba(255, 255, 255, 0.15);
}

/* 滚动条美化 */
.table-container::-webkit-scrollbar {
  width: 8px;
}

.table-container::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb {
  background: rgba(60, 218, 206, 0.3);
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb:hover {
  background: rgba(60, 218, 206, 0.5);
}
</style>
