<template>
  <div class="map-panel">
    <!-- 地图 iframe，必须使用 id="myiframe"，远程 wayzmap.html 与 wayzmap.js 域名保持一致，便于 postMessage 校验 -->
    <iframe
      id="myiframe"
      src="http://10.220.111.128:18003/basemap-dongming/wayzmap.html"
      frameborder="0"
    ></iframe>

    <!-- 散点摄像头弹窗 -->
    <div
      v-if="showScatterCameraPopup"
      class="scatter-camera-popup"
      :style="scatterCameraPopupStyle"
    >
      <div class="popup-header">
        <h3>{{ selectedScatterData?.areaName || "停车区域" }}</h3>
        <button class="close-btn" @click="closeScatterCameraPopup" title="关闭">
          ✕
        </button>
      </div>
      <div class="popup-content">
        <!-- 摄像头查看器 -->
        <CameraViewer
          :areaId="selectedScatterData?.areaId"
          :areaName="selectedScatterData?.areaName"
          :xiaoquId="selectedScatterData?.xiaoquId"
        />
      </div>
    </div>

    <!-- 车位状态图例 -->
    <div v-if="isInParkingLot" class="parking-legend">
      <div class="legend-item">
        <span class="color-code">#40735d</span>
        <div class="color-box" style="background-color: #40735d"></div>
        <span class="legend-label">空闲车位</span>
      </div>
      <div class="legend-item">
        <span class="color-code">#95587b</span>
        <div class="color-box" style="background-color: #95587b"></div>
        <span class="legend-label">占用车位</span>
      </div>
      <div class="legend-item">
        <span class="color-code">#a33b0d</span>
        <div
          class="color-box"
          style="background-color: #a33b0d; border: 2px solid #a33b0d"
        ></div>
        <span class="legend-label">车位紧张</span>
      </div>
      <div class="legend-item">
        <span class="color-code">#e28140</span>
        <div
          class="color-box"
          style="background-color: transparent; border: 2px solid #e28140"
        ></div>
        <span class="legend-label">车位较紧张</span>
      </div>
      <div class="legend-item">
        <span class="color-code">#90d4c0</span>
        <div
          class="color-box"
          style="background-color: transparent; border: 2px solid #90d4c0"
        ></div>
        <span class="legend-label">车位空闲</span>
      </div>
    </div>

    <!-- goToPoint 测试工具 -->
    <div class="goto-test-panel">
      <div class="test-title">goToPoint 测试</div>
      <div class="test-inputs">
        <input
          v-model="testLng"
          type="text"
          placeholder="经度 (lng)"
          class="test-input"
        />
        <input
          v-model="testLat"
          type="text"
          placeholder="纬度 (lat)"
          class="test-input"
        />
        <input
          v-model="testZoom"
          type="text"
          placeholder="缩放级别 (可选)"
          class="test-input"
        />
      </div>
      <button @click="testGoToPoint" class="test-button">
        测试 goToPoint
      </button>
    </div>
  </div>
</template>

<script>
import { onMounted, onUnmounted, watch, ref, computed } from "vue";
import redioParking from "../../redio_parking.json";
import Camera from "./Camera.vue";
import CameraViewer from "./CameraViewer.vue";
import {
  getSpaceInfo,
  getParkingLotList,
  getParkingLotDetail,
  getParkingAreaDetail,
  getParkingAreaList,
  listMonitor,
} from "../api/bigscreen";

