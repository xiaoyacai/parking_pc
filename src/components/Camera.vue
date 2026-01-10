<template>
  <div class="camera-debug">
    <h2>Camera 接口调试</h2>
    <div style="margin-bottom: 8px">
      <button @click="fetchCamera" :disabled="loading">
        {{ loading ? "请求中..." : "请求 getCamera" }}
      </button>
      <button @click="clear" style="margin-left: 8px">清空</button>
    </div>

    <div v-if="error" style="color: #c00; margin-bottom: 8px">
      错误：{{ error }}
    </div>

    <div v-if="responseRaw" style="margin-bottom: 12px">
      <strong>响应（raw）</strong>
      <pre
        style="
          background: #f6f8fa;
          padding: 8px;
          border: 1px solid #e1e4e8;
          overflow: auto;
          max-height: 300px;
        "
        >{{ responseRawString }}
            </pre
      >
    </div>

    <div v-if="responseData">
      <strong>响应（data 部分，若存在）</strong>
      <pre
        style="
          background: #fff8dc;
          padding: 8px;
          border: 1px solid #e1e4e8;
          overflow: auto;
          max-height: 300px;
        "
        >{{ responseDataString }}
            </pre
      >
    </div>

    <div v-if="!responseRaw && !loading && !error" style="color: #666">
      尚未请求或无返回数据
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";

import { getCamera } from "../api/bigscreen"; // <-- 根据项目调整此路径

const loading = ref(false);
const error = ref("");
const responseRaw = ref(null); // 整个响应对象（可能包含 status, headers, data 等）
const responseData = ref(null); // 常用的 data 部分

const responseRawString = computed(() => {
  try {
    return JSON.stringify(responseRaw.value, null, 2);
  } catch {
    return String(responseRaw.value);
  }
});
const responseDataString = computed(() => {
  try {
    return JSON.stringify(responseData.value, null, 2);
  } catch {
    return String(responseData.value);
  }
});

async function fetchCamera() {
  loading.value = true;
  error.value = "";
  responseRaw.value = null;
  responseData.value = null;

  try {
    const res = await getCamera();
    // 支持 axios 风格（res.data）和直接返回数据的情况
    responseRaw.value = res;
    responseData.value = res && res.data !== undefined ? res.data : res;
    console.log("getCamera response:", res);
  } catch (err) {
    console.error("getCamera error:", err);
    error.value = err?.message || String(err);
  } finally {
    loading.value = false;
  }
}

function clear() {
  loading.value = false;
  error.value = "";
  responseRaw.value = null;
  responseData.value = null;
}

onMounted(() => {
  // 页面加载时自动请求一次（如不需要可删除）
  fetchCamera();
});
</script>

<style scoped>
.camera-debug button {
  padding: 6px 10px;
  border: 1px solid #d1d5db;
  background: #fff;
  cursor: pointer;
}
.camera-debug button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>