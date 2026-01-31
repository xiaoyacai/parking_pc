<template>
  <div class="camera-viewer">
    <div v-if="loading" class="camera-loading">
      <div class="spinner"></div>
      <p>加载摄像头中...</p>
    </div>
    <div v-else-if="error" class="camera-error">
      <p>⚠️ {{ error }}</p>
    </div>
    <div v-else-if="cameraList && cameraList.length > 0" class="camera-content">
      <!-- 摄像头名称 -->
      <div class="camera-title">
        {{ selectedCamera?.mName || `摄像头 ${selectedCameraCode}` }}
      </div>

      <!-- 摄像头播放器 -->
      <div class="camera-player">
        <video
          :id="`video_${selectedCameraCode}`"
          class="video-element"
          :key="selectedCameraCode"
          controls
          preload="auto"
        ></video>
      </div>

      <!-- 摄像头选择（多个摄像头时显示） -->
      <div class="camera-selector" v-if="cameraList.length > 1">
        <select v-model="selectedCameraCode" class="camera-select">
          <option v-for="cam in cameraList" :key="cam.mCode" :value="cam.mCode">
            {{ cam.mName || `摄像头 ${cam.mCode}` }}
          </option>
        </select>
      </div>
    </div>
    <div v-else class="camera-empty">
      <p>暂无可用摄像头</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { listMonitor } from "../api/bigscreen";

const props = defineProps({
  areaId: {
    type: [String, Number],
    default: null,
  },
  areaName: {
    type: String,
    default: "",
  },
  xiaoquId: {
    type: [String, Number],
    default: null,
  },
});

const loading = ref(false);
const error = ref("");
const cameraList = ref([]);
const selectedCameraCode = ref(null);
let playerInstance = null;

const selectedCamera = computed(() => {
  return cameraList.value.find((cam) => cam.mCode === selectedCameraCode.value);
});

const VIDEO_SERVER = "http://10.224.15.246:80";
const API_KEY = "6qbbgt1q";

const initializePlayer = () => {
  if (!selectedCamera.value) return;

  // 销毁旧播放器
  if (playerInstance) {
    try {
      playerInstance.destroy?.();
    } catch (e) {
      console.error("[CameraViewer] 销毁播放器出错:", e);
    }
    playerInstance = null;
  }

  // 等待 DOM 更新后初始化播放器
  setTimeout(() => {
    try {
      const videoId = `video_${selectedCameraCode.value}`;
      const videoElement = document.getElementById(videoId);

      if (!videoElement) {
        console.warn(`[CameraViewer] 找不到 video 元素: ${videoId}`);
        return;
      }

      // 检查 AZPlayerV2i 是否已加载
      if (typeof window.AZPlayerV2i !== "function") {
        console.warn("[CameraViewer] AZPlayerV2i 播放器未加载，请先加载脚本");
        loadPlayerScript();
        return;
      }

      // 初始化播放器 - 使用 mCode 作为 cameraId
      playerInstance = new window.AZPlayerV2i({
        video: videoId,
        cameraId: selectedCamera.value.mCode,
        accessKey: API_KEY,
        url: VIDEO_SERVER,
        displayInfo: true,
        restartOnError: false,
      });

      playerInstance.play();
      playerInstance.toggleMuted(true); // 默认静音
      console.log("[CameraViewer] 播放器初始化成功:", selectedCamera.value.mCode);
    } catch (err) {
      console.error("[CameraViewer] 播放器初始化失败:", err);
      error.value = "播放器初始化失败";
    }
  }, 100);
};

const loadPlayerScript = () => {
  if (window.AZPlayerV2i) {
    initializePlayer();
    return;
  }

  const script = document.createElement("script");
  script.src = "/azplayer/azplayer_v2i_20250725.min.js";
  script.onload = () => {
    console.log("[CameraViewer] AZPlayerV2i 脚本加载成功");
    initializePlayer();
  };
  script.onerror = () => {
    console.error("[CameraViewer] AZPlayerV2i 脚本加载失败");
    error.value = "播放器脚本加载失败";
  };
  document.head.appendChild(script);
};

