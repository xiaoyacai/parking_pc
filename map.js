const iframeId = "myiframe";
// 这个变量在 webpack.config.js 中被替换掉，本地调试时指向本地，上线时指向 http://10.242.181.248:5236
const pageUrl = `http://10.220.111.128:18003`;
// const pageUrl = `http://localhost:8080`

// 接口1：初始化
function initMap(id, loadFunc, clickFunc, style, params) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      initMap: { id, style, params },
    },
    pageUrl,
  );
  window.top.addEventListener(
    "message",
    function (e) {
      var data = e.data;
      switch (data.method) {
        case "maploadCallback": {
          loadFunc();
          break;
        }
        case "mapclickCallback": {
          clickFunc(data.data);
          break;
        }
      }
    },
    false,
  );
}
function removeLayerById(layerId) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      removeLayerById: { layerId },
    },
    pageUrl,
  );
}
function setLayerVisibleById(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      setLayerVisibleById: option,
    },
    pageUrl,
  );
}
// 地图返回全景视角
function goToInitialExtent() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      goToInitialExtent: {},
    },
    pageUrl,
  );
}
// 单个街镇定位缩放
function goToStreetByName(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      goToStreetByName: option,
    },
    pageUrl,
  );
}
// 清除街镇定位
function clearStreetLocateLayer() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      clearStreetLocateLayer: {},
    },
    pageUrl,
  );
}
// 单个居委定位缩放
function goToCommitteeByName(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      goToCommitteeByName: option,
    },
    pageUrl,
  );
}
// 清除居委定位
function clearCommitteeLocate() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      clearCommitteeLocate: {},
    },
    pageUrl,
  );
}
// 图层过滤
function setLayerFilter(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      setLayerFilter: option,
    },
    pageUrl,
  );
}
// 清除过滤
function clearFilter(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      clearFilter: option,
    },
    pageUrl,
  );
}
// 定位到点
function goToPoint(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      goToPoint: option,
    },
    pageUrl,
  );
}
// 定位到四至
function goToBound(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      goToBound: option,
    },
    pageUrl,
  );
}
//
function fitLayers(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      fitLayers: option,
    },
    pageUrl,
  );
}
// 重置地图
function ResetMap() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      ResetMap: {},
    },
    pageUrl,
  );
}
//清空所有图层
function ResetLayer() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      ResetLayer: {},
    },
    pageUrl,
  );
}
//清空所有图层
function ClearMap() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      ResetLayer: {},
    },
    pageUrl,
  );
}
// 清除图层
function clearLayerById(layerId) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      clearLayerById: layerId,
    },
    pageUrl,
  );
}
//图层开关
function setVisibleLayers(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      setVisibleLayers: opt,
    },
    pageUrl,
  );
}
// 接口2：撒点
function addPointsToMap(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      addPointsToMap: option,
    },
    pageUrl,
  );
}
// 接口2：撒线
function addPolylineToMap(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      addPolylineToMap: option,
    },
    pageUrl,
  );
}

// 接口3：闪烁已撒的点
function pointFlicker(layerId, id, isGoto) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      pointFlicker: {
        layerId,
        id,
        isGoto,
      },
    },
    pageUrl,
  );
}

// 接口4：关闭闪烁已撒的点
function closePointFlicker() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closePointFlicker: {},
    },
    pageUrl,
  );
}

// 接口5：高亮已撒的点
function pointHighLight(id, isGoto, highlightSize) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      pointHighLight: {
        id,
        isGoto,
        highlightSize,
      },
    },
    pageUrl,
  );
}

// 接口6：关闭高亮已撒的点
function closePointHighLight(id) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closePointHighLight: {
        id,
      },
    },
    pageUrl,
  );
}

//撒点唯一值渲染
function addPointsToMapUnique(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      addPointsToMapUnique: opt,
    },
    pageUrl,
  );
}

// 聚合撒点
function addPointsToCluster(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      addPointsToCluster: opt,
    },
    pageUrl,
  );
}

// 关闭聚合撒点
function closeCluster() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closeCluster: {},
    },
    pageUrl,
  );
}