export default {
  name: "MapPanel",
  components: {
    CameraViewer,
  },
  props: {
    selectedDeptId: {
      type: [Number, String],
      default: null,
    },
    // 级联筛选参数，用于过滤地图高亮
    selectedFilters: {
      type: Object,
      default: null,
    },
  },
  emits: ["spaceCountUpdate", "enter-community", "map-loaded"],
  setup(props, { emit }) {
    // 弹窗相关状态
    const showParkingPopup = ref(false);
    const selectedParking = ref(null);
    const popupPosition = ref({ x: 0, y: 0 });
    const popupAnchorCoord = ref(null); // 记录弹窗锚点经纬度

    // 散点摄像头弹窗状态
    const showScatterCameraPopup = ref(false);
    const selectedScatterData = ref(null);
    const scatterCameraPopupPosition = ref({ x: 200, y: 100 });
    const scatterCameraPopupAnchorCoord = ref(null); // 记录摄像头弹窗锚点经纬度

    // goToPoint 测试变量
    const testLng = ref('116.404');
    const testLat = ref('39.915');
    const testZoom = ref('15');

    const popupStyle = computed(() => ({
      left: `${popupPosition.value.x}px`,
      top: `${popupPosition.value.y}px`,
    }));

    const scatterCameraPopupStyle = computed(() => ({
      left: `${scatterCameraPopupPosition.value.x}px`,
      top: `${scatterCameraPopupPosition.value.y}px`,
    }));

    // 判断是否进入了停车场
    const isInParkingLot = computed(() => {
      return (
        currentParkingLotId.value !== null && currentParkingLotId.value !== ""
      );
    });

    const calculateUsageRate = (parking) => {
      if (!parking) return 0;
      const total = parking.pSpacecount || 0;
      const used = parking.pUsedcount || 0;
      if (total === 0) return 0;
      return Math.round((used / total) * 100);
    };

    const showParkingPopupOnMap = (parking) => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.showPopup !== "function") return;

      const coord = getLotLngLat(parking);
      if (!coord) return;

      const [lng, lat] = coord;
      const usageRate = calculateUsageRate(parking);

      const content = `
        <div style="width: 420px; background: rgba(36, 92, 139, 0.9); border-radius: 0; border-left: 3px solid #1e83ba; border-right: 3px solid #1e83ba; color: white; font-family: 'Microsoft YaHei', Arial, sans-serif; overflow: hidden; box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45); clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px)); position: relative; margin-top: -280px; margin-left: -210px;">
          <div style="position: absolute; top: 0; left: 0; right: 0; height: 3px; background: linear-gradient(90deg, #1e83ba 0%, #3cdace 50%, #1e83ba 100%); clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 100%, 0 100%);"></div>
          <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 3px; background: linear-gradient(90deg, #1e83ba 0%, #3cdace 50%, #1e83ba 100%); clip-path: polygon(0 0, 100% 0, 100% 100%, 18px 100%);"></div>
          <div style="display: flex; align-items: center; padding: 18px 20px; gap: 12px; margin-top: 16px; margin-left: 3%; margin-right: 3%; border-bottom: 1px solid rgba(255, 255, 255, 0.15); background: linear-gradient(90deg, #267cc6 0%, #267cc6 90%, rgba(38, 124, 198, 0) 100%);">
            <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADoAAABJCAYAAABsDTVHAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyNpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTQ4IDc5LjE2NDAzNiwgMjAxOS8wOC8xMy0wMTowNjo1NyAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIDIxLjAgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOjY3RTZEODQxRjc0NDExRjBBNjhERjY2Qzk1MzE3Nzk1IiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOjY3RTZEODQyRjc0NDExRjBBNjhERjY2Qzk1MzE3Nzk1Ij4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6NjdFNkQ4M0ZGNzQ0MTFGMEE2OERGNjZDOTUzMTc3OTUiIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6NjdFNkQ4NDBGNzQ0MTFGMEE2OERGNjZDOTUzMTc3OTUiLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz4gp3bEAAAWNklEQVR42tRbCXhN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" alt="parking" style="width: 32px; height: 32px; flex-shrink: 0;" />
            <div style="flex: 1; display: flex; align-items: center;">
              <span style="font-size: 17px; font-weight: 600; line-height: 1.3; color: #ffffff;">${parking.pName || "停车场"}</span>
            </div>
            <span onclick="window.parent?.postMessage({ type: 'parkingEnterClick' }, '*');" style="padding: 0; background: transparent; color: #ffffff; font-size: 18px; font-weight: 600; border-radius: 0; margin-right: 8px; white-space: nowrap; cursor: pointer;" onmouseover="this.style.opacity='0.95'" onmouseout="this.style.opacity='1'">进入小区停车场</span>
          </div>
          <div style="padding: 22px 20px; display: flex; flex-direction: column; gap: 16px;">
            <div style="display: flex; align-items: center; font-size: 15px; line-height: 1.6;">
              <span style="min-width: 130px; opacity: 0.92; font-weight: 400; color: rgba(255, 255, 255, 0.9);">泊车位：</span>
              <span style="flex: 1; font-weight: 500; font-size: 15px; color: #ffffff;">${parking.pSpacecount || 0}</span>
            </div>
            <div style="display: flex; align-items: center; font-size: 15px; line-height: 1.6;">
              <span style="min-width: 130px; opacity: 0.92; font-weight: 400; color: rgba(255, 255, 255, 0.9);">泊车位使用率：</span>
              <span style="flex: 1; font-weight: 500; font-size: 15px; color: #ffffff;">${usageRate}%</span>
            </div>
            <div style="display: flex; align-items: center; font-size: 15px; line-height: 1.6;">
              <span style="min-width: 130px; opacity: 0.92; font-weight: 400; color: rgba(255, 255, 255, 0.9);">地址：</span>
              <span style="flex: 1; font-weight: 500; font-size: 15px; color: #ffffff;">${parking.pAddress || "-"}</span>
            </div>
            <div style="display: flex; align-items: center; font-size: 15px; line-height: 1.6;">
              <span style="min-width: 130px; opacity: 0.92; font-weight: 400; color: rgba(255, 255, 255, 0.9);">停车场负责人：</span>
              <span style="flex: 1; font-weight: 500; font-size: 15px; color: #ffffff;">${parking.pWuyeFzrName || parking.pWuyeFzr || "-"}</span>
            </div>
          </div>
        </div>
      `;

      try {
        WAYZMap.showPopup([
          {
            x: lng,
            y: lat,
            content: content,
            id: "parking-popup",
          },
        ]);
        console.log("[MapPanel] 地图弹窗已显示在坐标", [lng, lat]);
      } catch (e) {
        console.error("[MapPanel] showPopup 失败:", e);
      }
    };

    const closeMapPopup = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (WAYZMap && typeof WAYZMap.closePopup === "function") {
        try {
          WAYZMap.closePopup();
        } catch (e) {
          console.warn("[MapPanel] closePopup 失败:", e);
        }
      }
    };

    // 更新摄像头弹窗位置（跟随地图移动）
    const updateScatterCameraPopupPosition = () => {
      if (
        !showScatterCameraPopup.value ||
        !scatterCameraPopupAnchorCoord.value
      ) {
        return;
      }

      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.lngLatToPixel !== "function") {
        return;
      }

      try {
        const [lng, lat] = scatterCameraPopupAnchorCoord.value;
        const pixel = WAYZMap.lngLatToPixel(lng, lat);

        if (pixel && pixel.x !== undefined && pixel.y !== undefined) {
          const popupHeight = 500;
          const popupWidth = 500;
          const iconHeight = 40;
          const offset = 5;

          let popupX = pixel.x - popupWidth / 2;
          let popupY = pixel.y - iconHeight / 2 - popupHeight - offset;

          // 边界检查
          if (popupX < 10) popupX = 10;
          if (popupX + popupWidth > window.innerWidth - 10) {
            popupX = window.innerWidth - popupWidth - 10;
          }
          if (popupY < 10) {
            popupY = pixel.y + offset;
          }

          scatterCameraPopupPosition.value = { x: popupX, y: popupY };
        }
      } catch (e) {
        console.warn("[MapPanel] 更新摄像头弹窗位置失败:", e);
      }
    };

    // 关闭摄像头弹窗
    const closeScatterCameraPopup = () => {
      showScatterCameraPopup.value = false;
      scatterCameraPopupAnchorCoord.value = null;
      selectedScatterData.value = null;
    };

    // 显示摄像头弹窗（使用地图原生弹窗）
    const showCameraPopupOnMap = async (
      areaData,
      areaName,
      areaId,
      xiaoquId,
    ) => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.showPopup !== "function") return;

      // 添加详细的调试日志
      console.log("[MapPanel] showCameraPopupOnMap 调用参数:");
      console.log("[MapPanel] areaData =", areaData);
      console.log("[MapPanel] areaData.pointX =", areaData?.pointX);
      console.log("[MapPanel] areaData.pointY =", areaData?.pointY);
      console.log("[MapPanel] areaData.attributes =", areaData?.attributes);

      const coord = getAreaLngLat(areaData);
      console.log("[MapPanel] getAreaLngLat 返回值 =", coord);

      if (!coord) {
        console.warn("[MapPanel] 无法获取区域坐标");
        console.warn(
          "[MapPanel] areaData 完整内容:",
          JSON.stringify(areaData, null, 2),
        );
        return;
      }

      const [lng, lat] = coord;

      // 创建摄像头弹窗的 HTML 内容（第一部分：容器和标题）
      const content = `
        <div id="camera-popup-container" style="width: 500px; background: rgba(36, 92, 139, 0.9); border-radius: 0; border-left: 3px solid #1e83ba; border-right: 3px solid #1e83ba; color: white; font-family: 'Microsoft YaHei', Arial, sans-serif; overflow: hidden; box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45); clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px)); position: relative; margin-top: -400px; margin-left: -250px;">
          <div style="position: absolute; top: 0; left: 0; right: 0; height: 3px; background: linear-gradient(90deg, #1e83ba 0%, #3cdace 50%, #1e83ba 100%); clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 100%, 0 100%);"></div>
          <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 3px; background: linear-gradient(90deg, #1e83ba 0%, #3cdace 50%, #1e83ba 100%); clip-path: polygon(0 0, 100% 0, 100% 100%, 18px 100%);"></div>

          <div style="display: flex; align-items: center; padding: 18px 20px; gap: 12px; margin-top: 16px; margin-left: 3%; margin-right: 3%; border-bottom: 1px solid rgba(255, 255, 255, 0.15); background: linear-gradient(90deg, #267cc6 0%, #267cc6 90%, rgba(38, 124, 198, 0) 100%);">
            <div style="flex: 1; display: flex; align-items: center;">
              <span style="font-size: 17px; font-weight: 600; line-height: 1.3; color: #ffffff;">📹 ${areaName || "停车区域"}</span>
            </div>
          </div>

          <div id="camera-content" style="padding: 20px; min-height: 300px;">
            <div style="text-align: center; padding: 40px 0; color: rgba(255, 255, 255, 0.7);">
              <div style="font-size: 14px;">正在加载摄像头...</div>
            </div>
          </div>
        </div>
      `;

      try {
        WAYZMap.showPopup([
          {
            x: lng,
            y: lat,
            content: content,
            id: "camera-popup",
          },
        ]);
        console.log("[MapPanel] 摄像头弹窗已显示在坐标", [lng, lat]);

        // 异步加载摄像头数据并更新弹窗内容
        loadCameraDataForPopup(xiaoquId);
      } catch (e) {
        console.error("[MapPanel] showCameraPopup 失败:", e);
      }
    };

    // 加载摄像头数据并更新弹窗内容
    const loadCameraDataForPopup = async (xiaoquId) => {
      try {
        // 查询摄像头列表
        const res = await listMonitor({ xiaoquId, pageNum: 1, pageSize: 9999 });
        const data = res?.data || res;
        let cameras = [];

        if (data?.rows && Array.isArray(data.rows)) {
          cameras = data.rows;
        } else if (Array.isArray(data)) {
          cameras = data;
        }

        cameras = cameras.filter((cam) => cam.mCode);
        console.log(`[MapPanel] 查询到 ${cameras.length} 个摄像头`);

        // 更新弹窗内容
        updateCameraPopupContent(cameras);
      } catch (err) {
        console.error("[MapPanel] 加载摄像头数据失败:", err);
        updateCameraPopupContent([], "加载摄像头失败");
      }
    };

    // 更新摄像头弹窗内容
    const updateCameraPopupContent = (cameras, errorMsg = null) => {
      const container = document.getElementById("camera-content");
      if (!container) return;

      if (errorMsg) {
        container.innerHTML = `
          <div style="text-align: center; padding: 40px 0; color: #f87171;">
            <div style="font-size: 14px;">⚠️ ${errorMsg}</div>
          </div>
        `;
        return;
      }

      if (cameras.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 40px 0; color: rgba(255, 255, 255, 0.7);">
            <div style="font-size: 14px;">该区域暂无可用摄像头</div>
          </div>
        `;
        return;
      }

      // 生成摄像头选择器和视频播放器
      const firstCamera = cameras[0];
      let cameraOptions = cameras
        .map(
          (cam) =>
            `<option value="${cam.mCode}">${cam.mName || cam.mCode}</option>`,
        )
        .join("");

      container.innerHTML = `
        <div style="margin-bottom: 12px;">
          <select id="camera-selector" style="width: 100%; padding: 8px; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 4px; color: white; font-size: 14px;">
            ${cameraOptions}
          </select>
        </div>
        <div style="background: #000; border-radius: 4px; overflow: hidden; margin-bottom: 12px;">
          <video id="camera-video" style="width: 100%; height: 280px; background: #000;"></video>
        </div>
        <div id="camera-info" style="font-size: 13px; color: rgba(255, 255, 255, 0.8); line-height: 1.8;">
          <div>设备编号：<span id="camera-code">${firstCamera.mCode}</span></div>
          <div>设备名称：<span id="camera-name">${firstCamera.mName || "-"}</span></div>
          <div>运行状态：<span id="camera-status" style="color: ${firstCamera.mStatus === "1" ? "#4ade80" : "#f87171"}">${firstCamera.mStatus === "1" ? "运行中" : "已停止"}</span></div>
        </div>
      `;

      // 初始化播放器
      initCameraPlayer(firstCamera.mCode, cameras);
    };

    // 初始化摄像头播放器
    let currentCameraPlayer = null;
    const initCameraPlayer = (cameraCode, cameras) => {
      // 销毁旧播放器
      if (currentCameraPlayer) {
        try {
          currentCameraPlayer.destroy?.();
        } catch (e) {
          console.error("[MapPanel] 销毁播放器失败:", e);
        }
        currentCameraPlayer = null;
      }

      setTimeout(() => {
        const videoElement = document.getElementById("camera-video");
        if (!videoElement) return;

        if (typeof window.AZPlayerV2i !== "function") {
          console.warn("[MapPanel] AZPlayerV2i 未加载");
          return;
        }

        try {
          currentCameraPlayer = new window.AZPlayerV2i({
            video: "camera-video",
            cameraId: cameraCode,
            accessKey: "6qbbgt1q",
            url: "http://10.224.15.246:80",
            displayInfo: true,
            restartOnError: false,
          });

          currentCameraPlayer.play();
          currentCameraPlayer.toggleMuted(true);
          console.log("[MapPanel] 播放器初始化成功:", cameraCode);

          // 绑定摄像头切换事件
          const selector = document.getElementById("camera-selector");
          if (selector) {
            selector.onchange = (e) => {
              const selectedCode = e.target.value;
              const selectedCamera = cameras.find(
                (c) => c.mCode === selectedCode,
              );
              if (selectedCamera) {
                // 更新摄像头信息
                document.getElementById("camera-code").textContent =
                  selectedCamera.mCode;
                document.getElementById("camera-name").textContent =
                  selectedCamera.mName || "-";
                document.getElementById("camera-status").textContent =
                  selectedCamera.mStatus === "1" ? "运行中" : "已停止";
                document.getElementById("camera-status").style.color =
                  selectedCamera.mStatus === "1" ? "#4ade80" : "#f87171";

                // 重新初始化播放器
                initCameraPlayer(selectedCode, cameras);
              }
            };
          }
        } catch (err) {
          console.error("[MapPanel] 播放器初始化失败:", err);
        }
      }, 100);
    };

    const resetAfterExit = async () => {
      try {
        closeMapPopup();
        showParkingPopup.value = false;
        selectedParking.value = null;
        popupAnchorCoord.value = null;

        // 关闭摄像头弹窗
        closeScatterCameraPopup();

        clearParkingAreaLayer();
        // 清除区域左侧散点图层
        clearParkingScatterLayer();

        // 清除车位层并重新绘制当前筛选下的停车场标记
        clearCzySpaceLayers();
        await redrawFilteredData();
        highlightFilteredCommunities();
        console.log("[MapPanel] 已重置到初始地图状态");
      } catch (e) {
        console.error("[MapPanel] resetAfterExit 失败:", e);
      }
    };
    const CZY_LOCATE_LAYER_ID = "__czy_locate__";
    const CZY_SPACES_LAYER_ID = "__czy_spaces__";
    const REDIO_LOCATE_LAYER_ID = "__redio_locate__";
    const REDIO_RADIALS_LAYER_ID = "__redio_radials__";
    const HOVER_POPUP_ID = "hover-layerid";
    const PARKING_LOT_LAYER_ID = "__parking_lots__";
    const PARKING_AREA_LAYER_ID = "__parking_area__";
    const PARKING_SCATTER_LAYER_ID = "__parking_scatter__";

    let mapReady = false;
    let mapSceneLoaded = false;
    let czyRingsFromApi = null;
    let czySpacesRawData = null; // 保存完整的车位数据（包括 psOccupyStatus）
    const currentParkingLotId = ref(null); // 当前选中的停车场 ID（改为响应式）
    let spaceInfoFetchSeq = 0;
    let pendingCzyDraw = false;
    let czyRingsFetchPromise = null;
    let czyDrawSeq = 0;
    let czyBatchDrawState = null;
    let czyBatchIntervalTimer = null;
    let initialMapActionsDone = false;
    let sceneReadyFallbackTimer = null;
    let parkingLotsData = null;
    let pendingParkingLocateId = null;
    let parkingAreaDrawnId = null;
    let lastParkingAreas = [];
    let parkingAreaLayerIds = []; // 存储所有区域图层ID
    let cachedParkIconBase64 = null;

    const isMapDrawDebugEnabled = () => {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.get("mapDebug") === "1") return true;
      } catch (e) {}
      try {
        return localStorage.getItem("__MAP_DEBUG__") === "1";
      } catch (e) {
        return false;
      }
    };

    let lastCzyLayerIds = [];
    let czyLayerIdSet = new Set();
    let czySpaceIdSet = new Set();
    let lastRedioSegmentLayerIds = [];
    let redioSegmentLayerIdSet = new Set();
    let hoverLayerIdSet = new Set();
    let lastHoverLayerId = null;

    const getHoverDisplayId = (layerId) => {
      const text = String(layerId ?? "");
      const normalizeToken = (token) => {
        const raw = String(token ?? "").trim();
        if (!raw) return null;
        const digitsOnly = raw.replace(/[^\d]/g, "");
        if (!digitsOnly) return null;
        return digitsOnly;
      };

      const underscoreParts = text.split("_");
      const underscoreTail = normalizeToken(
        underscoreParts[underscoreParts.length - 1],
      );
      if (underscoreTail) return underscoreTail.padStart(3, "0");

      const dashParts = text.split("-");
      const dashTail = normalizeToken(dashParts[dashParts.length - 1]);
      if (dashTail) return dashTail.padStart(3, "0");

      const match = text.match(/(\d+)\s*$/);
      return match ? String(match[1]).padStart(3, "0") : text;
    };

    const rebuildHoverLayerIdSet = () => {
      hoverLayerIdSet = new Set([...czyLayerIdSet, ...redioSegmentLayerIdSet]);
    };

    const closeHoverPopupIfNeeded = (WAYZMap) => {
      if (lastHoverLayerId === null) return;
      if (WAYZMap && typeof WAYZMap.closePopup === "function") {
        WAYZMap.closePopup();
      }
      lastHoverLayerId = null;
    };

    const ensureClosedRing = (ring) => {
      if (!Array.isArray(ring) || ring.length < 3) return ring;
      const first = ring[0];
      const last = ring[ring.length - 1];
      if (
        Array.isArray(first) &&
        Array.isArray(last) &&
        first.length >= 2 &&
        last.length >= 2 &&
        first[0] === last[0] &&
        first[1] === last[1]
      ) {
        return ring;
      }
      return [...ring, first];
    };

    const extractRingFromValue = (value) => {
      if (Array.isArray(value)) return value;
      if (!value || typeof value !== "object") return null;
      if (Array.isArray(value.ring)) return value.ring;
      if (Array.isArray(value.rings)) {
        if (Array.isArray(value.rings[0])) return value.rings[0];
        return value.rings;
      }
      return null;
    };

    const normalizeRing = (ring) => {
      const rawRing = extractRingFromValue(ring);
      if (!Array.isArray(rawRing)) return null;

      const points = [];
      for (const point of rawRing) {
        if (!Array.isArray(point) || point.length < 2) continue;
        const lng = Number(point[0]);
        const lat = Number(point[1]);
        if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
        points.push([lng, lat]);
      }

      if (points.length < 3) return null;
      return ensureClosedRing(points);
    };

    const buildSpaceInfoParams = () => {
      const params = { pageNum: 1, pageSize: 5000 }; // 减少一次加载数量，提升性能

      // 使用 selectedFilters 构建详细筛选参数
      if (props.selectedFilters && typeof props.selectedFilters === "object") {
        const filters = props.selectedFilters;

        // 停车场类型
        if (
          filters.pType !== undefined &&
          filters.pType !== null &&
          filters.pType !== ""
        ) {
          params.pType = filters.pType;
        }

        // 新的行政区筛选参数
        if (
          filters.gridName !== undefined &&
          filters.gridName !== null &&
          filters.gridName !== ""
        ) {
          params.gridName = filters.gridName;
        }
        if (
          filters.neighborhoodName !== undefined &&
          filters.neighborhoodName !== null &&
          filters.neighborhoodName !== ""
        ) {
          params.neighborhoodName = filters.neighborhoodName;
        }
        if (
          filters.communityName !== undefined &&
          filters.communityName !== null &&
          filters.communityName !== ""
        ) {
          params.communityName = filters.communityName;
        }

        // 停车场ID
        if (
          filters.pId !== undefined &&
          filters.pId !== null &&
          filters.pId !== ""
        ) {
          params.pId = filters.pId;
        }

        // 兼容旧的筛选参数
        if (
          filters.pPianquId !== undefined &&
          filters.pPianquId !== null &&
          filters.pPianquId !== ""
        ) {
          params.pPianquId = filters.pPianquId;
        }
        if (
          filters.pJiequId !== undefined &&
          filters.pJiequId !== null &&
          filters.pJiequId !== ""
        ) {
          params.pJiequId = filters.pJiequId;
        }
        if (
          filters.pXiaoquId !== undefined &&
          filters.pXiaoquId !== null &&
          filters.pXiaoquId !== ""
        ) {
          params.pXiaoquId = filters.pXiaoquId;
        }
        if (
          filters.pWuyeFzr !== undefined &&
          filters.pWuyeFzr !== null &&
          filters.pWuyeFzr !== ""
        ) {
          params.pWuyeFzr = filters.pWuyeFzr;
        }
      }
      // 兼容旧参数 deptId（如果 selectedFilters 没有值时使用）
      else if (props.selectedDeptId != null && props.selectedDeptId !== "") {
        params.deptId = props.selectedDeptId;
      }

      console.log('[MapPanel] buildSpaceInfoParams:', params);
      return params;
    };

    const getParkingIdFromFilters = (filters) => {
      if (!filters || typeof filters !== "object") return null;
      const val =
        filters.pId ??           // 新的停车场ID字段
        filters.pWuyeFzr ??
        filters.pXiaoquId ??
        filters.pJiequId;
      if (val === undefined || val === null || val === "") return null;
      return String(val);
    };

    const getLotLngLat = (lot) => {
      // 获取经纬度字符串，保持完整精度
      const lngStr = lot.pLongitude ?? lot.longitude ?? lot.lng ?? lot.x ?? lot.lon;
      const latStr = lot.pLatitude ?? lot.latitude ?? lot.lat ?? lot.y ?? lot.latitdue;

      // 转换为数字，但不使用 parseFloat 以避免精度损失
      const lng = Number(lngStr);
      const lat = Number(latStr);

      console.log('[MapPanel] getLotLngLat - 停车场:', lot.pName || lot.id);
      console.log('[MapPanel] getLotLngLat - 原始经度:', lngStr, '-> 转换后:', lng);
      console.log('[MapPanel] getLotLngLat - 原始纬度:', latStr, '-> 转换后:', lat);

      if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
        console.warn('[MapPanel] getLotLngLat - 坐标无效');
        return null;
      }

      return [lng, lat];
    };

    // 获取区域散点的经纬度坐标
    const getAreaLngLat = (areaData) => {
      const attributes = areaData?.attributes || areaData || {};
      const lng = parseFloat(
        areaData?.pointX ??
          attributes.LONGITUDE ??
          attributes.longitude ??
          attributes.lng ??
          attributes.x,
      );
      const lat = parseFloat(
        areaData?.pointY ??
          attributes.LATITUDE ??
          attributes.latitude ??
          attributes.lat ??
          attributes.y,
      );
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
      return [lng, lat];
    };

    const updatePendingParkingLocate = () => {
      pendingParkingLocateId = getParkingIdFromFilters(props.selectedFilters);
    };

    const locateSelectedParking = () => {
      console.log("[MapPanel] locateSelectedParking - 开始执行");

      // 只在选择了停车场时才定位
      if (!props.selectedFilters || !props.selectedFilters.pId) {
        console.log("[MapPanel] locateSelectedParking - 没有选择停车场，跳过定位");
        return;
      }

      if (!parkingLotsData || !parkingLotsData.length) {
        console.log("[MapPanel] locateSelectedParking - 没有停车场数据");
        return;
      }

      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.goToPoint !== "function") {
        console.log("[MapPanel] locateSelectedParking - WAYZMap 不可用");
        return;
      }

      // 根据 pId 查找对应的停车场
      const selectedPId = props.selectedFilters.pId;
      console.log("[MapPanel] locateSelectedParking - 查找停车场 ID:", selectedPId);

      const targetLot = parkingLotsData.find(lot => {
        const lotId = lot.pId || lot.id;
        return String(lotId) === String(selectedPId);
      });

      // 如果找到了对应的停车场，精确定位到该停车场
      if (targetLot) {
        const coord = getLotLngLat(targetLot);
        if (coord) {
          const [lng, lat] = coord;
          console.log("[MapPanel] locateSelectedParking - 准备调用 goToPoint，坐标:", lng, lat);

          // 在定位前先清除所有区域高亮，避免 iframe 内部使用缓存的区域中心点
          try {
            if (typeof WAYZMap.PudongGrid === 'function') {
              WAYZMap.PudongGrid(false);
            }
            if (typeof WAYZMap.PudongNeighborhood === 'function') {
              WAYZMap.PudongNeighborhood(false);
            }
            if (typeof WAYZMap.PudongCommunity === 'function') {
              WAYZMap.PudongCommunity(false);
            }
            console.log("[MapPanel] locateSelectedParking - 已清除所有区域高亮");
          } catch (err) {
            console.warn("[MapPanel] locateSelectedParking - 清除区域高亮失败:", err);
          }

          try {
            WAYZMap.goToPoint({
              x: String(lng),
              y: String(lat),
              zoom: 18,
              hasimg: false,
            });
            console.log("[MapPanel] locateSelectedParking - 已调用 goToPoint，停车场:", targetLot.pName || targetLot.name, "ID:", selectedPId);
            return;
          } catch (err) {
            console.error("[MapPanel] locateSelectedParking - 定位停车场失败:", err);
          }
        }
      }

      // 如果没找到对应的停车场，但只有一个停车场，定位到该停车场
      if (parkingLotsData.length === 1) {
        const lot = parkingLotsData[0];
        const coord = getLotLngLat(lot);

        if (coord) {
          const [lng, lat] = coord;
          try {
            WAYZMap.goToPoint({
              x: String(lng),
              y: String(lat),
              zoom: 18,
              hasimg: false,
            });
            console.log("[MapPanel] 已定位到停车场", lot.pName || lot.id);
            return;
          } catch (err) {
            console.error("[MapPanel] 定位停车场失败:", err);
          }
        }
      }

      // 有多个停车场，定位到所有停车场的中心
      const coords = [];
      for (const lot of parkingLotsData) {
        const coord = getLotLngLat(lot);
        if (coord) {
          coords.push(coord);
        }
      }

      if (!coords.length) {
        console.warn("[MapPanel] 没有有效的停车场坐标用于定位");
        return;
      }

      // 计算中心点和边界
      let minLng = Infinity,
        minLat = Infinity,
        maxLng = -Infinity,
        maxLat = -Infinity;
      for (const [lng, lat] of coords) {
        minLng = Math.min(minLng, lng);
        minLat = Math.min(minLat, lat);
        maxLng = Math.max(maxLng, lng);
        maxLat = Math.max(maxLat, lat);
      }

      const centerLng = (minLng + maxLng) / 2;
      const centerLat = (minLat + maxLat) / 2;

      // 根据范围大小决定缩放级别
      const lngRange = maxLng - minLng;
      const latRange = maxLat - minLat;
      const maxRange = Math.max(lngRange, latRange);

      let zoom = 16;
      if (maxRange < 0.001) zoom = 18;
      else if (maxRange < 0.005) zoom = 17;
      else if (maxRange < 0.01) zoom = 16;
      else if (maxRange < 0.05) zoom = 15;
      else zoom = 14;

      try {
        WAYZMap.goToPoint({
          x: String(centerLng),
          y: String(centerLat),
          zoom: zoom,
          hasimg: false,
        });
        console.log(
          `[MapPanel] 已定位到小区 ${parkingLotsData.length} 个停车场的中心区域，zoom=${zoom}`,
        );
      } catch (err) {
        console.error("[MapPanel] 定位失败:", err);
      }
    };

    const parseAreaDataValue = (value) => {
      if (value === undefined || value === null) return null;
      if (typeof value === "object") return value;
      if (typeof value !== "string") return null;

      const trimmed = value.trim();
      if (!trimmed) return null;

      try {
        const parsed = JSON.parse(trimmed);
        if (typeof parsed === "string") {
          return JSON.parse(parsed);
        }
        return parsed;
      } catch (err) {
        console.warn("[MapPanel] areaData JSON 解析失败:", err, value);
        return null;
      }
    };

    const collectAreaDataValues = (data) => {
      if (data === undefined || data === null) return [];

      if (typeof data === "string") return [data];

      if (Array.isArray(data)) {
        return data
          .map((item) =>
            item && typeof item === "object" ? item.areaData : item,
          )
          .filter((v) => v !== undefined && v !== null);
      }

      if (typeof data === "object") {
        if (Object.prototype.hasOwnProperty.call(data, "areaData")) {
          return [data.areaData];
        }

        for (const key of [
          "records",
          "rows",
          "list",
          "items",
          "result",
          "data",
        ]) {
          const candidate = data[key];
          if (candidate === undefined || candidate === null) continue;
          const collected = collectAreaDataValues(candidate);
          if (collected.length) return collected;
        }
      }

      return [];
    };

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
          console.warn("[MapPanel] 接口响应解析失败:", error, candidate);
          return null;
        }
      }
      return raw;
    };

    const resolveParkingAreaId = (parking) => {
      const candidates = [];
      if (parking && typeof parking === "object") {
        candidates.push(
          parking.areaId,
          parking.pAreaId,
          parking.parkingAreaId,
          parking.areaID,
          parking.pAreaID,
        );
      }
      const filters = props.selectedFilters || {};
      candidates.push(filters.parkingAreaId, filters.pAreaId, filters.areaId);

      for (const val of candidates) {
        if (val === undefined || val === null || val === "") continue;
        return val;
      }
      return null;
    };

    const normalizeAreaLocation = (value) => {
      if (value === undefined || value === null) return null;

      let raw = value;
      if (typeof raw === "string") {
        const trimmed = raw.trim();
        if (!trimmed) return null;
        try {
          raw = JSON.parse(trimmed);
        } catch (err) {
          console.warn("[MapPanel] areaLocation JSON 解析失败:", err, raw);
          return null;
        }
      }

      if (!Array.isArray(raw)) return null;

      let pointsSource = raw;
      if (Array.isArray(raw[0]) && Array.isArray(raw[0][0])) {
        pointsSource = raw[0];
      }

      const points = [];
      for (const item of pointsSource) {
        if (Array.isArray(item) && item.length >= 2) {
          const lng = Number(item[0]);
          const lat = Number(item[1]);
          if (Number.isFinite(lng) && Number.isFinite(lat)) {
            points.push([lng, lat]);
          }
          continue;
        }

        if (item && typeof item === "object") {
          const lng = Number(
            item.lng ?? item.lon ?? item.longitude ?? item.x ?? item.X,
          );
          const lat = Number(item.lat ?? item.latitude ?? item.y ?? item.Y);
          if (Number.isFinite(lng) && Number.isFinite(lat)) {
            points.push([lng, lat]);
          }
        }
      }

      if (points.length < 3) return null;
      return ensureClosedRing(points);
    };

    const clearParkingAreaLayer = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap) return;
      try {
        if (typeof WAYZMap.removeLayerById === "function") {
          // 清除旧的单一图层（兼容旧代码）
          WAYZMap.removeLayerById(PARKING_AREA_LAYER_ID);

          // 清除所有单独创建的区域图层
          for (const layerId of parkingAreaLayerIds) {
            try {
              WAYZMap.removeLayerById(layerId);
            } catch (e) {
              console.warn(`[MapPanel] 清除区域图层 ${layerId} 失败:`, e);
            }
          }
          parkingAreaLayerIds = [];
        }
      } catch (err) {
        console.warn("[MapPanel] 清除停车区域图层失败:", err);
      }
      parkingAreaDrawnId = null;
    };

    const clearParkingScatterLayer = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap) return;
      try {
        if (typeof WAYZMap.removeLayerById === "function") {
          WAYZMap.removeLayerById(PARKING_SCATTER_LAYER_ID);
        }
      } catch (err) {
        console.warn("[MapPanel] 清除散点图层失败:", err);
      }
    };

    // 根据车位空闲率计算区域外框线颜色
    const getAreaBorderColor = (area) => {
      // 获取区域的总车位数和已使用车位数
      const totalSpaces = area.aSpacecount || 0;
      const usedSpaces = area.aUsedcount || 0;

      // 如果没有车位数据，返回默认颜色
      if (totalSpaces === 0) {
        console.log(
          `[MapPanel] 区域 ${area.areaName || area.id} 无车位数据，使用默认颜色`,
        );
        return "#00E5FF";
      }

      // 计算空闲车位数和空闲率
      const freeSpaces = totalSpaces - usedSpaces;
      const freeRate = (freeSpaces / totalSpaces) * 100;

      let color;
      let status;
      // 根据空闲率返回对应颜色
      if (freeRate < 10) {
        color = "#a33b0d"; // 车位紧张（空闲率小于10%）
        status = "车位紧张";
      } else if (freeRate < 20) {
        color = "#e28140"; // 车位较紧张（空闲率大于等于10%，小于20%）
        status = "车位较紧张";
      } else {
        color = "#90d4c0"; // 车位充足（空闲率大于等于20%）
        status = "车位充足";
      }

      console.log(
        `[MapPanel] 区域 ${area.areaName || area.id}: 总车位=${totalSpaces}, 已用=${usedSpaces}, 空闲=${freeSpaces}, 空闲率=${freeRate.toFixed(2)}%, 状态=${status}, 颜色=${color}`,
      );
      return color;
    };

    const drawParkingAreaRing = (ring, areaId = null) => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.addPolygonToMap !== "function")
        return false;

      try {
        if (typeof WAYZMap.removeLayerById === "function") {
          WAYZMap.removeLayerById(PARKING_AREA_LAYER_ID);
        }

        WAYZMap.addPolygonToMap({
          layerId: PARKING_AREA_LAYER_ID,
          isGoLocate: false,
          isblock: true,
          legendVisible: false,
          popupEnabled: false,
          geometrys: [
            {
              lineId: PARKING_AREA_LAYER_ID,
              rings: [ring],
            },
          ],
          symbolStyle: {
            "line-color": "#00E5FF",
            "line-width": 2,
            "line-dasharray": [2, 1],
            lineDasharray: [2, 1],
            "line-type": "dash",
            "fill-color": "rgba(0,0,0,0)",
            "fill-opacity": 0,
          },
        });

        parkingAreaDrawnId = areaId ? String(areaId) : null;
        return true;
      } catch (err) {
        console.error("[MapPanel] 绘制停车区域失败:", err);
        return false;
      }
    };

    const fetchAndDrawParkingAreas = async (lotId) => {
      if (lotId === undefined || lotId === null || lotId === "") {
        return false;
      }

      const lotIdStr = String(lotId);
      try {
        // 调用停车区域列表接口获取该停车场的所有区域
        const rawRes = await getParkingAreaList({
          lotId: lotIdStr,
          pageNum: 1,
          pageSize: 100,
        });
        const res = parseApiResponse(rawRes);

        if (!res) {
          console.warn("[MapPanel] getParkingAreaList 响应为空");
          return false;
        }

        let areasList = [];
        if (res.rows && Array.isArray(res.rows)) {
          areasList = res.rows;
        } else if (res.data && Array.isArray(res.data)) {
          areasList = res.data;
        } else if (Array.isArray(res)) {
          areasList = res;
        }

        if (!areasList.length) {
          console.warn("[MapPanel] 停车区域列表为空");
          clearParkingAreaLayer();
          return false;
        }

        console.log(`[MapPanel] 获取到 ${areasList.length} 个停车区域`);

        // 绘制所有停车区域（虚线边框）
        const WAYZMap = window.WAYZMapInstance;
        if (!WAYZMap || typeof WAYZMap.addPolygonToMap !== "function") {
          console.warn("[MapPanel] WAYZMap 不可用");
          return false;
        }

        // 清除旧的区域图层
        clearParkingAreaLayer();

        // 收集所有有效的区域polygon，并记录到 lastParkingAreas
        const validAreas = [];
        lastParkingAreas = [];
        for (const area of areasList) {
          const ring = normalizeAreaLocation(area.areaLocation);
          if (ring) {
            validAreas.push({
              lineId: String(area.id || area.areaId),
              name: area.areaName || "",
              rings: [ring],
              area: area, // 保存完整的区域数据，用于计算颜色
            });
            // 记录简化信息用于后续撒点：id 与 ring
            lastParkingAreas.push({
              id: String(area.id || area.areaId),
              name: area.areaName || "",
              ring,
            });
          }
        }

        if (!validAreas.length) {
          console.warn("[MapPanel] 没有有效的停车区域坐标");
          clearParkingAreaLayer();
          return false;
        }

        // 为每个区域单独绘制，使用不同的颜色
        try {
          let successCount = 0;
          parkingAreaLayerIds = []; // 重置图层ID列表

          for (const areaData of validAreas) {
            const borderColor = getAreaBorderColor(areaData.area);
            const areaLayerId = `${PARKING_AREA_LAYER_ID}_${areaData.lineId}`;

            try {
              WAYZMap.addPolygonToMap({
                layerId: areaLayerId,
                isGoLocate: false,
                isblock: true,
                legendVisible: false,
                popupEnabled: false,
                geometrys: [
                  {
                    lineId: areaData.lineId,
                    rings: areaData.rings,
                  },
                ],
                symbolStyle: {
                  "line-color": borderColor,
                  "line-width": 2,
                  "line-dasharray": [2, 1],
                  lineDasharray: [2, 1],
                  "line-type": "dash",
                  "fill-color": "rgba(0, 229, 255, 0.08)",
                  "fill-opacity": 0.08,
                },
              });
              parkingAreaLayerIds.push(areaLayerId); // 记录图层ID
              successCount++;
            } catch (err) {
              console.error(`[MapPanel] 绘制区域 ${areaData.name} 失败:`, err);
            }
          }

          console.log(
            `[MapPanel] 已绘制 ${successCount}/${validAreas.length} 个停车区域（动态颜色边框）`,
          );
          return successCount > 0;
        } catch (err) {
          console.error("[MapPanel] 绘制停车区域失败:", err);
          return false;
        }
      } catch (err) {
        console.error("[MapPanel] 获取停车区域列表失败:", err);
        return false;
      }
    };

    const getRingBBox = (ring) => {
      let minLng = Infinity,
        minLat = Infinity,
        maxLng = -Infinity,
        maxLat = -Infinity;
      for (const p of ring || []) {
        if (!Array.isArray(p) || p.length < 2) continue;
        const lng = Number(p[0]);
        const lat = Number(p[1]);
        if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
        minLng = Math.min(minLng, lng);
        minLat = Math.min(minLat, lat);
        maxLng = Math.max(maxLng, lng);
        maxLat = Math.max(maxLat, lat);
      }
      if (
        !Number.isFinite(minLng) ||
        !Number.isFinite(minLat) ||
        !Number.isFinite(maxLng) ||
        !Number.isFinite(maxLat)
      )
        return null;
      return { minLng, minLat, maxLng, maxLat };
    };

    const loadParkIconBase64 = async () => {
      const fallbackIcon =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADoAAABJCAYAAABsDTVHAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyNpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTQ4IDc5LjE2NDAzNiwgMjAxOS8wOC8xMy0wMTowNjo1NyAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIDIxLjAgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOjY3RTZEODQxRjc0NDExRjBBNjhERjY2Qzk1MzE3Nzk1IiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOjY3RTZEODQyRjc0NDExRjBBNjhERjY2Qzk1MzE3Nzk1Ij4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6NjdFNkQ4M0ZGNzQ0MTFGMEE2OERGNjZDOTUzMTc3OTUiIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6NjdFNkQ4NDBGNzQ0MTFGMEE2OERGNjZDOTUzMTc3OTUiLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz4gp3bEAAAWNklEQVR42tRbCXhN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";
      // 直接使用内联 base64，避免地图端请求不到静态资源导致 404
      cachedParkIconBase64 = fallbackIcon;
      return cachedParkIconBase64;
    };

    // 在停车区域左侧撒点，可指定区域名称精确控制
    const scatterIconsLeftOfAreas = async (
      options = {
        areaCount: 2,
        pointsPerArea: 8,
        areaNames: [],
      },
    ) => {
      const areaCount = Number(options?.areaCount ?? 2);
      const pointsPerArea = Number(options?.pointsPerArea ?? 8);
      const areaNames = Array.isArray(options?.areaNames)
        ? options.areaNames.filter(Boolean)
        : [];
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.addPointsToMap !== "function") return;

      // 优先使用接口返回的停车区域，缺失时回退到当前停车场坐标生成一个虚拟区域
      let areasForScatter =
        Array.isArray(lastParkingAreas) && lastParkingAreas.length
          ? lastParkingAreas
          : [];

      if (!areasForScatter.length) {
        const anchor = popupAnchorCoord.value;
        const lng = Number(anchor?.lng);
        const lat = Number(anchor?.lat);

        if (Number.isFinite(lng) && Number.isFinite(lat)) {
          const delta = 0.00015; // ~15m，避免重叠在停车场点上
          areasForScatter = [
            {
              id: "fallback_area",
              name: selectedParking.value?.pName || "停车场",
              ring: [
                [lng - delta, lat - delta],
                [lng + delta, lat - delta],
                [lng + delta, lat + delta],
                [lng - delta, lat + delta],
                [lng - delta, lat - delta],
              ],
            },
          ];
          console.warn(
            "[MapPanel] 停车区域数据缺失，使用停车场坐标生成摄像头散点",
          );
        } else {
          console.warn("[MapPanel] 无停车区域数据且缺少停车场坐标，跳过撒点");
          return;
        }
      }

      // 清理旧散点图层
      try {
        if (typeof WAYZMap.removeLayerById === "function") {
          WAYZMap.removeLayerById(PARKING_SCATTER_LAYER_ID);
        }
      } catch (e) {}

      const matchesTargetNames = (area) => {
        if (!areaNames.length) return false;
        const nameText = String(area?.name || "");
        return areaNames.some((n) => nameText.includes(n));
      };

      // 优先精确匹配指定区域名称；若未传名称则随机选取
      let selected = areasForScatter.filter(matchesTargetNames);
      if (!selected.length) {
        const shuffled = [...areasForScatter].sort(() => Math.random() - 0.5);
        selected = shuffled.slice(0, Math.min(areaCount, shuffled.length));
      }

      // 直接使用内联 base64 图标，与停车场标记保持一致
      const base64Icon =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADYAAAA1CAYAAAAK0RhzAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyNpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTQ4IDc5LjE2NDAzNiwgMjAxOS8wOC8xMy0wMTowNjo1NyAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIDIxLjAgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOjY0QzU5OUYyQjQ5NTExRjA4MTcxRTQ0NDEyQ0Q0QUNDIiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOjY0QzU5OUYzQjQ5NTExRjA4MTcxRTQ0NDEyQ0Q0QUNDIj4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6NjRDNTk5RjBCNDk1MTFGMDgxNzFFNDQ0MTJDRDRBQ0MiIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6NjRDNTk5RjFCNDk1MTFGMDgxNzFFNDQ0MTJDRDRBQ0MiLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz4QOr9TAAAYsUlEQVR42txaeZxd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";
      const iconUrl = base64Icon;
      const points = [];

      for (const area of selected) {
        const bbox = getRingBBox(area.ring);
        if (!bbox) continue;
        const { minLng, minLat, maxLat } = bbox;
        const height = Math.max(0, maxLat - minLat);

        // 基于 bbox 左侧生成随机散点
        for (let i = 0; i < pointsPerArea; i++) {
          const lat = minLat + Math.random() * height;
          const baseOffset = 0.00012; // 向左偏移约 10~15 米（视地区而定）
          const jitterLng = (Math.random() - 0.5) * 0.00004; // 水平微抖动
          const jitterLat = (Math.random() - 0.5) * 0.00002; // 垂直微抖动
          const lng = minLng - baseOffset + jitterLng;
          const finalLat = lat + jitterLat;

          points.push({
            pointId: `${area.id}_scatter_${i}`,
            pointX: String(lng),
            pointY: String(finalLat),
            attributes: {
              DATAID: area.id,
              DATANAME: area.name || "",
              AREAID: area.id,
              AREANAME: area.name || "",
            },
          });
        }
      }

      if (!points.length) return;

      try {
        WAYZMap.addPointsToMap({
          layerId: PARKING_SCATTER_LAYER_ID,
          points,
          symbolStyle: {
            symbolType: "picture",
            picUrl: iconUrl,
            picSize: 0.9,
          },
          allowOverlap: true,
        });
        console.log(
          `[MapPanel] 已在 ${selected.length} 个区域左侧撒点: 共 ${points.length} 个`,
        );
      } catch (e) {
        console.error("[MapPanel] 撒点失败:", e);
      }
    };

    const fetchParkingLots = async () => {
      try {
        const params = { pageNum: 1, pageSize: 100 };
        // 添加筛选参数
        const filters = props.selectedFilters || {};
        const keys = [
          "pType",
          "pPianquId",
          "pJiequId",
          "pXiaoquId",
          "pWuyeFzr",
          "gridName",        // 新增：综合网格
          "neighborhoodName", // 新增：居委会
          "communityName",    // 新增：社区
          "pId",             // 新增：停车场ID
        ];
        for (const key of keys) {
          const val = filters[key];
          if (val !== undefined && val !== null && val !== "") {
            params[key] = val;
          }
        }
        const rawRes = await getParkingLotList(params);
        const res = parseApiResponse(rawRes);

        if (!res) {
          console.warn("[MapPanel] getParkingLotList 响应为空");
          return false;
        }

        let dataList = [];
        if (res.rows && Array.isArray(res.rows)) {
          dataList = res.rows;
        } else if (res.data && Array.isArray(res.data)) {
          dataList = res.data;
        } else if (Array.isArray(res)) {
          dataList = res;
        }

        if (!dataList.length) {
          console.warn("[MapPanel] 停车场列表为空");
          return false;
        }

        // 如果后端未过滤，前端按筛选值再过滤一次
        const filteredList = dataList.filter((lot) => {
          for (const key of keys) {
            const filterVal = filters[key];
            if (
              filterVal === undefined ||
              filterVal === null ||
              filterVal === ""
            )
              continue;
            const lotVal =
              lot[key] ??
              lot[key?.toLowerCase?.()] ??
              lot[key?.replace?.(/^p/, "p_")];
            if (lotVal === undefined || lotVal === null) return false;
            if (String(lotVal) !== String(filterVal)) return false;
          }
          return true;
        });

        if (!filteredList.length && dataList.length) {
          console.warn(
            "[MapPanel] 后端未返回匹配筛选的停车场，前端过滤后为空，使用原始数据",
          );
        }

        parkingLotsData = filteredList.length ? filteredList : dataList;
        console.log(
          `[MapPanel] 获取到 ${dataList.length} 个停车场，过滤后 ${parkingLotsData.length} 个`,
          {
            filters,
            sample: parkingLotsData[0],
          },
        );
        updatePendingParkingLocate();
        // 在绘制完停车场撒点后自动定位
        locateSelectedParking();
        return true;
      } catch (err) {
        console.error("[MapPanel] 获取停车场列表失败:", err);
        return false;
      }
    };

    const refreshCzyRingsFromApi = async (paramsOverride = null) => {
      const currentSeq = ++spaceInfoFetchSeq;
      const debugEnabled = isMapDrawDebugEnabled();
      const debugGroupTitle = `[MapPanel] getSpaceInfo/areaData 调试 seq=${currentSeq}`;
      try {
        const params = buildSpaceInfoParams();
        if (paramsOverride && typeof paramsOverride === "object") {
          Object.assign(params, paramsOverride);
        }

        // 添加日志：显示最终传递给接口的参数
        console.log("[MapPanel] ========== 车位接口请求 ==========");
        console.log("[MapPanel] getSpaceInfo 请求参数:", params);
        console.log(
          "[MapPanel] 当前停车场ID (currentParkingLotId):",
          currentParkingLotId.value,
        );

        if (debugEnabled) {
          console.groupCollapsed(debugGroupTitle);
          console.log("params =", params);
        }

        const rawRes = await getSpaceInfo(params);
        if (currentSeq !== spaceInfoFetchSeq) return false;

        const res = parseApiResponse(rawRes);
        if (!res) {
          console.warn("[MapPanel] getSpaceInfo 响应为空/无法解析:", rawRes);
          return false;
        }

        if (
          res &&
          typeof res === "object" &&
          !Array.isArray(res) &&
          Object.prototype.hasOwnProperty.call(res, "code")
        ) {
          const code = res.code;
          const normalized = String(code ?? "");
          const ok = normalized === "200" || normalized === "0";
          if (!ok) {
            console.warn(
              "[MapPanel] getSpaceInfo 响应 code 非成功(仍尝试解析 areaData):",
              code,
              res,
            );
          }
        }

        if (debugEnabled) {
          console.log("typeof rawRes =", typeof rawRes);
          console.log(
            "typeof res =",
            typeof res,
            "Array.isArray(res) =",
            Array.isArray(res),
          );
          console.log(
            "res.code =",
            res && typeof res === "object" ? res.code : undefined,
          );
          const resData = res && typeof res === "object" ? res.data : undefined;
          console.log(
            "typeof res.data =",
            typeof resData,
            "Array.isArray =",
            Array.isArray(resData),
          );
          if (Array.isArray(resData)) {
            console.log("res.data.length =", resData.length);
            if (resData.length) {
              console.log("res.data[0] keys =", Object.keys(resData[0] || {}));
              console.log(
                "res.data[0].areaData preview =",
                String(resData[0]?.areaData ?? "").slice(0, 180),
              );
            }
          } else if (resData && typeof resData === "object") {
            console.log(
              "res.data keys =",
              Object.keys(resData || {}).slice(0, 30),
            );
          } else {
            console.log(
              "res.data preview =",
              String(resData ?? "").slice(0, 180),
            );
          }
          if (res && typeof res === "object" && !Array.isArray(res)) {
            console.log(
              "top-level keys =",
              Object.keys(res || {}).slice(0, 30),
            );
          }
        }

        let dataContainer = res;
        if (
          res &&
          typeof res === "object" &&
          !Array.isArray(res) &&
          Object.prototype.hasOwnProperty.call(res, "data") &&
          res.data != null
        ) {
          dataContainer = res.data;
        }

        const areaDataValues = collectAreaDataValues(dataContainer);
        if (!areaDataValues.length) {
          console.warn(
            "[MapPanel] getSpaceInfo 未返回 areaData:",
            dataContainer,
          );
          return false;
        }

        const merged = {};
        for (const rawValue of areaDataValues) {
          const parsed = parseAreaDataValue(rawValue);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
            continue;
          Object.assign(merged, parsed);
        }

        if (!Object.keys(merged).length) {
          console.warn(
            "[MapPanel] areaData 解析后为空，无法绘制:",
            areaDataValues,
          );
          return false;
        }

        czyRingsFromApi = merged;

        // 保存完整的车位数据（包括 psOccupyStatus 字段）
        // dataContainer 可能是数组或对象，需要提取车位列表
        if (Array.isArray(dataContainer)) {
          czySpacesRawData = dataContainer;
        } else if (dataContainer && typeof dataContainer === "object") {
          // 尝试从常见的字段中提取数组
          czySpacesRawData =
            dataContainer.records ||
            dataContainer.rows ||
            dataContainer.list ||
            dataContainer.items ||
            dataContainer.data ||
            [];
        } else {
          czySpacesRawData = [];
        }

        // 添加调试日志：查看接口返回的车位数据
        console.log("[MapPanel] ========== 车位接口返回数据 ==========");
        console.log("[MapPanel] 车位数据总量:", czySpacesRawData.length);
        if (czySpacesRawData.length > 0) {
          console.log("[MapPanel] 前3条车位数据的 psLotId:");
          czySpacesRawData.slice(0, 3).forEach((space, index) => {
            console.log(
              `  车位${index}: psLotId =`,
              space.psLotId,
              ", id =",
              space.id,
            );
          });
        }
        console.log("[MapPanel] ==========================================");

        if (debugEnabled) {
          const ids = Object.keys(merged);
          const firstId = ids[0];
          const firstRing = normalizeRing(merged[firstId]);
          console.log("merged ids count =", ids.length);
          console.log("sample id =", firstId);
          console.log(
            "sample ring points =",
            firstRing ? firstRing.length : "(invalid)",
          );
          console.log("sample ring first point =", firstRing && firstRing[0]);
        }
        return true;
      } catch (err) {
        if (currentSeq !== spaceInfoFetchSeq) return false;
        console.error("[MapPanel] getSpaceInfo 请求失败:", err);
        return false;
      } finally {
        if (debugEnabled) {
          console.groupEnd();
        }
      }
    };

    const ensureCzyRingsLoaded = () => {
      if (czyRingsFetchPromise) return czyRingsFetchPromise;
      czyRingsFetchPromise = refreshCzyRingsFromApi().finally(() => {
        czyRingsFetchPromise = null;
      });
      return czyRingsFetchPromise;
    };

    const getCzyEntries = () => {
      if (!czyRingsFromApi || typeof czyRingsFromApi !== "object") return [];
      const entries = [];
      let invalidCount = 0;
      let filteredCount = 0;

      for (const [id, ring] of Object.entries(czyRingsFromApi)) {
        const normalized = normalizeRing(ring);
        if (!normalized) {
          invalidCount += 1;
          continue;
        }

        // 查找车位的完整信息（包括状态）
        let spaceInfo = null;
        if (Array.isArray(czySpacesRawData)) {
          spaceInfo = czySpacesRawData.find(
            (space) =>
              space &&
              String(space.id || space.psId || space.spaceId || "") ===
                String(id),
          );
        }

        // 如果设置了当前停车场 ID，则过滤车位（只显示属于当前停车场的车位）
        if (currentParkingLotId.value && spaceInfo) {
          // 调试日志：输出前5个车位的匹配信息
          if (filteredCount + entries.length < 5) {
            console.log(
              `[MapPanel] 车位匹配调试 #${filteredCount + entries.length}:`,
              {
                车位ID: id,
                找到的车位信息: spaceInfo ? "是" : "否",
                车位停车场ID: spaceInfo
                  ? String(
                      spaceInfo.psLotId ||
                        spaceInfo.pId ||
                        spaceInfo.lotId ||
                        spaceInfo.parkingLotId ||
                        "",
                    )
                  : "未找到",
                当前停车场ID: currentParkingLotId.value,
                车位完整数据: spaceInfo,
              },
            );
          }

          // 尝试多个可能的停车场ID字段名
          const spaceLotId = String(
            spaceInfo.psLotId ||
              spaceInfo.pId ||
              spaceInfo.lotId ||
              spaceInfo.parkingLotId ||
              "",
          );

          // 如果车位有停车场ID且不属于当前停车场，则过滤掉
          if (spaceLotId && spaceLotId !== currentParkingLotId.value) {
            filteredCount++;
            continue;
          }
        }

        // 返回包含状态信息的数据：[id, ring, occupyStatus]
        const occupyStatus = spaceInfo?.psOccupyStatus ?? null;
        entries.push([id, normalized, occupyStatus]);
      }

      if (invalidCount && isMapDrawDebugEnabled()) {
        console.warn(
          "[MapPanel] areaData ring 格式不合法，已跳过:",
          invalidCount,
          "/",
          invalidCount + entries.length,
        );
      }

      if (filteredCount > 0) {
        console.log(
          `[MapPanel] 过滤了 ${filteredCount} 个不属于当前停车场的车位，保留 ${entries.length} 个车位`,
        );
      }

      return entries;
    };

    const getBBoxRing = (entries) => {
      let minLng = Infinity;
      let minLat = Infinity;
      let maxLng = -Infinity;
      let maxLat = -Infinity;

      for (const [, ring] of entries) {
        for (const point of ring) {
          if (!Array.isArray(point) || point.length < 2) continue;
          const lng = Number(point[0]);
          const lat = Number(point[1]);
          if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
          minLng = Math.min(minLng, lng);
          minLat = Math.min(minLat, lat);
          maxLng = Math.max(maxLng, lng);
          maxLat = Math.max(maxLat, lat);
        }
      }

      if (
        !Number.isFinite(minLng) ||
        !Number.isFinite(minLat) ||
        !Number.isFinite(maxLng) ||
        !Number.isFinite(maxLat)
      ) {
        return null;
      }

      return [
        [minLng, minLat],
        [maxLng, minLat],
        [maxLng, maxLat],
        [minLng, maxLat],
        [minLng, minLat],
      ];
    };

    const drawParkingLotMarkers = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap) {
        console.warn("[MapPanel] WAYZMap 实例不可用");
        return;
      }

      if (!parkingLotsData || !parkingLotsData.length) {
        console.warn("[MapPanel] 没有停车场数据，跳过绘制");
        return;
      }

      try {
        // 清除旧图层
        if (typeof WAYZMap.removeLayerById === "function") {
          WAYZMap.removeLayerById(PARKING_LOT_LAYER_ID);
        }

        // 使用地图服务器上的图片路径（避免跨域问题）
        // 需要将 xiaoqutingchechang.png 复制到地图服务器的 /basemap-dongming/icon/ 目录
        // const iconUrl = '/basemap-dongming/icon/xiaoqutingchechang.png';

        // 使用本地资源路径
        // 将图片转换为 base64 以避免跨域问题 (iframe 中的地图无法跨域加载主应用上的本地图片)
        // 使用固定的 base64 字串
        const base64Icon =
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADoAAABJCAYAAABsDTVHAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyNpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTQ4IDc5LjE2NDAzNiwgMjAxOS8wOC8xMy0wMTowNjo1NyAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIDIxLjAgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOjY3RTZEODQxRjc0NDExRjBBNjhERjY2Qzk1MzE3Nzk1IiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOjY3RTZEODQyRjc0NDExRjBBNjhERjY2Qzk1MzE3Nzk1Ij4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6NjdFNkQ4M0ZGNzQ0MTFGMEE2OERGNjZDOTUzMTc3OTUiIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6NjdFNkQ4NDBGNzQ0MTFGMEE2OERGNjZDOTUzMTc3OTUiLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz4gp3bEAAAWNklEQVR42tRbCXhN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";
        const iconUrl = base64Icon;
        const points = [];

        for (const lot of parkingLotsData) {
          const coord = getLotLngLat(lot);

          if (!coord) {
            console.warn(
              `[MapPanel] 停车场 ${lot.pName || lot.id} 坐标无效:`,
              lot,
            );
            continue;
          }

          const [lng, lat] = coord;

          points.push({
            pointId: String(lot.id || lot.pId || lot.pID),
            pointX: String(lng),
            pointY: String(lat),
            attributes: {
              DATAID: String(lot.id || lot.pId || lot.pID),
              DATANAME: lot.pName || lot.name || "停车场",
            },
          });
        }

        if (!points.length) {
          console.warn("[MapPanel] 没有有效的停车场坐标");
          return;
        }

        console.log(`[MapPanel] 准备绘制 ${points.length} 个停车场标记`);
        console.log(`[MapPanel] 图标路径: ${iconUrl}`);

        // 使用 addPointsToMap 绘制图片标记
        WAYZMap.addPointsToMap({
          layerId: PARKING_LOT_LAYER_ID,
          points: points,
          symbolStyle: {
            symbolType: "picture",
            picUrl: iconUrl,
            picSize: 1.0,
          },
          allowOverlap: true,
        });

        console.log(`[MapPanel] 停车场图片标记绘制完成: ${points.length} 个`);
      } catch (err) {
        console.error("[MapPanel] 绘制停车场标记失败:", err);
      }
    };

    const drawCzyPolygons = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.addPolygonToMap !== "function") return;

      const debugEnabled = isMapDrawDebugEnabled();
      const drawToken = ++czyDrawSeq;

      try {
        closeHoverPopupIfNeeded(WAYZMap);
        if (czyBatchIntervalTimer) {
          clearTimeout(czyBatchIntervalTimer);
          czyBatchIntervalTimer = null;
        }

        const entries = getCzyEntries();
        if (!entries.length) {
          console.warn("[MapPanel] areaData 没有可用的 rings 数据，跳过绘制");
          return;
        }

        if (debugEnabled) {
          const sampleIds = entries.slice(0, 3).map(([id]) => id);
          console.log(
            "[MapPanel] drawCzyPolygons entries =",
            entries.length,
            "sample =",
            sampleIds,
          );
        }

        // 清除旧图层
        if (typeof WAYZMap.removeLayerById === "function") {
          for (const oldLayerId of lastCzyLayerIds) {
            WAYZMap.removeLayerById(oldLayerId);
          }
          WAYZMap.removeLayerById(CZY_LOCATE_LAYER_ID);
        }

        // 准备批次图层 ID
        const total = entries.length;
        const BATCH_SIZE = 100; // 降低批次大小，避免一次性渲染过多
        const BATCH_INTERVAL = 30; // 缩短批次间隔，加快渲染
        const batchCount = Math.ceil(total / BATCH_SIZE);
        const batchLayerIds = [];
        const allLayerIds = []; // 存储所有实际创建的图层ID

        for (let i = 0; i < batchCount; i++) {
          const baseId = `${CZY_SPACES_LAYER_ID}_batch_${i}`;
          batchLayerIds.push(baseId);
          // 每个批次可能创建3个图层：free、occupied、unknown
          allLayerIds.push(`${baseId}_free`, `${baseId}_occupied`, `${baseId}_unknown`);
        }

        // 更新图层 ID 集合
        lastCzyLayerIds = allLayerIds;
        czyLayerIdSet = new Set(allLayerIds);
        czySpaceIdSet = new Set(entries.map(([id]) => String(id)));
        rebuildHoverLayerIdSet();

        let index = 0;
        let batchIndex = 0;
        const startTime = performance.now();

        const drawBatch = () => {
          if (drawToken !== czyDrawSeq) return;

          const end = Math.min(index + BATCH_SIZE, total);

          // 按状态分组车位：空闲(0)、占用(1)、未知(null)
          const freeSpaces = [];    // 状态 0 - 空闲车位
          const occupiedSpaces = []; // 状态 1 - 占用车位
          const unknownSpaces = [];  // 状态未知

          for (let i = index; i < end; i++) {
            const [id, ring, occupyStatus] = entries[i];
            const geometry = {
              lineId: String(id),
              name: String(id),
              rings: [ring],
            };

            if (occupyStatus === 0) {
              freeSpaces.push(geometry);
            } else if (occupyStatus === 1) {
              occupiedSpaces.push(geometry);
            } else {
              unknownSpaces.push(geometry);
            }
          }

          // 绘制空闲车位（绿色 #40735d）
          if (freeSpaces.length > 0) {
            const freeLayerId = `${batchLayerIds[batchIndex]}_free`;
            WAYZMap.addPolygonToMap({
              layerId: freeLayerId,
              isGoLocate: false,
              isblock: true,
              legendVisible: false,
              popupEnabled: true,
              geometrys: freeSpaces,
              symbolStyle: {
                "line-color": "#40735d",
                "fill-color": "#40735d",
                "fill-opacity": 0.6,
                "line-width": 1,
              },
            });
          }

          // 绘制占用车位（紫红色 #95587b）
          if (occupiedSpaces.length > 0) {
            const occupiedLayerId = `${batchLayerIds[batchIndex]}_occupied`;
            WAYZMap.addPolygonToMap({
              layerId: occupiedLayerId,
              isGoLocate: false,
              isblock: true,
              legendVisible: false,
              popupEnabled: true,
              geometrys: occupiedSpaces,
              symbolStyle: {
                "line-color": "#95587b",
                "fill-color": "#95587b",
                "fill-opacity": 0.6,
                "line-width": 1,
              },
            });
          }

          // 绘制状态未知的车位（使用默认颜色）
          if (unknownSpaces.length > 0) {
            const unknownLayerId = `${batchLayerIds[batchIndex]}_unknown`;
            WAYZMap.addPolygonToMap({
              layerId: unknownLayerId,
              isGoLocate: false,
              isblock: true,
              legendVisible: false,
              popupEnabled: true,
              geometrys: unknownSpaces,
              symbolStyle: {
                "line-color": "#00E5FF",
                "fill-color": "#00E5FF",
                "fill-opacity": 0.25,
                "line-width": 1,
              },
            });
          }

          index = end;
          batchIndex++;

          if (index < total) {
            if (debugEnabled && index % 1000 === 0) {
              console.log(`[MapPanel] 已绘制: ${index}/${total}`);
            }
            czyBatchIntervalTimer = setTimeout(drawBatch, BATCH_INTERVAL);
          } else {
            const endTime = performance.now();
            console.log(
              `[MapPanel] 车位绘制完成: ${total} 个，耗时 ${(
                endTime - startTime
              ).toFixed(0)}ms`,
            );
            emit("spaceCountUpdate", total);
          }
        };

        if (debugEnabled) {
          console.log(
            `[MapPanel] 开始分批绘制 ${total} 个车位，每批 ${BATCH_SIZE} 个，共 ${batchCount} 批`,
          );
        }

        drawBatch();
      } catch (err) {
        console.error("[MapPanel] 绘制 areaData 面失败:", err);
      }
    };

    const refreshAndDrawCzyPolygons = async () => {
      // 已废弃：车位只在点击"进入小区停车场"时加载
      return false;
    };

    const clearCzySpaceLayers = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap) return;
      try {
        if (typeof WAYZMap.removeLayerById === "function") {
          for (const oldLayerId of lastCzyLayerIds) {
            WAYZMap.removeLayerById(oldLayerId);
          }
          WAYZMap.removeLayerById(CZY_LOCATE_LAYER_ID);
        }
      } catch (e) {
        console.warn("[MapPanel] 清除车位图层失败:", e);
      }
      lastCzyLayerIds = [];
      czyLayerIdSet = new Set();
      czySpaceIdSet = new Set();
      rebuildHoverLayerIdSet();
      czyRingsFromApi = null;
      czySpacesRawData = null;
      currentParkingLotId.value = null; // 清除当前停车场 ID
      console.log("[MapPanel] 已清除车位图层和停车场 ID");
    };

    // const getRedioSegmentEntries = () => {
    //   const segments = redioParking && redioParking.segments;
    //   if (!Array.isArray(segments)) return [];
    //   return segments
    //     .filter(
    //       (seg) =>
    //         seg &&
    //         typeof seg.layerId === "string" &&
    //         Array.isArray(seg.ring) &&
    //         seg.ring.length >= 3
    //     )
    //     .map((seg) => [seg.layerId, ensureClosedRing(seg.ring)]);
    // };

    // const drawRedioParking = () => {
    //   const WAYZMap = window.WAYZMapInstance;
    //   if (!WAYZMap || typeof WAYZMap.addPolygonToMap !== "function") return;

    //   try {
    //     if (typeof WAYZMap.removeLayerById === "function") {
    //       for (const layerId of lastRedioSegmentLayerIds) {
    //         WAYZMap.removeLayerById(layerId);
    //       }
    //       WAYZMap.removeLayerById(REDIO_LOCATE_LAYER_ID);
    //       WAYZMap.removeLayerById(REDIO_RADIALS_LAYER_ID);
    //     }

    //     const entries = getRedioSegmentEntries();
    //     if (!entries.length) {
    //       console.warn(
    //         "[MapPanel] redio_parking.json 没有可用的 segments 数据，跳过绘制"
    //       );
    //       return;
    //     }

    //     lastRedioSegmentLayerIds = entries.map(([id]) => id);
    //     redioSegmentLayerIdSet = new Set(lastRedioSegmentLayerIds);
    //     rebuildHoverLayerIdSet();

    //     const bboxRing = getBBoxRing(entries);
    //     if (bboxRing) {
    //       WAYZMap.addPolygonToMap({
    //         layerId: REDIO_LOCATE_LAYER_ID,
    //         isGoLocate: true,
    //         isblock: false,
    //         legendVisible: false,
    //         popupEnabled: false,
    //         geometrys: [
    //           {
    //             lineId: REDIO_LOCATE_LAYER_ID,
    //             rings: [bboxRing],
    //           },
    //         ],
    //         symbolStyle: {
    //           "line-color": "rgba(0,0,0,0)",
    //           "fill-color": "rgba(0,0,0,0)",
    //           "fill-opacity": 0,
    //           "line-width": "0px",
    //         },
    //       });
    //     }

    //     for (const [id, ring] of entries) {
    //       WAYZMap.addPolygonToMap({
    //         layerId: id,
    //         isGoLocate: false,
    //         isblock: true,
    //         legendVisible: false,
    //         popupEnabled: false,
    //         geometrys: [
    //           {
    //             lineId: id,
    //             rings: [ring],
    //           },
    //         ],
    //         symbolStyle: {
    //           "line-color": "#00E5FF",
    //           "fill-color": "#00E5FF",
    //           "fill-opacity": 0.25,
    //           "line-width": "1px",
    //         },
    //       });
    //     }

    //     const radials = redioParking && redioParking.radials;
    //     if (
    //       radials &&
    //       typeof WAYZMap.addPolylineToMap === "function" &&
    //       Array.isArray(radials.polylines)
    //     ) {
    //       WAYZMap.addPolylineToMap({
    //         layerId: REDIO_RADIALS_LAYER_ID,
    //         isGoLocate: false,
    //         legendVisible: false,
    //         popupEnabled: false,
    //         polylines: radials.polylines.map((pl) => ({
    //           ...pl,
    //           symbolStyle: {
    //             lineColor: "#00E5FF",
    //             lineWidth: "1",
    //           },
    //         })),
    //       });
    //     }
    //   } catch (err) {
    //     console.error("[MapPanel] 绘制 redio.docx 车位失败:", err);
    //   }
    // };

    const applyBuildingOpacity = (opacity = 0.8) => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.setLayerStyle !== "function") return;
      try {
        WAYZMap.setLayerStyle("building", {
          "fill-extrusion-opacity": opacity,
        });
      } catch (err) {
        console.warn("[MapPanel] setLayerStyle(building) failed:", err);
      }
    };

    const highlightFilteredCommunities = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap) {
        console.warn("[MapPanel] WAYZMap 不可用");
        return;
      }

      try {
        const filters = props.selectedFilters || {};

        // 先清除所有行政区高亮
        if (typeof WAYZMap.PudongGrid === 'function') {
          WAYZMap.PudongGrid(false);
        }
        if (typeof WAYZMap.PudongNeighborhood === 'function') {
          WAYZMap.PudongNeighborhood(false);
        }
        if (typeof WAYZMap.PudongCommunity === 'function') {
          WAYZMap.PudongCommunity(false);
        }

        const highlightStyle = {
          lineColor: "#2D8CFF",
          fillColor: "rgba(45, 140, 255, 0.18)",
          fillOpacity: 0.25,
          lineWidth: 1,
        };

        // 根据筛选参数决定高亮哪一层
        if (filters.communityName) {
          // 第3层：社区 - 高亮社区
          if (typeof WAYZMap.PudongCommunity === 'function') {
            console.log(`[MapPanel] highlightFilteredCommunities - 准备高亮社区: ${filters.communityName}`);
            WAYZMap.PudongCommunity(true, highlightStyle, [filters.communityName], false);
            console.log(`[MapPanel] highlightFilteredCommunities - 已调用 PudongCommunity`);
          }
        } else if (filters.neighborhoodName) {
          // 第2层：居委会 - 高亮居委会
          if (typeof WAYZMap.PudongNeighborhood === 'function') {
            console.log(`[MapPanel] highlightFilteredCommunities - 准备高亮居委会: ${filters.neighborhoodName}`);
            WAYZMap.PudongNeighborhood(true, highlightStyle, [filters.neighborhoodName], false);
            console.log(`[MapPanel] highlightFilteredCommunities - 已调用 PudongNeighborhood`);
          }
        } else if (filters.gridName) {
          // 第1层：综合网格 - 高亮网格
          if (typeof WAYZMap.PudongGrid === 'function') {
            console.log(`[MapPanel] highlightFilteredCommunities - 准备高亮综合网格: ${filters.gridName}`);
            WAYZMap.PudongGrid(true, highlightStyle, [filters.gridName], false);
            console.log(`[MapPanel] highlightFilteredCommunities - 已调用 PudongGrid`);
          }
        } else {
          // 没有行政区筛选时，根据停车场数据高亮所有相关小区
          let communityNames = [];
          if (parkingLotsData && parkingLotsData.length > 0) {
            const names = parkingLotsData
              .map((lot) => {
                return (
                  lot.pXiaoquName ||
                  lot.xiaoquName ||
                  lot.communityName ||
                  lot.community ||
                  ""
                );
              })
              .filter((name) => name && name.trim() !== "");
            communityNames = [...new Set(names)];
          }

          if (typeof WAYZMap.PudongCommunity === 'function') {
            console.log(`[MapPanel] highlightFilteredCommunities - 准备高亮所有小区，共 ${communityNames.length} 个:`, communityNames);
            WAYZMap.PudongCommunity(true, highlightStyle, communityNames, false);
            console.log(`[MapPanel] highlightFilteredCommunities - 已调用 PudongCommunity`);
          }
        }
      } catch (err) {
        console.error("[MapPanel] 高亮区域失败:", err);
      }
    };

    const redrawFilteredData = async () => {
      // 获取并绘制停车场标记（带筛选参数）
      const lotsFetched = await fetchParkingLots();
      if (lotsFetched) {
        drawParkingLotMarkers();
      } else {
        // 如果没有数据也清掉旧的标记
        const WAYZMap = window.WAYZMapInstance;
        if (WAYZMap && typeof WAYZMap.removeLayerById === "function") {
          WAYZMap.removeLayerById(PARKING_LOT_LAYER_ID);
        }
        parkingLotsData = [];
      }
      // 初始状态显示所有小区高亮，车位保持隐藏
      highlightFilteredCommunities();
      clearCzySpaceLayers();
    };

    const tryRunInitialMapActions = async () => {
      if (!mapReady || !mapSceneLoaded) return;
      if (!window.WAYZMapInstance) return;
      if (initialMapActionsDone) return;
      initialMapActionsDone = true;

      // 注释掉筛选框相关功能
      // updatePendingParkingLocate();

      // 获取并绘制停车场标记（不自动高亮小区与加载车位）
      await redrawFilteredData();

      // 获取小区车位总数
      await fetchResidentialSpaceCount();

      // 不自动加载车位，等待用户点击进入
    };

    const loadFunc = () => {
      console.log("Map initialization callback");
      mapReady = true;
      initialMapActionsDone = false;
      if (sceneReadyFallbackTimer) {
        clearTimeout(sceneReadyFallbackTimer);
        sceneReadyFallbackTimer = null;
      }
      sceneReadyFallbackTimer = setTimeout(() => {
        if (mapSceneLoaded) return;
        mapSceneLoaded = true;
        tryRunInitialMapActions();
      }, 5000);
      tryRunInitialMapActions();
      // drawRedioParking();

      // 触发地图加载完成事件
      emit("map-loaded");
    };

    watch(
      () => props.selectedDeptId,
      () => {
        // 部门变化时，保持车位隐藏
        clearCzySpaceLayers();
        clearParkingAreaLayer();
        // 同步清除散点图层，避免残留
        clearParkingScatterLayer();
      },
    );

    watch(
      () => props.selectedFilters,
      async () => {
        updatePendingParkingLocate();
        // 重新获取并绘制停车场（不高亮、不加载车位）
        clearParkingAreaLayer();
        // 清除散点图层
        clearParkingScatterLayer();
        await redrawFilteredData();
        // 在重新绘制后自动定位到选中的停车场
        // 添加延迟，确保 highlightFilteredCommunities 的操作完全完成
        setTimeout(() => {
          locateSelectedParking();
        }, 300);
      },
      { deep: true },
    );

    const highlightSingleCommunityFromParking = (parking) => {
      if (!parking) return;
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.PudongCommunity !== "function") return;
      const name =
        parking.pXiaoquName ||
        parking.xiaoquName ||
        parking.communityName ||
        parking.community ||
        parking.pJiequName ||
        parking.pPianquName ||
        "";
      // PudongCommunity 的过滤参数期待单个字符串，传数组会导致内部 filter 校验报错
      const targetName = name || "";
      try {
        WAYZMap.PudongCommunity(
          true,
          {
            lineColor: "#2D8CFF",
            fillColor: "rgba(45, 140, 255, 0.18)",
            fillOpacity: 0.25,
            lineWidth: 1,
          },
          targetName,
          true,  // 改为 true，选择停车场后自动定位到小区
        );
        console.log("[MapPanel] 仅高亮当前小区并定位:", targetName);
      } catch (e) {
        console.warn("[MapPanel] 高亮当前小区失败:", e);
      }
    };

    // 获取小区类型停车场的车位总数
    const fetchResidentialSpaceCount = async () => {
      try {
        console.log("[MapPanel] 开始获取小区车位总数");

        // 调用车位接口，获取所有车位数据
        const rawRes = await getSpaceInfo({
          pageNum: 1,
          pageSize: 10000, // 获取所有车位
        });

        const res = parseApiResponse(rawRes);
        if (!res || res.code !== 200) {
          console.warn("[MapPanel] 获取车位数据失败:", res);
          return;
        }

        // 直接使用接口返回的 total 值（在最外层，与 code、msg 同级）
        const residentialSpaceCount = res.total || 0;

        console.log(
          "[MapPanel] 小区车位总数 (从接口total获取):",
          residentialSpaceCount,
        );

        // 发射事件，传递小区车位总数
        emit("spaceCountUpdate", residentialSpaceCount);
      } catch (error) {
        console.error("[MapPanel] 获取小区车位总数失败:", error);
      }
    };

    const enterCommunity = async () => {
      try {
        const parking = selectedParking.value;
        if (!parking) {
          console.warn("[MapPanel] 未选中停车场，无法进入小区停车场");
          return;
        }

        const WAYZMap = window.WAYZMapInstance;
        const payload = {
          parking: parking,
          totalSpaces: parking.pSpacecount || 0,
          usedSpaces: parking.pUsedcount || 0,
          usageRate: calculateUsageRate(parking),
        };

        // 1) 隐藏所有停车场图标
        if (WAYZMap && typeof WAYZMap.removeLayerById === "function") {
          WAYZMap.removeLayerById(PARKING_LOT_LAYER_ID);
          console.log("[MapPanel] 已隐藏停车场图标图层");
        }

        // 2) 清理现有车位图层，避免残留
        clearCzySpaceLayers();

        // 3) 设置当前停车场 ID，用于过滤车位
        const lotId = String(parking.id || parking.pId || parking.pID || "");
        currentParkingLotId.value = lotId;
        console.log("[MapPanel] 设置当前停车场 ID:", currentParkingLotId.value);

        // 4) 加载并显示停车区域（虚线边框）
        if (!lotId) {
          console.warn("[MapPanel] 停车场缺少ID，跳过加载停车区域:", parking);
        } else {
          console.log("[MapPanel] 开始加载停车区域, lotId:", lotId);
          await fetchAndDrawParkingAreas(lotId);
          // 加载区域后，在指定区域左侧撒点（13-16号楼南、28号楼南），若未匹配则回退随机区域
          await scatterIconsLeftOfAreas({
            areaCount: 2,
            pointsPerArea: 1,
            areaNames: ["13-16号楼南", "28号楼南"],
          });
        }

        // 4) 加载当前停车场的车位
        let drewSpaces = false;
        if (!lotId) {
          console.warn("[MapPanel] 停车场缺少ID，跳过加载车位:", parking);
        } else {
          console.log("[MapPanel] 开始加载当前停车场车位, lotId:", lotId);

          // 只传入 psLotId 参数，这是车位表中的停车场ID字段
          const ok = await refreshCzyRingsFromApi({
            psLotId: lotId,
            pageNum: 1,
            pageSize: 5000,
          });
          if (!ok) {
            console.warn("[MapPanel] 当前停车场车位获取失败");
          } else {
            drawCzyPolygons();
            drewSpaces = true;

            // 根据车位数据中的 psOccupyStatus 字段计算实际使用率
            if (
              Array.isArray(czySpacesRawData) &&
              czySpacesRawData.length > 0
            ) {
              console.log(
                "[MapPanel] 开始统计车位数据，总数据量:",
                czySpacesRawData.length,
              );
              console.log("[MapPanel] 当前停车场 lotId:", lotId);

              let totalCount = 0;
              let occupiedCount = 0;
              let freeCount = 0;
              let skippedCount = 0;

              // 过滤出当前停车场的车位数据
              czySpacesRawData.forEach((space, index) => {
                if (space && typeof space === "object") {
                  // 检查车位是否属于当前停车场（字段名是 psLotId）
                  const spaceLotId = String(
                    space.psLotId ||
                      space.pId ||
                      space.lotId ||
                      space.parkingLotId ||
                      "",
                  );

                  // 调试：打印前几条数据的 psLotId
                  if (index < 3) {
                    console.log(
                      `[MapPanel] 车位 ${index} 的 psLotId:`,
                      space.psLotId,
                      "当前停车场:",
                      lotId,
                    );
                  }

                  if (spaceLotId && spaceLotId !== lotId) {
                    skippedCount++;
                    return; // 跳过不属于当前停车场的车位
                  }

                  totalCount++;
                  const occupyStatus =
                    space.psOccupyStatus ?? space.occupyStatus ?? space.status;
                  if (occupyStatus === 1 || occupyStatus === "1") {
                    occupiedCount++;
                  } else if (occupyStatus === 0 || occupyStatus === "0") {
                    freeCount++;
                  }
                }
              });

              // 更新 payload 数据
              payload.totalSpaces = totalCount;
              payload.usedSpaces = occupiedCount;
              payload.freeSpaces = freeCount;
              payload.usageRate =
                totalCount > 0
                  ? Math.round((occupiedCount / totalCount) * 100)
                  : 0;

              console.log("[MapPanel] 车位统计完成:", {
                lotId: lotId,
                原始数据总量: czySpacesRawData.length,
                跳过的车位: skippedCount,
                统计的车位: totalCount,
                占用车位: occupiedCount,
                空闲车位: freeCount,
                使用率: payload.usageRate + "%",
              });
            }
          }
        }

        // 5) 仅高亮当前小区
        highlightSingleCommunityFromParking(parking);

        // 6) 关闭弹窗
        closeMapPopup();
        console.log("[MapPanel] 已关闭停车场弹窗");

        // 7) 发射事件，通知 LeftPanel 切换到泊车位详情视图
        emit("enter-community", payload);
        console.log("[MapPanel] 已发射 enter-community 事件", {
          payload,
          drewSpaces,
        });
      } catch (e) {
        console.error("[MapPanel] 进入小区停车场流程失败:", e);
      }
    };

    const clickFunc = async ({ layers, clickData }) => {
      const debugEnabled = isMapDrawDebugEnabled();

      console.log(
        new Date(),
        "🚀 ~ clickFunc ~ layers, clickData:",
        layers,
        clickData,
      );
      console.log("[MapPanel] PARKING_LOT_LAYER_ID =", PARKING_LOT_LAYER_ID);
      if (debugEnabled) {
        console.log(
          "[MapPanel] layers type:",
          typeof layers,
          "is array:",
          Array.isArray(layers),
        );
        if (Array.isArray(layers)) {
          layers.forEach((layer, idx) => {
            console.log(
              `[MapPanel] layers[${idx}] =`,
              layer,
              "type:",
              typeof layer,
            );
          });
        }
      }

      // 检查是否点击了停车场或区域散点图层
      // layers 是一个对象数组，每个对象有 layerid 属性
      let isClickedParkingLot = false;
      let isClickedParkingScatter = false;
      let parkingLayerData = null;
      let parkingScatterData = null;

      if (Array.isArray(layers)) {
        // 找到停车场图层并获取其数据
        parkingLayerData = layers.find(
          (layer) => layer?.layerid === PARKING_LOT_LAYER_ID,
        );
        parkingScatterData = layers.find(
          (layer) => layer?.layerid === PARKING_SCATTER_LAYER_ID,
        );
        isClickedParkingLot = !!parkingLayerData;
        isClickedParkingScatter = !!parkingScatterData;
      }

      console.log("[MapPanel] isClickedParkingLot =", isClickedParkingLot);
      console.log("[MapPanel] parkingLayerData =", parkingLayerData);
      console.log(
        "[MapPanel] isClickedParkingScatter =",
        isClickedParkingScatter,
      );
      console.log("[MapPanel] parkingScatterData =", parkingScatterData);

      // 如果弹窗已打开，且点击的不是停车场，则关闭弹窗
      // 但保留停车区域和散点图层的显示
      if (
        showParkingPopup.value &&
        !isClickedParkingLot &&
        !isClickedParkingScatter
      ) {
        closeMapPopup();
        showParkingPopup.value = false;
        selectedParking.value = null;
        popupAnchorCoord.value = null;
        // 注释掉清除停车区域的代码，让区域保持显示
        // clearParkingAreaLayer();
        return;
      }

      // 点击区域散点：显示与停车场相同样式的弹窗
      if (isClickedParkingScatter && parkingScatterData) {
        const attributes =
          parkingScatterData.attributes || parkingScatterData || {};

        // 添加详细日志，查看 attributes 的完整内容
        console.log("[MapPanel] 散点图层 attributes 完整内容:", attributes);
        console.log("[MapPanel] attributes.AREAID =", attributes.AREAID);
        console.log("[MapPanel] attributes.DATAID =", attributes.DATAID);
        console.log("[MapPanel] attributes.id =", attributes.id);

        const areaName =
          attributes.AREANAME ||
          attributes.DATANAME ||
          attributes.name ||
          "停车区域";
        const areaId =
          attributes.AREAID || attributes.DATAID || attributes.id || "";
        const dataId = attributes.DATAID || "";

        console.log(
          "[MapPanel] 提取的 areaId =",
          areaId,
          "类型:",
          typeof areaId,
        );

        // 查询区域详情，通过停车场ID获取小区ID
        let xiaoquId = null;
        console.log("[MapPanel] ========== 开始获取小区ID ==========");
        console.log("[MapPanel] 区域ID (areaId):", areaId);

        if (areaId && areaId !== "detail") {
          try {
            // 1. 先获取区域详情，获取停车场ID (lotId)
            const areaDetail = await getParkingAreaDetail({ id: areaId });
            console.log(
              "[MapPanel] 区域详情完整返回:",
              JSON.stringify(areaDetail, null, 2),
            );

            const lotId = areaDetail?.data?.lotId || areaDetail?.lotId || null;
            console.log("[MapPanel] 提取到的停车场ID (lotId):", lotId);

            // 2. 如果有停车场ID，再查询停车场详情获取小区ID
            if (lotId) {
              try {
                const lotDetail = await getParkingLotDetail(lotId);
                console.log(
                  "[MapPanel] 停车场详情完整返回:",
                  JSON.stringify(lotDetail, null, 2),
                );

                // 从停车场详情中提取小区ID，字段名是 pXiaoquId
                xiaoquId =
                  lotDetail?.data?.pXiaoquId || lotDetail?.pXiaoquId || null;
                console.log("[MapPanel] 提取到的小区ID (pXiaoquId):", xiaoquId);
                console.log("[MapPanel] 小区ID类型:", typeof xiaoquId);
              } catch (lotErr) {
                console.error("[MapPanel] 获取停车场详情失败:", lotErr);
              }
            } else {
              console.warn("[MapPanel] 区域详情中没有找到 lotId");
            }
          } catch (err) {
            console.error("[MapPanel] 获取区域详情失败:", err);
          }
        } else {
          console.warn("[MapPanel] areaId 无效，跳过获取区域详情:", areaId);
        }

        console.log("[MapPanel] 最终获取到的小区ID:", xiaoquId);
        console.log("[MapPanel] ========================================");

        // 存储散点数据用于摄像头弹窗
        selectedScatterData.value = {
          areaName,
          areaId,
          dataId,
          xiaoquId, // 传递小区ID
        };

        // 保存摄像头图标的经纬度坐标（从 clickData 获取）
        const lng = clickData?.lng || clickData?.lnglat?.[0];
        const lat = clickData?.lat || clickData?.lnglat?.[1];

        if (lng && lat) {
          scatterCameraPopupAnchorCoord.value = [lng, lat];
          console.log("[MapPanel] 保存摄像头锚点坐标:", [lng, lat]);
        }

        // 显示摄像头弹窗
        showScatterCameraPopup.value = true;

        // 使用经纬度坐标计算弹窗位置（这样弹窗会跟随地图移动）
        updateScatterCameraPopupPosition();

        console.log("[MapPanel] 显示散点摄像头弹窗，锚点坐标:", scatterCameraPopupAnchorCoord.value, "屏幕位置:", scatterCameraPopupPosition.value);

        return;
      }

      if (isClickedParkingLot && parkingLayerData) {
        // 从图层数据中提取属性
        const attributes = parkingLayerData.attributes || parkingLayerData;

        // 尝试多种可能的ID字段
        const clickedId =
          attributes?.DATAID ||
          attributes?.pointId ||
          parkingLayerData?.DATAID ||
          parkingLayerData?.pointId;

        console.log(
          "[MapPanel] clickedId =",
          clickedId,
          "parkingLotsData.length =",
          parkingLotsData?.length,
        );

        if (clickedId && parkingLotsData) {
          const parking = parkingLotsData.find(
            (lot) => String(lot.id || lot.pId || lot.pID) === String(clickedId),
          );

          if (parking) {
            selectedParking.value = parking;

            // 记录锚点经纬度
            const coord = getLotLngLat(parking);
            if (coord && coord.length === 2) {
              popupAnchorCoord.value = { lng: coord[0], lat: coord[1] };
            }

            const areaId = resolveParkingAreaId(parking);
            if (areaId) {
              fetchAndDrawParkingAreas(areaId);
            } else {
              clearParkingAreaLayer();
            }

            // 用地图原生弹窗显示
            showParkingPopupOnMap(parking);
            showParkingPopup.value = true;
            console.log("[MapPanel] 点击停车场:", parking);
          } else {
            console.log(
              "[MapPanel] 未找到对应的停车场数据，clickedId:",
              clickedId,
            );
          }
        } else {
          console.log("[MapPanel] clickedId 或 parkingLotsData 为空");
        }
      }
    };

    const handleMessage = (e) => {
      const data = e.data || {};

      if (data.type === "parkingEnterClick") {
        // 来自地图 iframe 内弹窗的进入停车场点击事件
        enterCommunity();
        return;
      }

      const method = data.method;

      if (method === "sceneloadCallback") {
        mapSceneLoaded = true;
        if (sceneReadyFallbackTimer) {
          clearTimeout(sceneReadyFallbackTimer);
          sceneReadyFallbackTimer = null;
        }
        tryRunInitialMapActions();
        return;
      }

      if (!mapReady || !mapSceneLoaded) return;
      if (!window.WAYZMapInstance) return;
      const WAYZMap = window.WAYZMapInstance;

      switch (method) {
        case "TrackPolylineCallback":
          WAYZMap.removeLayerById("layerPath");
          break;
        case "mapCenterCallback": {
          console.log("获取地图当前中心点坐标", data);
          break;
        }
        case "mapLevelCallback": {
          console.log("获取地图当前缩放级数", data);
          break;
        }
        case "mapMousemoveCallback": {
          try {
            const payload = (data && data.data) || data || {};
            const layers = payload.layers || payload.hoverLayers || [];

            const moveData = payload.moveData || {};
            const pos = moveData.position || {};
            const lng = Number(pos.lng);
            const lat = Number(pos.lat);

            let hoveredLayerId = null;
            if (Array.isArray(layers)) {
              for (const layer of layers) {
                const layerIdRaw =
                  layer && (layer.layerid || layer.layerId || layer.layerID);
                const featureIdRaw =
                  layer &&
                  (layer.lineid ||
                    layer.lineId ||
                    layer.featureId ||
                    layer.featureid ||
                    layer.id);

                const layerId =
                  layerIdRaw === undefined || layerIdRaw === null
                    ? null
                    : String(layerIdRaw);
                const featureId =
                  featureIdRaw === undefined || featureIdRaw === null
                    ? null
                    : String(featureIdRaw);

                if (
                  layerId &&
                  layerId !== "basemap" &&
                  hoverLayerIdSet.has(layerId)
                ) {
                  const isCzyLayer = czyLayerIdSet.has(layerId);
                  if (isCzyLayer && featureId && czySpaceIdSet.has(featureId)) {
                    hoveredLayerId = featureId;
                  } else {
                    hoveredLayerId = layerId;
                  }
                  break;
                }

                if (featureId && czySpaceIdSet.has(featureId)) {
                  hoveredLayerId = featureId;
                  break;
                }
              }
            }

            if (!hoveredLayerId) {
              closeHoverPopupIfNeeded(WAYZMap);
              break;
            }

            if (lastHoverLayerId === hoveredLayerId) {
              break;
            }

            if (lastHoverLayerId !== null) {
              WAYZMap.closePopup();
            }

            lastHoverLayerId = hoveredLayerId;

            if (Number.isFinite(lng) && Number.isFinite(lat)) {
              WAYZMap.showPopup([
                {
                  x: lng,
                  y: lat,
                  content:
                    "<div style='padding:6px 10px;background:#1f2937;color:#fff;border-radius:4px;font-size:12px;white-space:nowrap'>" +
                    getHoverDisplayId(hoveredLayerId) +
                    "</div>",
                  id: HOVER_POPUP_ID,
                },
              ]);
            }
          } catch (err) {
            console.error("mapMousemoveCallback 处理出错:", err);
          }
          break;
        }
        case "doPopupClickReturn": {
          console.log("自定义信息窗", data);
          break;
        }
        case "openbufferSet": {
          console.log("openbufferSet", data);
          break;
        }
        case "changeBufferDis": {
          console.log("changeBufferDis", data);
          break;
        }
        case "closeBufferSet": {
          console.log("closeBufferSet");
          break;
        }
        case "pixelToxyCallback": {
          console.log("屏幕像素转坐标", data);
          break;
        }
        case "xyToPixelCallback": {
          // 不再需要处理屏幕坐标转换
          break;
        }
        case "mapZoomCallback": {
          // 地图缩放时更新摄像头弹窗位置
          updateScatterCameraPopupPosition();
          break;
        }
        case "mapMoveEndCallback": {
          // 地图拖动结束时更新摄像头弹窗位置
          updateScatterCameraPopupPosition();
          break;
        }
        case "mapDrawDoneCallback": {
          try {
            const payload = (data && data.data) || {};
            const layerId =
              payload.layerId ||
              payload.layerid ||
              payload.id ||
              payload.lineId ||
              payload.lineid;

            if (isMapDrawDebugEnabled()) {
              console.log("绘制完成", payload);
            }
          } catch (err) {
            console.warn("[MapPanel] mapDrawDoneCallback 处理失败:", err);
          }
          break;
        }
      }
    };

    onMounted(() => {
      console.log("[MapPanel] onMounted");

      // 绑定全局回调，供地图弹窗中的HTML调用
      window.parkingEnterClick = () => {
        console.log("[MapPanel] 进入小区停车场被点击");
        enterCommunity();
      };

      window.addEventListener("message", handleMessage, false);

      // 1. 等 iframe 加载完
      const iframe = document.getElementById("myiframe");

      const init = async () => {
        console.log(
          "[MapPanel] iframe loaded, start loading WAYZMap via Vite proxy...",
        );
        try {
          // 生产环境（build后）无法使用 Vite 的 proxy，必须使用绝对路径
          // 注意：远程服务器必须支持 CORS，否则会跨域报错
          // 如果有跨域问题，请在生产环境服务器（Nginx）上配置反向代理 /basemap-dongming -> http://10.242.181.248:5236/basemap-dongming
          // 这样浏览器会请求当前域名的 /basemap-dongming/...，Nginx 会帮你转发
          // 线上环境（部署后），使用完整 URL 直接访问地图服务
          // 如果是在本地开发，Vite 会处理这个代理
          const mapUrl = "/basemap-dongming/wayzmap.js";
          const WAYZMap = await import(/* @vite-ignore */ mapUrl);
          console.log("[MapPanel] WAYZMap loaded via proxy:", WAYZMap);
          window.WAYZMapInstance = WAYZMap;

          // 3. 初始化地图，参数与文档/demo 一致
          if (WAYZMap && WAYZMap.initMap) {
            console.log("[MapPanel] calling WAYZMap.initMap...");
            WAYZMap.initMap("map", loadFunc, clickFunc, {
              pitch: 45,
              center: [121.51139099377383, 31.1490313446652],
              zoom: 12,
            });
            console.log("[MapPanel] WAYZMap.initMap called successfully");
          } else {
            console.error(
              "[MapPanel] WAYZMap.initMap not found on remote module, keys:",
              Object.keys(WAYZMap || {}),
            );
          }
        } catch (err) {
          console.error(
            "[MapPanel] Failed to import WAYZMap from remote:",
            err,
          );
        }
      };

      if (iframe) {
        console.log("[MapPanel] iframe found, waiting for load event...");
        iframe.addEventListener("load", init, { once: true });
      } else {
        console.warn("[MapPanel] iframe #myiframe not found, cannot init map");
      }
    });

    onUnmounted(() => {
      console.log("[MapPanel] onUnmounted");
      try {
        closeHoverPopupIfNeeded(window.WAYZMapInstance);
      } catch (e) {}
      try {
        if (sceneReadyFallbackTimer) {
          clearTimeout(sceneReadyFallbackTimer);
          sceneReadyFallbackTimer = null;
        }
      } catch (e) {}
      try {
        if (czyBatchDrawState && czyBatchDrawState.fallbackTimer) {
          clearTimeout(czyBatchDrawState.fallbackTimer);
        }
      } catch (e) {}
      try {
        if (czyBatchIntervalTimer) {
          clearTimeout(czyBatchIntervalTimer);
          czyBatchIntervalTimer = null;
        }
      } catch (e) {}
      czyBatchDrawState = null;
      czyDrawSeq += 1;
      window.removeEventListener("message", handleMessage);
      window.parkingEnterClick = null;
    });

    // goToPoint 测试方法
    const testGoToPoint = () => {
      console.log('='.repeat(60));
      console.log('[MapPanel] 测试 goToPoint 方法');
      console.log('='.repeat(60));

      const WAYZMap = window.WAYZMapInstance;

      if (!WAYZMap) {
        console.error('[MapPanel] WAYZMapInstance 未初始化');
        alert('地图实例未初始化，请等待地图加载完成');
        return;
      }

      if (typeof WAYZMap.goToPoint !== "function") {
        console.error('[MapPanel] goToPoint 方法不存在');
        alert('goToPoint 方法不存在');
        return;
      }

      const lng = parseFloat(testLng.value);
      const lat = parseFloat(testLat.value);
      const zoom = testZoom.value ? parseFloat(testZoom.value) : undefined;

      if (isNaN(lng) || isNaN(lat)) {
        console.error('[MapPanel] 坐标格式错误');
        alert('请输入有效的经纬度坐标');
        return;
      }

      console.log('[MapPanel] 输入参数:');
      console.log('  - 经度 (lng):', lng);
      console.log('  - 纬度 (lat):', lat);
      console.log('  - 缩放级别 (zoom):', zoom);

      const params = {
        lng: lng,
        lat: lat,
        duration: 1000
      };

      if (zoom !== undefined && !isNaN(zoom)) {
        params.zoom = zoom;
      }

      console.log('[MapPanel] 调用 goToPoint，参数:', params);

      try {
        WAYZMap.goToPoint(params);
        console.log('[MapPanel] goToPoint 调用成功');
        console.log('='.repeat(60));
      } catch (error) {
        console.error('[MapPanel] goToPoint 调用失败:', error);
        console.log('='.repeat(60));
        alert('goToPoint 调用失败: ' + error.message);
      }
    };

    return {
      calculateUsageRate,
      enterCommunity,
      resetAfterExit,
      showScatterCameraPopup,
      selectedScatterData,
      scatterCameraPopupStyle,
      closeScatterCameraPopup,
      isInParkingLot,
      // goToPoint 测试
      testLng,
      testLat,
      testZoom,
      testGoToPoint,
    };
  },
};
</script>

