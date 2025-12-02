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

export default {
  name: 'MapPanel',
  setup() {
    const loadFunc = () => {
      console.log('Map initialization callback');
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
          console.log('mouse move data', data);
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