// 接口7：已撒的点转成热力图
function pointHeatLayer(heatRender) {
  // 有点麻烦
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      pointHeatLayer: {
        heatRender,
      },
    },
    pageUrl,
  );
}

// 接口8：关闭已撒的点转成热力图
function closePointHeatLayer() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closePointHeatLayer: {},
    },
    pageUrl,
  );
}

// 接口9：测距
function measureLength() {
  // 打开绘图模式的画线模式，将距离用popup的形式显示在鼠标位置
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      measureLength: {},
    },
    pageUrl,
  );
}

// 接口10：测面积
function measureSquare() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      measureSquare: {},
    },
    pageUrl,
  );
}

// 接口11：地图缩小
function ZoomOut(index) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      ZoomOut: {
        index,
      },
    },
    pageUrl,
  );
}

// 接口12：地图放大
function ZoomIn(index) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      ZoomIn: {
        index,
      },
    },
    pageUrl,
  );
}

// 接口13：获取地图当前中心点坐标
function doOnMapCenter() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOnMapCenter: {},
    },
    pageUrl,
  );
}

// 接口14：获取地图当前缩放级数
function doOnMapLevel() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOnMapLevel: {},
    },
    pageUrl,
  );
}

// 接口15：地图清空
function clearDraw() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      clearDraw: {},
    },
    pageUrl,
  );
}

// 接口16：点击绘制点
function doOndrawPoint() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOndrawPoint: {},
    },
    pageUrl,
  );
}

// 接口17：取消上一个绘制点
function doOnUndoLastPoint() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOnUndoLastPoint: {},
    },
    pageUrl,
  );
}

// 接口18：绘制矩形
function doOnDrawPolygonSquare() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOnDrawPolygonSquare: {},
    },
    pageUrl,
  );
}

// 绘制多边形
function doOnDrawPolygon() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOnDrawPolygon: {},
    },
    pageUrl,
  );
}

// 接口19：绘制圆形
function doOnDrawPolygonCircle() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOnDrawPolygonCircle: {},
    },
    pageUrl,
  );
}
// 画面
function addPolygonToMap(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      addPolygonToMap: opt,
    },
    pageUrl,
  );
}
// 中心点画圆
function drawCircleByPointAndRadius(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      drawCircleByPointAndRadius: opt,
    },
    pageUrl,
  );
}
// 接口20：高亮街道
function doOnLightArea(type, where, colorList, orderField) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOnLightArea: {
        type,
        where,
        colorList,
        orderField,
      },
    },
    pageUrl,
  );
}

// 接口21：自定义弹窗
function showPopup(popsArray) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showPopup: {
        popsArray,
      },
    },
    pageUrl,
  );
}

// 接口22：关闭自定义弹窗
function closePopup(id) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closePopup: { id },
    },
    pageUrl,
  );
}

// 接口23：打开热力图
function doOpenHeatLayer() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOpenHeatLayer: {},
    },
    pageUrl,
  );
}

// 接口24：关闭热力图
function doCloseHeatLayer() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doCloseHeatLayer: {},
    },
    pageUrl,
  );
}

// 接口25：设置中心点
function doOnMapSetCenter(x, y, zoom, pitch) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOnMapSetCenter: {
        x,
        y,
        zoom,
        pitch,
      },
    },
    pageUrl,
  );
}

// 接口26：图层开关
function doOpenFeatureLayerByName(layerName, layerVisible) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      doOpenFeatureLayerByName: {
        layerName,
        layerVisible,
      },
    },
    pageUrl,
  );
}

// 接口27：二三维切换
function ViewChange() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      ViewChange: {},
    },
    pageUrl,
  );
}

// 接口28：打开建筑物图层
function openBuilding(visible, colorList) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      openBuilding: {
        visible,
        colorList,
      },
    },
    pageUrl,
  );
}

// 接口29：关闭建筑物图层，调用接口28，visible = false

// 接口30：部件范围查询
function queryComponentByExtent(extentType, component) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      queryComponentByExtent: {
        extentType,
        component,
      },
    },
    pageUrl,
  );
}