<style scoped>
.map-panel {
  width: 100vw;
  height: 100vh;
  position: relative;
  background: transparent;
  pointer-events: none; /* 让容器不阻挡地图点击 */
}

iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
  pointer-events: auto; /* iframe 可以交互 */
}

.scatter-camera-popup {
  position: fixed;
  min-width: 500px;
  max-width: 600px;
  height: 500px;
  background: rgba(36, 92, 139, 0.95);
  border: 2px solid #1e83ba;
  border-radius: 8px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  z-index: 1000;
  color: white;
  font-family: "Microsoft YaHei", Arial, sans-serif;
  pointer-events: auto;
  overflow: hidden;
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(90deg, #1e83ba 0%, #3cdace 50%, #1e83ba 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  flex-shrink: 0;
}

.popup-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
}

.close-btn {
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
}

.popup-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-section {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
}

.info-item .label {
  color: rgba(255, 255, 255, 0.7);
  min-width: 80px;
  font-weight: 500;
}

.info-item .value {
  color: rgba(255, 255, 255, 0.9);
  text-align: right;
  word-break: break-all;
  flex: 1;
}

/* 滚动条美化 */
.popup-content::-webkit-scrollbar {
  width: 8px;
}

.popup-content::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.popup-content::-webkit-scrollbar-thumb {
  background: rgba(62, 184, 214, 0.5);
  border-radius: 4px;
}