const fetchCameras = async () => {
  loading.value = true;
  error.value = "";
  cameraList.value = [];

  try {
    // 使用 listMonitor API 获取摄像头列表
    const queryParams = {
      pageNum: 1,
      pageSize: 9999, // 设置分页为9999
    };

    // 只使用 xiaoquId 查询
    if (props.xiaoquId) {
      queryParams.xiaoquId = props.xiaoquId;
      console.log("[CameraViewer] 使用小区ID查询:", props.xiaoquId);
    }

    console.log("[CameraViewer] ========== 开始查询摄像头 ==========");
    console.log("[CameraViewer] 查询参数:", queryParams);
    console.log("[CameraViewer] Props传入的值:", {
      areaId: props.areaId,
      areaName: props.areaName,
      xiaoquId: props.xiaoquId,
      xiaoquId类型: typeof props.xiaoquId
    });
    console.log("[CameraViewer] 用于筛选的小区ID:", props.xiaoquId);

    const res = await listMonitor(queryParams);
    const data = res?.data || res;

    console.log("[CameraViewer] API 返回数据:", data);

    // 处理返回的数据结构
    let cameras = [];
    if (data?.rows && Array.isArray(data.rows)) {
      cameras = data.rows;
    } else if (Array.isArray(data)) {
      cameras = data;
    }

    console.log("[CameraViewer] 解析后的摄像头列表:", cameras);

    // 过滤出有效的摄像头（有 mCode 的）
    const beforeFilter = cameras.length;
    cameras = cameras.filter(cam => cam.mCode);
    console.log(`[CameraViewer] 过滤前: ${beforeFilter} 个, 过滤后: ${cameras.length} 个`);

    // 如果有小区ID，根据 xiaoquId 筛选摄像头
    if (props.xiaoquId && cameras.length > 0) {
      console.log(`[CameraViewer] ========== 开始筛选摄像头 ==========`);
      console.log(`[CameraViewer] 目标小区ID: ${props.xiaoquId} (类型: ${typeof props.xiaoquId})`);
      console.log("[CameraViewer] 筛选前所有摄像头的 xiaoquId:",
        cameras.map(c => ({
          mName: c.mName,
          mCode: c.mCode,
          xiaoquId: c.xiaoquId,
          xiaoquId类型: typeof c.xiaoquId
        })));

      const filteredCameras = cameras.filter(cam => {
        // 支持字符串和数字类型的比较
        const match = String(cam.xiaoquId) === String(props.xiaoquId);
        if (!match) {
          console.log(`[CameraViewer] ❌ 摄像头 ${cam.mName}(${cam.mCode}) 的 xiaoquId=${cam.xiaoquId} 不匹配，已过滤`);
        } else {
          console.log(`[CameraViewer] ✅ 摄像头 ${cam.mName}(${cam.mCode}) 的 xiaoquId=${cam.xiaoquId} 匹配成功`);
        }
        return match;
      });

      console.log(`[CameraViewer] 筛选后的摄像头数量: ${filteredCameras.length} 个`);
      if (filteredCameras.length > 0) {
        console.log("[CameraViewer] 筛选后的摄像头:",
          filteredCameras.map(c => ({ mName: c.mName, mCode: c.mCode, xiaoquId: c.xiaoquId })));
        cameras = filteredCameras;
      } else {
        console.warn(`[CameraViewer] ⚠️ 未找到 xiaoquId=${props.xiaoquId} 的摄像头`);
        cameras = [];
      }
      console.log("[CameraViewer] ==========================================");
    } else if (!props.xiaoquId) {
      console.warn("[CameraViewer] ⚠️ 没有传入小区ID，无法筛选摄像头");
    }

    if (cameras.length > 0) {
      console.log("[CameraViewer] 摄像头详情:", cameras.map(c => ({
        mCode: c.mCode,
        mName: c.mName,
        xiaoquId: c.xiaoquId,
        mStatus: c.mStatus
      })));
    }

    cameraList.value = cameras;

    if (cameras.length > 0) {
      // 默认选择第一个摄像头
      selectedCameraCode.value = cameras[0].mCode;
      console.log("[CameraViewer] 默认选择摄像头:", cameras[0].mCode);
    } else {
      error.value = props.areaId
        ? `区域 ${props.areaName || props.areaId} 暂无可用摄像头`
        : "未找到可用摄像头设备";
      console.warn("[CameraViewer] 未找到摄像头");
    }
  } catch (err) {
    console.error("[CameraViewer] 摄像头加载失败:", err);
    error.value = err?.message || "摄像头加载失败，请稍后重试";
  } finally {
    loading.value = false;
  }
};

// 监听选中摄像头变化，初始化播放器
watch(
  () => selectedCameraCode.value,
  () => {
    if (selectedCameraCode.value && !loading.value) {
      loadPlayerScript();
    }
  },
);

onMounted(() => {
  fetchCameras();
  // 预先加载播放器脚本
  loadPlayerScript();
});

onUnmounted(() => {
  // 销毁播放器
  if (playerInstance) {
    try {
      playerInstance.destroy?.();
      playerInstance = null;
    } catch (e) {
      console.error("[CameraViewer] 卸载时销毁播放器出错:", e);
    }
  }
});
</script>

<style scoped>
.camera-viewer {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: rgba(15, 23, 42, 0.5);
  border-radius: 6px;
  overflow: hidden;
}

.camera-loading,
.camera-error,
.camera-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-top-color: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 8px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.camera-error {
  color: #f87171;
}

.camera-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 12px;
  gap: 12px;
}

.camera-title {
  font-size: 16px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.95);
  text-align: center;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.camera-player {
  flex: 1;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  position: relative;
  overflow: hidden;
}

.video-element {
  width: 100%;
  height: 100%;
  background: #000;
}

.camera-selector {
  margin-top: 4px;
}

.camera-select {
  width: 100%;
  padding: 6px 8px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: white;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.camera-select:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.camera-select option {
  background: #1e293b;
  color: white;
}
</style>