// 接口31：坐标查询街镇居委信息
function queryStreetByXY(x, y) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      queryStreetByXY: {
        x,
        y,
      },
    },
    pageUrl,
  );
}

// 接口32：打开数据图层
function openLayerByName(visible, name, where, type) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      openLayerByName: {
        visible,
        name,
        where,
        type,
      },
    },
    pageUrl,
  );
}

// 接口33：关闭数据图层，调用接口32，visible = false

// 接口34：聚焦并高亮街镇
function gotoStreet(visible, name) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      gotoStreet: {
        visible,
        name,
      },
    },
    pageUrl,
  );
}

// 接口35：关闭高亮街镇，调用接口34，visible = false

// 接口36：打开航片
function AerialFilm(visible = true) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      AerialFilm: {
        visible,
      },
    },
    pageUrl,
  );
}

// 接口37：关闭航片，调用接口36，visible = false

// 接口38：地址查询
function queryAddress(name) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      queryAddress: {
        name,
      },
    },
    pageUrl,
  );
}

function PudongCommunity(visible, style, filter, isGoto) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      PudongCommunity: {
        visible,
        style,
        filter,
        isGoto,
      },
    },
    pageUrl,
  );
}
function PudongNeighborhood(visible, style, filter, isGoto) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      PudongNeighborhood: {
        visible,
        style,
        filter,
        isGoto,
      },
    },
    pageUrl,
  );
}
function PudongGrid(visible, style, filter, isGoto) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      PudongGrid: {
        visible,
        style,
        filter,
        isGoto,
      },
    },
    pageUrl,
  );
}
function HighlightRoad(visible, roadName, style, isGoto) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      HighlightRoad: {
        visible,
        roadName,
        style,
        isGoto,
      },
    },
    pageUrl,
  );
}
function highlightRoadDongming(visible, roads, style, isGoto) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      highlightRoadDongming: {
        visible,
        roads,
        style,
        isGoto,
      },
    },
    pageUrl,
  );
}
function searchAroundResident(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      searchAroundResident: {
        pointX: opt.pointX,
        pointY: opt.pointY,
        radius: opt.radius,
      },
    },
    pageUrl,
  );

  window.top.addEventListener(
    "message",
    function (e) {
      var data = e.data;
      switch (data.method) {
        case "searchAroundResident":
          if (opt.sendBackFun) {
            opt.sendBackFun(data);
          }
          break;
      }
    },
    {
      once: true,
    },
  );
}

// 接口39：地面道路
function SurfaceRoadCondition(visible) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      SurfaceRoadCondition: {
        visible,
      },
    },
    pageUrl,
  );
}

// 接口40：快速道路
function FastRoadCondition(visible) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      FastRoadCondition: {
        visible,
      },
    },
    pageUrl,
  );
}

// 道路流量
function QQTraffic(visible) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      QQTraffic: {
        visible,
      },
    },
    pageUrl,
  );
}

// 换肤
function changeMapTheme(type) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      changeMapTheme: { type },
    },
    pageUrl,
  );
}

// 显示边界
function showBorder(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showBorder: option,
    },
    pageUrl,
  );
}

// 显示区县以外阴影
function showShadow(option) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showShadow: option,
    },
    pageUrl,
  );
}
// 接口42：打开蓝色地图
function changeBlueMap() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      changeBlueMap: {},
    },
    pageUrl,
  );
}

// 接口43：打开波纹点（2d）
function AddCorrugatedPoint(list) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      AddCorrugatedPoint: {
        list,
      },
    },
    pageUrl,
  );
}

// 接口44：关闭波纹点
function closeCorrugatedPoint() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closeCorrugatedPoint: {},
    },
    pageUrl,
  );
}

// 接口45：打开迁移图
function echartsRoute(testData, color, img, imgSize) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      echartsRoute: {
        testData,
        color,
        img,
        imgSize,
      },
    },
    pageUrl,
  );
}

// 接口46：关闭迁移图
function closeEchartsRoute() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closeEchartsRoute: {},
    },
    pageUrl,
  );
}

