<template>
  <div class="map-panel">
    <!-- 地图 iframe，必须使用 id="myiframe"，远程 wayzmap.html 与 wayzmap.js 域名保持一致，便于 postMessage 校验 -->
    <iframe
      id="myiframe"
      src="http://10.242.181.248:5236/basemap-dongming/wayzmap.html"
      frameborder="0"
    ></iframe>
  </div>
</template>

<script>
import { onMounted, onUnmounted, watch } from "vue";
import redioParking from "../../redio_parking.json";
import Camera from "./Camera.vue";
import {
  getSpaceInfo
} from "../api/bigscreen";
export default {
  name: "MapPanel",
  props: {
    selectedDeptId: {
      type: [Number, String],
      default: null,
    },
  },
  setup(props) {
    const CZY_LOCATE_LAYER_ID = "__czy_locate__";
    const REDIO_LOCATE_LAYER_ID = "__redio_locate__";
    const REDIO_RADIALS_LAYER_ID = "__redio_radials__";
    const HOVER_POPUP_ID = "hover-layerid";

    let mapReady = false;
    let mapSceneLoaded = false;
    let czyRingsFromApi = null;
    let spaceInfoFetchSeq = 0;
    let pendingCzyDraw = false;
    let czyRingsFetchPromise = null;
    let czyDrawSeq = 0;
    let czyBatchDrawState = null;
    let initialMapActionsDone = false;
    let sceneReadyFallbackTimer = null;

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
        underscoreParts[underscoreParts.length - 1]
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
      const params = { pageNum: 1, pageSize: 9999 };
      if (props.selectedDeptId != null && props.selectedDeptId !== "") {
        params.deptId = props.selectedDeptId;
      }
      return params;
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
          .map((item) => (item && typeof item === "object" ? item.areaData : item))
          .filter((v) => v !== undefined && v !== null);
      }

      if (typeof data === "object") {
        if (Object.prototype.hasOwnProperty.call(data, "areaData")) {
          return [data.areaData];
        }

        for (const key of ["records", "rows", "list", "items", "result", "data"]) {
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

    const refreshCzyRingsFromApi = async () => {
      const currentSeq = ++spaceInfoFetchSeq;
      const debugEnabled = isMapDrawDebugEnabled();
      const debugGroupTitle = `[MapPanel] getSpaceInfo/areaData 调试 seq=${currentSeq}`;
      try {
        const params = buildSpaceInfoParams();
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
              res
            );
          }
        }

        if (debugEnabled) {
          console.log("typeof rawRes =", typeof rawRes);
          console.log("typeof res =", typeof res, "Array.isArray(res) =", Array.isArray(res));
          console.log("res.code =", res && typeof res === "object" ? res.code : undefined);
          const resData = res && typeof res === "object" ? res.data : undefined;
          console.log("typeof res.data =", typeof resData, "Array.isArray =", Array.isArray(resData));
          if (Array.isArray(resData)) {
            console.log("res.data.length =", resData.length);
            if (resData.length) {
              console.log("res.data[0] keys =", Object.keys(resData[0] || {}));
              console.log(
                "res.data[0].areaData preview =",
                String(resData[0]?.areaData ?? "").slice(0, 180)
              );
            }
          } else if (resData && typeof resData === "object") {
            console.log("res.data keys =", Object.keys(resData || {}).slice(0, 30));
          } else {
            console.log("res.data preview =", String(resData ?? "").slice(0, 180));
          }
          if (res && typeof res === "object" && !Array.isArray(res)) {
            console.log("top-level keys =", Object.keys(res || {}).slice(0, 30));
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
          console.warn("[MapPanel] getSpaceInfo 未返回 areaData:", dataContainer);
          return false;
        }

        const merged = {};
        for (const rawValue of areaDataValues) {
          const parsed = parseAreaDataValue(rawValue);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue;
          Object.assign(merged, parsed);
        }

        if (!Object.keys(merged).length) {
          console.warn("[MapPanel] areaData 解析后为空，无法绘制:", areaDataValues);
          return false;
        }

        czyRingsFromApi = merged;
        if (debugEnabled) {
          const ids = Object.keys(merged);
          const firstId = ids[0];
          const firstRing = normalizeRing(merged[firstId]);
          console.log("merged ids count =", ids.length);
          console.log("sample id =", firstId);
          console.log("sample ring points =", firstRing ? firstRing.length : "(invalid)");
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

      for (const [id, ring] of Object.entries(czyRingsFromApi)) {
        const normalized = normalizeRing(ring);
        if (!normalized) {
          invalidCount += 1;
          continue;
        }
        entries.push([id, normalized]);
      }

      if (invalidCount && isMapDrawDebugEnabled()) {
        console.warn(
          "[MapPanel] areaData ring 格式不合法，已跳过:",
          invalidCount,
          "/",
          invalidCount + entries.length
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

    const drawCzyPolygons = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.addPolygonToMap !== "function") return;

      const scheduleNext = (fn) => {
        if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(fn);
          return;
        }
        setTimeout(fn, 0);
      };

      const debugEnabled = isMapDrawDebugEnabled();
      const drawToken = ++czyDrawSeq;
      try {
        closeHoverPopupIfNeeded(WAYZMap);

        const entries = getCzyEntries();
        if (!entries.length) {
          console.warn("[MapPanel] areaData 没有可用的 rings 数据，跳过绘制");
          return;
        }

        if (debugEnabled) {
          const sampleIds = entries.slice(0, 3).map(([id]) => id);
          console.log("[MapPanel] drawCzyPolygons entries =", entries.length, "sample =", sampleIds);
        }

        const REMOVE_BATCH_SIZE = 300;
        const DRAW_BATCH_SIZE = 100;
        const BATCH_DONE_FALLBACK_MS = 5000;

        const removeOldLayers = () => {
          if (drawToken !== czyDrawSeq) return;
          if (typeof WAYZMap.removeLayerById !== "function") {
            startDrawNewLayers();
            return;
          }

          const idsToRemove = [...lastCzyLayerIds, CZY_LOCATE_LAYER_ID];
          let index = 0;

          const removeBatch = () => {
            if (drawToken !== czyDrawSeq) return;
            const end = Math.min(index + REMOVE_BATCH_SIZE, idsToRemove.length);
            for (let i = index; i < end; i += 1) {
              WAYZMap.removeLayerById(idsToRemove[i]);
            }
            index = end;
            if (index < idsToRemove.length) {
              scheduleNext(removeBatch);
              return;
            }
            startDrawNewLayers();
          };

          removeBatch();
        };

        const startDrawNewLayers = () => {
          if (drawToken !== czyDrawSeq) return;

          const batchLayerIds = [];
          const total = entries.length;
          const batchCount = Math.ceil(total / DRAW_BATCH_SIZE);
          for (let i = 0; i < batchCount; i += 1) {
            batchLayerIds.push(
              `CZY_SPACES_${drawToken}_${String(i + 1).padStart(3, "0")}`
            );
          }

          lastCzyLayerIds = batchLayerIds;
          czyLayerIdSet = new Set(batchLayerIds);
          czySpaceIdSet = new Set(entries.map(([id]) => id));
          rebuildHoverLayerIdSet();

          const hasPerformanceNow =
            typeof performance !== "undefined" &&
            performance &&
            typeof performance.now === "function";
          const startedAt = hasPerformanceNow ? performance.now() : Date.now();

          czyBatchDrawState = {
            token: drawToken,
            entries,
            index: 0,
            total,
            batchSize: DRAW_BATCH_SIZE,
            pending: 0,
            pendingLayerIds: new Set(),
            fallbackTimer: null,
            batchDoneScheduled: false,
            batchLayerIds,
            startedAt,
            hasPerformanceNow,
            debugEnabled,
          };

          const clearFallbackTimer = () => {
            if (!czyBatchDrawState || czyBatchDrawState.token !== drawToken) return;
            const timer = czyBatchDrawState.fallbackTimer;
            if (timer) {
              clearTimeout(timer);
              czyBatchDrawState.fallbackTimer = null;
            }
          };

          const finishBatchAndContinue = () => {
            if (!czyBatchDrawState || czyBatchDrawState.token !== drawToken) return;
            if (czyBatchDrawState.batchDoneScheduled) return;
            czyBatchDrawState.batchDoneScheduled = true;
            clearFallbackTimer();
            czyBatchDrawState.pending = 0;
            czyBatchDrawState.pendingLayerIds.clear();
            scheduleNext(drawNextBatch);
          };

          const drawNextBatch = () => {
            if (!czyBatchDrawState || czyBatchDrawState.token !== drawToken) return;
            const { index, total, batchSize, batchLayerIds } = czyBatchDrawState;
            if (index >= total) {
              if (debugEnabled) {
                const endedAt = hasPerformanceNow ? performance.now() : Date.now();
                console.log(
                  `[MapPanel] drawCzyPolygons done: ${total} polygons, ${(endedAt - startedAt).toFixed(0)}ms`
                );
              }
              return;
            }

            const end = Math.min(index + batchSize, total);
            const batchIndex = Math.floor(index / batchSize);
            const layerId = batchLayerIds[batchIndex] || `CZY_SPACES_${drawToken}_${String(batchIndex + 1).padStart(3, "0")}`;
            const geometrys = [];
            for (let i = index; i < end; i += 1) {
              const [id, ring] = entries[i];
              geometrys.push({
                lineId: id,
                name: id,
                rings: [ring],
              });
              console.log(`[MapPanel] 绘制车位: ${id} (${i + 1}/${total})`);
            }

            WAYZMap.addPolygonToMap({
              layerId,
              isGoLocate: false,
              isblock: true,
              legendVisible: false,
              popupEnabled: true,
              geometrys,
              symbolStyle: {
                "line-color": "#00E5FF",
                "fill-color": "#00E5FF",
                "fill-opacity": 0.25,
                "line-width": "1px",
              },
            });

            czyBatchDrawState.index = end;
            czyBatchDrawState.pending = 1;
            czyBatchDrawState.pendingLayerIds = new Set([layerId]);
            czyBatchDrawState.batchDoneScheduled = false;

            clearFallbackTimer();
            czyBatchDrawState.fallbackTimer = setTimeout(() => {
              if (!czyBatchDrawState || czyBatchDrawState.token !== drawToken) return;
              if (czyBatchDrawState.pending > 0) {
                finishBatchAndContinue();
              }
            }, BATCH_DONE_FALLBACK_MS);
          };

          czyBatchDrawState.advance = finishBatchAndContinue;
          scheduleNext(drawNextBatch);
        };

        removeOldLayers();
      } catch (err) {
        console.error("[MapPanel] 绘制 areaData 面失败:", err);
      }
    };

    const refreshAndDrawCzyPolygons = async () => {
      if (!mapReady || !mapSceneLoaded) {
        pendingCzyDraw = true;
        return true;
      }
      const ok = await ensureCzyRingsLoaded();
      if (!ok) return false;
      pendingCzyDraw = false;
      drawCzyPolygons();
      return true;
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

    const tryRunInitialMapActions = () => {
      if (!mapReady || !mapSceneLoaded) return;
      if (!window.WAYZMapInstance) return;
      if (initialMapActionsDone) return;
      initialMapActionsDone = true;

      refreshAndDrawCzyPolygons();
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
    };

    watch(
      () => props.selectedDeptId,
      () => {
        refreshAndDrawCzyPolygons();
      }
    );

    const clickFunc = ({ layers, clickData }) => {
      console.log(
        new Date(),
        "🚀 ~ clickFunc ~ layers, clickData:",
        layers,
        clickData
      );
    };

    const handleMessage = (e) => {
      const data = e.data || {};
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

                if (layerId && layerId !== "basemap" && hoverLayerIdSet.has(layerId)) {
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
          console.log("坐标转屏幕像素", data);
          break;
        }
        case "mapZoomCallback": {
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

            if (czyBatchDrawState && czyBatchDrawState.pending > 0) {
              if (layerId && czyBatchDrawState.pendingLayerIds.has(layerId)) {
                czyBatchDrawState.pendingLayerIds.delete(layerId);
                czyBatchDrawState.pending = Math.max(0, czyBatchDrawState.pending - 1);
              }

              if (czyBatchDrawState.pending <= 0) {
                const timer = czyBatchDrawState.fallbackTimer;
                if (timer) {
                  clearTimeout(timer);
                  czyBatchDrawState.fallbackTimer = null;
                }
                if (typeof czyBatchDrawState.advance === "function") {
                  czyBatchDrawState.advance();
                }
              }
            }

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
      window.addEventListener("message", handleMessage, false);

      // 1. 等 iframe 加载完
      const iframe = document.getElementById("myiframe");

      const init = async () => {
        console.log(
          "[MapPanel] iframe loaded, start loading WAYZMap via Vite proxy..."
        );
        try {
          // 生产环境（build后）无法使用 Vite 的 proxy，必须使用绝对路径
          // 注意：远程服务器必须支持 CORS，否则会跨域报错
          // 如果有跨域问题，请在生产环境服务器（Nginx）上配置反向代理 /basemap-dongming -> http://10.242.181.248:5236/basemap-dongming
          // 这样浏览器会请求当前域名的 /basemap-dongming/...，Nginx 会帮你转发
          // 线上环境（部署后），使用相对路径，由 Nginx 代理转发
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
              Object.keys(WAYZMap || {})
            );
          }
        } catch (err) {
          console.error(
            "[MapPanel] Failed to import WAYZMap from remote:",
            err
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
      czyBatchDrawState = null;
      czyDrawSeq += 1;
      window.removeEventListener("message", handleMessage);
    });

    return {};
  },
};
</script>

<style scoped>
.map-panel {
  width: 100vw;
  height: 100vh;
  position: relative;
  background: transparent;
}

iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}
</style>
