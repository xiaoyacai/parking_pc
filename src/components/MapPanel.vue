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
import { onMounted, onUnmounted } from 'vue';
import czyRings from '../../czy.json';
import redioParking from '../../redio_parking.json';

export default {
  name: 'MapPanel',
  setup() {
    const CZY_LOCATE_LAYER_ID = '__czy_locate__';
    const REDIO_LOCATE_LAYER_ID = '__redio_locate__';
    const REDIO_RADIALS_LAYER_ID = '__redio_radials__';
    const HOVER_POPUP_ID = 'hover-layerid';

    let lastCzyLayerIds = [];
    let czyLayerIdSet = new Set();
    let lastRedioSegmentLayerIds = [];
    let redioSegmentLayerIdSet = new Set();
    let hoverLayerIdSet = new Set();
    let lastHoverLayerId = null;

    const getHoverDisplayId = (layerId) => {
      const text = String(layerId ?? '');
      const match = text.match(/(\d+)\s*$/);
      if (!match) return text;
      const digits = match[1];
      return digits.slice(-3).padStart(3, '0');
    };

    const rebuildHoverLayerIdSet = () => {
      hoverLayerIdSet = new Set([...czyLayerIdSet, ...redioSegmentLayerIdSet]);
    };

    const closeHoverPopupIfNeeded = (WAYZMap) => {
      if (lastHoverLayerId === null) return;
      if (WAYZMap && typeof WAYZMap.closePopup === 'function') {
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

    const getCzyEntries = () => {
      if (!czyRings || typeof czyRings !== 'object') return [];
      return Object.entries(czyRings)
        .filter(([, ring]) => Array.isArray(ring) && ring.length >= 3)
        .map(([id, ring]) => [id, ensureClosedRing(ring)]);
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
      if (!WAYZMap || typeof WAYZMap.addPolygonToMap !== 'function') return;

      try {
        if (typeof WAYZMap.removeLayerById === 'function') {
          for (const layerId of lastCzyLayerIds) {
            WAYZMap.removeLayerById(layerId);
          }
          WAYZMap.removeLayerById(CZY_LOCATE_LAYER_ID);
        }

        const entries = getCzyEntries();
        if (!entries.length) {
          console.warn('[MapPanel] czy.json 没有可用的 rings 数据，跳过绘制');
          return;
        }

        lastCzyLayerIds = entries.map(([id]) => id);
        czyLayerIdSet = new Set(lastCzyLayerIds);
        rebuildHoverLayerIdSet();

        const bboxRing = getBBoxRing(entries);
        if (bboxRing) {
          WAYZMap.addPolygonToMap({
            layerId: CZY_LOCATE_LAYER_ID,
            isGoLocate: true,
            isblock: false,
            legendVisible: false,
            popupEnabled: false,
            geometrys: [
              {
                lineId: CZY_LOCATE_LAYER_ID,
                rings: [bboxRing],
              },
            ],
            symbolStyle: {
              'line-color': 'rgba(0,0,0,0)',
              'fill-color': 'rgba(0,0,0,0)',
              'fill-opacity': 0,
              'line-width': '0px',
            },
          });
        }

        for (const [id, ring] of entries) {
          WAYZMap.addPolygonToMap({
            layerId: id,
            isGoLocate: false,
            isblock: true,
            legendVisible: false,
            popupEnabled: false,
            geometrys: [
              {
                lineId: id,
                rings: [ring],
              },
            ],
            symbolStyle: {
              'line-color': '#00E5FF',
              'fill-color': '#00E5FF',
              'fill-opacity': 0.25,
              'line-width': '1px',
            },
          });
        }
      } catch (err) {
        console.error('[MapPanel] 绘制 czy.json 面失败:', err);
      }
    };

    const getRedioSegmentEntries = () => {
      const segments = redioParking && redioParking.segments;
      if (!Array.isArray(segments)) return [];
      return segments
        .filter(
          seg =>
            seg &&
            typeof seg.layerId === 'string' &&
            Array.isArray(seg.ring) &&
            seg.ring.length >= 3
        )
        .map(seg => [seg.layerId, ensureClosedRing(seg.ring)]);
    };

    const drawRedioParking = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.addPolygonToMap !== 'function') return;

      try {
        if (typeof WAYZMap.removeLayerById === 'function') {
          for (const layerId of lastRedioSegmentLayerIds) {
            WAYZMap.removeLayerById(layerId);
          }
          WAYZMap.removeLayerById(REDIO_LOCATE_LAYER_ID);
          WAYZMap.removeLayerById(REDIO_RADIALS_LAYER_ID);
        }

        const entries = getRedioSegmentEntries();
        if (!entries.length) {
          console.warn('[MapPanel] redio_parking.json 没有可用的 segments 数据，跳过绘制');
          return;
        }

        lastRedioSegmentLayerIds = entries.map(([id]) => id);
        redioSegmentLayerIdSet = new Set(lastRedioSegmentLayerIds);
        rebuildHoverLayerIdSet();

        const bboxRing = getBBoxRing(entries);
        if (bboxRing) {
          WAYZMap.addPolygonToMap({
            layerId: REDIO_LOCATE_LAYER_ID,
            isGoLocate: true,
            isblock: false,
            legendVisible: false,
            popupEnabled: false,
            geometrys: [
              {
                lineId: REDIO_LOCATE_LAYER_ID,
                rings: [bboxRing],
              },
            ],
            symbolStyle: {
              'line-color': 'rgba(0,0,0,0)',
              'fill-color': 'rgba(0,0,0,0)',
              'fill-opacity': 0,
              'line-width': '0px',
            },
          });
        }

        for (const [id, ring] of entries) {
          WAYZMap.addPolygonToMap({
            layerId: id,
            isGoLocate: false,
            isblock: true,
            legendVisible: false,
            popupEnabled: false,
            geometrys: [
              {
                lineId: id,
                rings: [ring],
              },
            ],
            symbolStyle: {
              'line-color': '#00E5FF',
              'fill-color': '#00E5FF',
              'fill-opacity': 0.25,
              'line-width': '1px',
            },
          });
        }

        const radials = redioParking && redioParking.radials;
        if (radials && typeof WAYZMap.addPolylineToMap === 'function' && Array.isArray(radials.polylines)) {
          WAYZMap.addPolylineToMap({
            layerId: REDIO_RADIALS_LAYER_ID,
            isGoLocate: false,
            legendVisible: false,
            popupEnabled: false,
            polylines: radials.polylines.map(pl => ({
              ...pl,
              symbolStyle: {
                lineColor: '#00E5FF',
                lineWidth: '1',
              },
            })),
          });
        }
      } catch (err) {
        console.error('[MapPanel] 绘制 redio.docx 车位失败:', err);
      }
    };

    const applyBuildingOpacity = (opacity = 0.8) => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap || typeof WAYZMap.setLayerStyle !== 'function') return;
      try {
        WAYZMap.setLayerStyle('building', {
          'fill-extrusion-opacity': opacity,
        });
      } catch (err) {
        console.warn('[MapPanel] setLayerStyle(building) failed:', err);
      }
    };

    const loadFunc = () => {
      console.log('Map initialization callback');
      applyBuildingOpacity(0.8);
      drawCzyPolygons();
      drawRedioParking();
    };

    const clickFunc = ({ layers, clickData }) => {
      console.log(new Date(), '🚀 ~ clickFunc ~ layers, clickData:', layers, clickData);
    };

    const handleMessage = e => {
      const data = e.data || {};

      if (!window.WAYZMapInstance) return;
      const WAYZMap = window.WAYZMapInstance;

      switch (data.method) {
        case 'TrackPolylineCallback':
          WAYZMap.removeLayerById('layerPath');
          break;
        case 'mapCenterCallback': {
          console.log('获取地图当前中心点坐标', data);
          break;
        }
        case 'mapLevelCallback': {
          console.log('获取地图当前缩放级数', data);
          break;
        }
        case 'mapMousemoveCallback': {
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
                const layerId = layer && (layer.layerid || layer.layerId || layer.id);
                if (!layerId || layerId === 'basemap') continue;
                if (hoverLayerIdSet.has(layerId)) {
                  hoveredLayerId = layerId;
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
                    '</div>',
                  id: HOVER_POPUP_ID,
                },
              ]);
            }
          } catch (err) {
            console.error('mapMousemoveCallback 处理出错:', err);
          }
          break;
        }
        case 'doPopupClickReturn': {
          console.log('自定义信息窗', data);
          break;
        }
        case 'openbufferSet': {
          console.log('openbufferSet', data);
          break;
        }
        case 'changeBufferDis': {
          console.log('changeBufferDis', data);
          break;
        }
        case 'closeBufferSet': {
          console.log('closeBufferSet');
          break;
        }
        case 'pixelToxyCallback': {
          console.log('屏幕像素转坐标', data);
          break;
        }
        case 'xyToPixelCallback': {
          console.log('坐标转屏幕像素', data);
          break;
        }
        case 'mapZoomCallback': {
          break;
        }
        case 'mapDrawDoneCallback': {
          console.log('绘制完成', data.data);
          break;
        }
      }
    };

    onMounted(() => {
      console.log('[MapPanel] onMounted');
      window.addEventListener('message', handleMessage, false);

      // 1. 等 iframe 加载完
      const iframe = document.getElementById('myiframe');

      const init = async () => {
        console.log('[MapPanel] iframe loaded, start loading WAYZMap via Vite proxy...');
        try {
          // 生产环境（build后）无法使用 Vite 的 proxy，必须使用绝对路径
          // 注意：远程服务器必须支持 CORS，否则会跨域报错
          // 如果有跨域问题，请在生产环境服务器（Nginx）上配置反向代理 /basemap-dongming -> http://10.242.181.248:5236/basemap-dongming
          // 这样浏览器会请求当前域名的 /basemap-dongming/...，Nginx 会帮你转发
          // 线上环境（部署后），使用相对路径，由 Nginx 代理转发
          // 如果是在本地开发，Vite 会处理这个代理
          const mapUrl = '/basemap-dongming/wayzmap.js';
          const WAYZMap = await import(/* @vite-ignore */ mapUrl);
          console.log('[MapPanel] WAYZMap loaded via proxy:', WAYZMap);
          window.WAYZMapInstance = WAYZMap;

          // 3. 初始化地图，参数与文档/demo 一致
          if (WAYZMap && WAYZMap.initMap) {
            console.log('[MapPanel] calling WAYZMap.initMap...');
            WAYZMap.initMap('map', loadFunc, clickFunc, {
              pitch: 45,
              center: [121.51139099377383, 31.1490313446652],
              zoom: 12,
            });
            console.log('[MapPanel] WAYZMap.initMap called successfully');
          } else {
            console.error(
              '[MapPanel] WAYZMap.initMap not found on remote module, keys:',
              Object.keys(WAYZMap || {})
            );
          }
        } catch (err) {
          console.error('[MapPanel] Failed to import WAYZMap from remote:', err);
        }
      };

      if (iframe) {
        console.log('[MapPanel] iframe found, waiting for load event...');
        iframe.addEventListener('load', init, { once: true });
      } else {
        console.warn('[MapPanel] iframe #myiframe not found, cannot init map');
      }
    });

    onUnmounted(() => {
      console.log('[MapPanel] onUnmounted');
      try {
        closeHoverPopupIfNeeded(window.WAYZMapInstance);
      } catch (e) {}
      window.removeEventListener('message', handleMessage);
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