// 接口47：打开街镇边界及标注
function showStreetAreaAndName(visible) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showStreetAreaAndName: {
        visible,
      },
    },
    pageUrl,
  );
}
// 街镇色块图展示
function showStreetArea(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showStreetArea: opt,
    },
    pageUrl,
  );
}
// 街镇色块图清除
function closeStreetArea(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closeStreetArea: opt,
    },
    pageUrl,
  );
}
// 天气特效
function openWeatherEffect(type) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      openWeatherEffect: { type },
    },
    pageUrl,
  );
}
// 关闭特效
function closeWeatherEffect() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closeWeatherEffect: {},
    },
    pageUrl,
  );
}

// 热力图开启
function showHeatMap(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showHeatMap: opt,
    },
    pageUrl,
  );
}
// 热力图关闭
function closeHeatMap() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      closeHeatMap: {},
    },
    pageUrl,
  );
}
// 三维热力图
function showHeatMap3D(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showHeatMap3D: opt,
    },
    pageUrl,
  );
}
// 撒线轨迹功能
function addTrackPolylineToMap(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      addTrackPolylineToMap: opt,
    },
    pageUrl,
  );
}
// 轨迹播放功能
function playTrackPoints(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      playTrackPoints: opt,
    },
    pageUrl,
  );
}
// 特效围栏
function showEffectLayer(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showEffectLayer: opt,
    },
    pageUrl,
  );
}

function showEffectIconRevolve(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showEffectIconRevolve: opt,
    },
    pageUrl,
  );
}
// 接口48：关闭街镇边界及标注，调用接口36，visible = false

//缓冲区查询
function 缓冲区查询(getdata) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      缓冲区查询: {},
    },
    pageUrl,
  );
  window.addEventListener(
    "message",
    function (e) {
      var data = e.data;
      switch (data.method) {
        case "bufferData": {
          getdata(data.data);
          break;
        }
      }
    },
    false,
  );
}
function 画面查询(getdata) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      画面查询: {},
    },
    pageUrl,
  );
  window.addEventListener(
    "message",
    function (e) {
      var data = e.data;
      switch (data.method) {
        case "staticData": {
          getdata(data.data);
          break;
        }
      }
    },
    false,
  );
}
function setBufferDis(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      setBufferDis: opt,
    },
    pageUrl,
  );
}
function clearBuffer(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      clearBuffer: opt,
    },
    pageUrl,
  );
}
function queryByBuffer(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      queryByBuffer: opt,
    },
    pageUrl,
  );
}

function pixelToShxy(x, y) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      pixelToShxy: { x, y },
    },
    pageUrl,
  );
}

function shxyToPixel(x, y) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      shxyToPixel: { x, y },
    },
    pageUrl,
  );
}

function addFangxunTrace(id, style) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      addFangxunTrace: { id, style },
    },
    pageUrl,
  );
}

function playFangxunTrace(id, startTime, endTime) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      playFangxunTrace: { id, startTime, endTime },
    },
    pageUrl,
  );
}

function stopFangxunTrace(id) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      stopFangxunTrace: { id },
    },
    pageUrl,
  );
}

function removeFangxunTrace(id) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      removeFangxunTrace: { id },
    },
    pageUrl,
  );
}

function addbubbles(options) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      addbubbles: options,
    },
    pageUrl,
  );
}

function setPadding(options) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      setPadding: options,
    },
    pageUrl,
  );
}

function panByPixel(options) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      panByPixel: options,
    },
    pageUrl,
  );
}

function setLayerStyle(layerId, style) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      setLayerStyle: {
        layerId,
        style,
      },
    },
    pageUrl,
  );
}

function setMapCursor(cursor) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      setMapCursor: {
        cursor,
      },
    },
    pageUrl,
  );
}

// 显示底图标注
function showBasemapPOI() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showBasemapPOI: {},
    },
    pageUrl,
  );
}

// 隐藏底图标注
function hideBasemapPOI() {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      hideBasemapPOI: {},
    },
    pageUrl,
  );
}

