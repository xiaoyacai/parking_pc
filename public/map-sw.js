// Service Worker - 拦截并重写所有网络请求
self.addEventListener('install', (event) => {
  console.log('[Service Worker] 安装中...');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] 激活中...');
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // 重写 ArcGIS API 资源 URL
  if (url.includes('10.242.181.248:5236/arc_js_api')) {
    const newUrl = url.replace('http://10.242.181.248:5236/arc_js_api',
                                self.location.origin + '/arc_js_api');

    console.log('[Service Worker] 重写 URL:', url, '->', newUrl);

    event.respondWith(
      fetch(newUrl, {
        method: event.request.method,
        headers: event.request.headers,
        mode: 'cors',
        credentials: 'omit'
      })
    );
    return;
  }

  // 重写地图资源 URL
  if (url.includes('aimap.pudong.sh:5236')) {
    const newUrl = url.replace('http://aimap.pudong.sh:5236',
                                self.location.origin + '/basemap-dongming');

    console.log('[Service Worker] 重写 URL:', url, '->', newUrl);

    event.respondWith(
      fetch(newUrl, {
        method: event.request.method,
        headers: event.request.headers,
        mode: 'cors',
        credentials: 'omit'
      })
    );
    return;
  }

  // 其他请求正常处理
  event.respondWith(fetch(event.request));
});