.popup-content::-webkit-scrollbar-thumb:hover {
  background: rgba(62, 184, 214, 0.8);
}

/* 车位状态图例 */
.parking-legend {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 20, 40, 0.85);
  border: 1px solid rgba(60, 218, 206, 0.3);
  border-radius: 8px;
  padding: 20px 16px;
  z-index: 100;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.legend-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  gap: 12px;
}

.legend-item:last-child {
  margin-bottom: 0;
}

.color-code {
  color: #ffffff;
  font-size: 13px;
  font-family: "Courier New", monospace;
  min-width: 60px;
  text-align: left;
}

.color-box {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  flex-shrink: 0;
}

.legend-label {
  color: #ffffff;
  font-size: 14px;
  white-space: nowrap;
  font-weight: 400;
}

/* goToPoint 测试面板 */
.goto-test-panel {
  position: absolute;
  left: 20px;
  top: 20px;
  background: rgba(0, 20, 40, 0.9);
  border: 2px solid rgba(60, 218, 206, 0.5);
  border-radius: 8px;
  padding: 16px;
  z-index: 100;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  pointer-events: auto;
  min-width: 280px;
}

.test-title {
  color: #3cdace;
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 12px;
  text-align: center;
  border-bottom: 1px solid rgba(60, 218, 206, 0.3);
  padding-bottom: 8px;
}

.test-inputs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.test-input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(60, 218, 206, 0.3);
  border-radius: 4px;
  padding: 8px 12px;
  color: #ffffff;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.test-input:focus {
  border-color: #3cdace;
  background: rgba(255, 255, 255, 0.15);
}

.test-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.test-button {
  width: 100%;
  background: linear-gradient(135deg, #3cdace 0%, #2a9d8f 100%);
  border: none;
  border-radius: 4px;
  padding: 10px 16px;
  color: #ffffff;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(60, 218, 206, 0.3);
}

.test-button:hover {
  background: linear-gradient(135deg, #4ee4d4 0%, #35b5a5 100%);
  box-shadow: 0 4px 12px rgba(60, 218, 206, 0.5);
  transform: translateY(-1px);
}

.test-button:active {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(60, 218, 206, 0.4);
}
</style>