// flyTo
function flyTo(options) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      flyTo: options,
    },
    pageUrl,
  );
}
// 坐标转换
function coordinateTransform(opt, callback) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      coordinateTransform: opt,
    },
    pageUrl,
  );
  window.top.addEventListener(
    "message",
    function (e) {
      var data = e.data;
      switch (data.method) {
        case "coordinateTransformRes":
          if (callback) {
            callback(data);
          }
          break;
      }
    },
    {
      once: true,
    },
  );
}
function switchScene(scene) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      switchScene: scene,
    },
    pageUrl,
  );
}
function saveBookmark(bookmarkId) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      saveBookmark: bookmarkId,
    },
    pageUrl,
  );
}
function replayBookmark(bookmarkId) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      replayBookmark: bookmarkId,
    },
    pageUrl,
  );
}
// 演示管理
function presentation(method) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      presentation: method,
    },
    pageUrl,
  );
}
function showCameraLayer(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      showCameraLayer: opt,
    },
    pageUrl,
  );
}
// 播放3D视频
function play3dVideo(opt) {
  document.getElementById(iframeId).contentWindow.postMessage(
    {
      play3dVideo: opt,
    },
    pageUrl,
  );
}
export {
  initMap,
  removeLayerById,
  setLayerVisibleById,
  addPointsToMap,
  addPolylineToMap,
  pointFlicker,
  closePointFlicker,
  pointHighLight,
  closePointHighLight,
  addPointsToMapUnique,
  pointHeatLayer,
  closePointHeatLayer,
  measureLength,
  measureSquare,
  ZoomOut,
  ZoomIn,
  doOnMapCenter,
  doOnMapLevel,
  clearDraw,
  doOndrawPoint,
  doOnUndoLastPoint,
  doOnDrawPolygon,
  doOnDrawPolygonSquare,
  doOnDrawPolygonCircle,
  addPolygonToMap,
  drawCircleByPointAndRadius,
  doOnLightArea,
  showPopup,
  closePopup,
  doOpenHeatLayer,
  doCloseHeatLayer,
  doOnMapSetCenter,
  doOpenFeatureLayerByName,
  ViewChange,
  showEffectIconRevolve,
  showEffectLayer,
  openBuilding,
  queryComponentByExtent,
  queryStreetByXY,
  openLayerByName,
  gotoStreet,
  AerialFilm,
  queryAddress,
  SurfaceRoadCondition,
  PudongCommunity,
  PudongNeighborhood,
  PudongGrid,
  HighlightRoad,
  highlightRoadDongming,
  FastRoadCondition,
  QQTraffic,
  changeBlueMap,
  AddCorrugatedPoint,
  closeCorrugatedPoint,
  echartsRoute,
  closeEchartsRoute,
  showStreetAreaAndName,
  showStreetArea,
  closeStreetArea,
  goToInitialExtent,
  goToStreetByName,
  goToCommitteeByName,
  setLayerFilter,
  clearFilter,
  clearCommitteeLocate,
  clearStreetLocateLayer,
  goToPoint,
  goToBound,
  ResetMap,
  ResetLayer,
  clearLayerById,
  setVisibleLayers,
  changeMapTheme,
  showBorder,
  showShadow,
  openWeatherEffect,
  closeWeatherEffect,
  showHeatMap,
  closeHeatMap,
  showHeatMap3D,
  addTrackPolylineToMap,
  playTrackPoints,
  缓冲区查询,
  画面查询,
  setBufferDis,
  clearBuffer,
  queryByBuffer,
  ClearMap,
  addPointsToCluster,
  closeCluster,
  pixelToShxy,
  shxyToPixel,
  addFangxunTrace,
  playFangxunTrace,
  stopFangxunTrace,
  removeFangxunTrace,
  addbubbles,
  searchAroundResident,
  setPadding,
  panByPixel,
  setLayerStyle,
  setMapCursor,
  showBasemapPOI,
  hideBasemapPOI,
  fitLayers,
  flyTo,
  coordinateTransform,
  switchScene,
  saveBookmark,
  replayBookmark,
  presentation,
  showCameraLayer,
  play3dVideo,
};
