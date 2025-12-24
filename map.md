### 引用方法

```html
<iframe id="myiframe" src="http://10.242.181.248:5236/basemap-dongming/wayzmap.html"></iframe>
```

```js
import * as WAYZMap from './wayzmap.js';
import * as WAYZMap from 'http://10.242.181.248:5236/basemap-dongming/wayzmap.js';
// 添加地图监听
window.addEventListener(
  'message',
  function (e) {
    var data = e.data;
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
      case 'openbufferSet':
        {
          const set = document.getElementById('bufferSet');
          set.style.display = 'block';
        }
        break;
      case 'changeBufferDis': {
        let dis = data.data;
        if (dis >= 1000) {
          changeUnit('KM');
          dis = (dis / 1000).toFixed(1);
        } else {
          changeUnit('M');
          dis = Math.round(dis);
        }
        const slider = document.getElementById('disSlider');
        slider.value = dis;

        let input = document.getElementById('bufferDistance');
        let text = dis;
        input.placeholder = text;
        break;
      }
      case 'closeBufferSet': {
        closeBufferSet();
        break;
      }
      case 'pixelToxyCallback': {
        test = data;
        console.log('屏幕像素转坐标', data);
        break;
      }
      case 'xyToPixelCallback': {
        console.log('坐标转屏幕像素', data);
        break;
      }
      case 'mapZoomCallback': {
        // console.log("地图缩放事件回调", data)
        break;
      }
      case 'mapDrawDoneCallback': {
        console.log('绘制完成', data.data);
        break;
      }
      case 'sceneloadCallback': {
        console.log('场景加载完回调', data);
        break;
      }
    }
  },
  false
);

function loadFunc() {
  // 添加任意初始化方法
}

function clickFunc({ layers, clickData }) {
  console.log(new Date(), '🚀 ~ clickFunc ~ layers, clickData:', layers, clickData);
}
```

### 初始化地图

```js
WAYZMap.initMap('map', loadFunc, clickFunc, {
  pitch: 45,
  center: [121.51139099377383, 31.1490313446652],
  zoom: 12,
});
```

### 行政边界的显示隐藏

**参数：**

- `visible`：boolean
- `style`样式
  -fillColor：填充色
  -fillOpacity：填充色透明度
  -lineColor：边界线颜色
  -lineWidth：边界线宽度
- `filter`：过滤小区，默认为全部显示，可以传入小区名称的字符串数组
- `isGoto`：boolean

```js
case "打开小区图层":
    WAYZMap.PudongCommunity(true, {
        lineColor: 'rgb(100, 30, 245)'
    }, ["金谊河畔","永泰花苑"], true)
    break
case "关闭小区图层":
    WAYZMap.PudongCommunity(false)
    break
case "打开居委图层":
    WAYZMap.PudongNeighborhood(true, {
        lineColor: 'rgb(100, 30, 245)'
    }, [], true)
    break
case "关闭居委图层":
    WAYZMap.PudongNeighborhood(false)
    break
case "打开网格图层":
    WAYZMap.PudongGrid(true, {
        lineColor: 'rgb(100, 30, 245)'
    }, ['永泰综合网格'], true)
    break
case "关闭网格图层":
    WAYZMap.PudongGrid(false)
    break
```

### 撒点

**参数：**

- `layerId`：必须，否则后续不能控制
- `points`：Array<{
  pointId: string, 必须
  pointX: string, 必须
  pointY: string, 必须
  attributes: {
  DATAID: string,
  DATANAME: string,
  CODE: string
  }
  }>

**symbolStyle**：

- `symbolType`：圆点，`simple`，图片`picture`
- `picUrl`：可选，图片路径
- `picSize`：可选，图片比例大小

```js
WAYZMap.addPointsToMap({
  layerId: 'ScatterPoint',
  //spatialReference:"cgcs2000",// 不配置默认高德
  points: [
    {
      pointId: '31011580001181029002',
      pointX: '121.51846111044802',
      pointY: '31.140640944237617',
      attributes: {
        DATAID: '31011580001181029002',
        DATANAME: '新城西门2HG',
        CODE: 'SPL',
      },
    },
    {
      pointId: '31011580001180010002',
      pointX: '121.51846111044802',
      pointY: '31.140640944237617',
      attributes: {
        DATAID: '31011580001180010002',
        DATANAME: '万达停车场HG',
        CODE: 'SPL',
      },
    },
  ],
  symbolStyle: {
    // 选择圆点或图片
    // symbolType: "simple",
    // "color": "rgba(255,255,255,1)",
    // "size": "5",
    symbolType: 'picture',
    picUrl: './icon/blue-point.png',
    picSize: 0.2,
  },
  flickerColor: 'pink',
  flickerRadius: 100,
  allowOverlap: true,
});
```

### 撒线

**参数：**

- `layerId`：必须，否则后续不能控制
- `polylines`：Array<{
  lineId: string, 必须
  name: string, // 任何属性
  paths: Array<[number, number]>, 必须
  symbolStyle: {
  lineColor: string,
  lineWidth: string,
  }
  }>
- `labelName`：可选，默认不显示，设置显示的字段名
- `fontSize`：可选，默认 12，设置字体大小
- `textColor`：可选，默认黑色，设置字体颜色

**示例：**

```js
WAYZMap.addPolylineToMap({
  layerId: 'line2',
  isGoLocate: true,
  //spatialReference:"cgcs2000",// 不配置默认高德
  legendVisible: true,
  popupEnabled: true,
  polylines: [
    {
      lineId: 'L2',
      name: 'test2',
      paths: [
        [121.5236878598198, 31.143721572580404],
        [121.5236878598198, 31.143721572580408],
      ],
      symbolStyle: {
        lineColor: 'green',
        lineWidth: '6',
      },
    },
  ],
  labelName: 'name',
  fontSize: 20,
  textColor: 'yellow',
});
```

### 添加面

```js
WAYZMap.addPolygonToMap({
  layerId: 'layer11', // 必须
  isGoLocate: true,
  isblock: true, // 是否不被建筑图层遮挡
  //spatialReference: "cgcs2000",// 如果数据是cgcs2000坐标系，需要设置
  legendVisible: false,
  popupEnabled: false,
  geometrys: [
    {
      lineId: 'L1',
      rings: [
        [
          [121.51834619293868, 31.14627874900542],
          [121.51834619293868, 31.14627874900542],
          [121.51834619293868, 31.14627874900542],
          [121.51834619293868, 31.14627874900542],
          [121.51834619293868, 31.14627874900542], // 必须头尾一样
        ],
      ],
    },
  ],
  isGoLocate: true,
  labelName: 'qwer',
  textColor: '#ffffff',
  textSize: 22,
  symbolStyle: {
    'line-color': '#FF0000',
    'fill-color': '#FF0000',
    'fill-opacity': 0.5,
    'line-width': '1px',
    'text-size': 12,
    textColor: '#ffffff',
  },
});
```

### 删除面

```js
WAYZMap.removeLayerById('layer11');
```

### 闪烁已撒的点

```js
WAYZMap.pointFlicker(['31011580001181028011'], true);
```

### 关闭闪烁已撒的点

```js
WAYZMap.closePointFlicker();
```

### 高亮已撒的点

```js
WAYZMap.pointHighLight('31011580001181029002', true, 1.5);
```

### 关闭高亮已撒的点

```js
WAYZMap.closePointHighLight();
```

### 测距

```js
WAYZMap.measureLength();
```

### 测面积

```js
WAYZMap.measureSquare();
```

### 地图缩小

```js
WAYZMap.ZoomOut();
```

### 地图放大

```js
WAYZMap.ZoomIn();
```

### 定位到点

```js
WAYZMap.goToPoint({
  x:"121.51834619293868",  y:"31.14627874900542"
  // x: "16824783.43331255",
  // y: "-10458.38120763788",
  // spatialReference: "cgcs2000",
  zoom: 16,
  hasimg: true, // 需要显示点的时候配置，否则只会定位
  symbolStyle: {
    symbolType: "simple",
    // "picUrl": "./icon/beiqin_liliang.png",
    // "picSize": 1,
    color: "rgba(255,255,0,1)",
    size: 5,
  },
});
```

### 获取地图当前缩放级数

```js
WAYZMap.doOnMapLevel();
```

### 清除画图

```js
WAYZMap.clearDraw();
```

### 点击绘制点

```js
WAYZMap.doOndrawPoint();
```

### 取消上一个绘制点

```js
WAYZMap.doOnUndoLastPoint();
```

### 绘制矩形

```js
WAYZMap.doOnDrawPolygonSquare();
```

### 绘制多边形

```js
WAYZMap.doOnDrawPolygon();
```

### 绘制圆形

```js
WAYZMap.doOnDrawPolygonCircle();
```

### 自定义弹窗

```js
WAYZMap.showPopup([
  {
    //地图坐标
    x: 121.511590993,
    y: 31.14903134,
    //popup内容的文字，只是个示范，当然格式不限
    content:
      "<div style='width:100px;height:50px;background: yellow'><button onclick='popupClick({id:1})'>ss</button></div>",
    //气泡窗口div的id唯一标识
    id: 'info1',
  },
  {
    x: 121.511390993,
    y: 31.14903134,
    content:
      "<div style='width:100px;height:50px;background: red'><button onclick='popupClick({id:0})'>ss</button></div>",
    id: 'info2',
  },
]);
```

### 关闭自定义弹窗

```js
WAYZMap.closePopup();
WAYZMap.closePopup('info1');
```

### 转坐标

```js
WAYZMap.coordinateTransform(
  {
    type: 'Sh2000ToGcj02', // gcj02ToSh2000
    coordinate: [5952.657229989131, -9335.1435628727],
  },
  function (data) {
    console.log('gcj02ToSh2000', data);
  }
);
```

### 高亮道路

```js
WAYZMap.HighlightRoad(
  true,
  ['西泰林路'],
  {
    lineColor: 'red',
  },
  true
);
WAYZMap.HighlightRoad(false);
```

### 切换场景

```js
WAYZMap.switchScene('3d');
WAYZMap.switchScene('2d');
```

### 高亮东明路道路（沿街商户数据）

```js
WAYZMap.highlightRoadDongming(
  true, // 是否显示
  [
    {
      路段名: '东明路',
      起点: '华夏西路',
      终点: '外环线',
      color: 'red',
    },
    {
      路段名: '环林西路',
      起点: '三林路',
      终点: '东明路',
    },
  ],
  {
    lineColor: 'green', //默认样式
    lineWidth: 2,
  },
  true // 是否自动定位到高亮区域
);
WAYZMap.highlightRoadDongming(false); // 关闭高亮
```
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>东明路地图控件</title>
    <link
      rel="icon"
      href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🗺️</text></svg>"
    />
    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
          sans-serif;
        background: #f5f5f5;
      }

      .container {
        display: flex;
        flex-direction: column;
        height: 100vh;
      }

      .header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      }

      .header h1 {
        font-size: 24px;
        font-weight: 600;
      }

      .main-content {
        display: flex;
        flex: 1;
        overflow: hidden;
      }

      .sidebar {
        width: 280px;
        background: white;
        padding: 20px;
        overflow-y: auto;
        box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
      }

      .sidebar h2 {
        font-size: 18px;
        margin-bottom: 15px;
        color: #333;
        border-bottom: 2px solid #667eea;
        padding-bottom: 8px;
      }

      .control-group {
        margin-bottom: 20px;
      }

      .control-group h3 {
        font-size: 14px;
        color: #666;
        margin-bottom: 10px;
        font-weight: 600;
      }

      .btn {
        width: 100%;
        padding: 10px 15px;
        margin-bottom: 8px;
        border: none;
        border-radius: 6px;
        background: #667eea;
        color: white;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.3s ease;
      }

      .btn:hover {
        background: #5568d3;
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
      }

      .btn:active {
        transform: translateY(0);
      }

      .btn-danger {
        background: #e74c3c;
      }

      .btn-danger:hover {
        background: #c0392b;
      }

      .btn-success {
        background: #27ae60;
      }

      .btn-success:hover {
        background: #229954;
      }

      .btn-warning {
        background: #f39c12;
      }

      .btn-warning:hover {
        background: #e67e22;
      }

      .btn-info {
        background: #3498db;
      }

      .btn-info:hover {
        background: #2c81ba;
      }

      .btn-secondary {
        background: #95a5a6;
      }

      .btn-secondary:hover {
        background: #7f8c8d;
      }

      .btn-secondary.active {
        background: #2c3e50;
        color: #fff;
      }

      .map-container {
        flex: 1;
        position: relative;
        background: #f0f0f0;
      }

      #mapLoading {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: #666;
        font-size: 14px;
        z-index: 1;
        pointer-events: none;
      }

      #mapLoading.hidden {
        display: none;
      }

      #map {
        width: 100%;
        height: 100%;
        border: none;
        display: block;
        background: #f0f0f0;
      }

      .info-panel {
        background: white;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 15px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }

      .info-panel p {
        font-size: 12px;
        color: #666;
        line-height: 1.6;
        word-break: break-all;
      }

      .input-group {
        margin-bottom: 10px;
      }

      .input-group label {
        display: block;
        font-size: 12px;
        color: #666;
        margin-bottom: 5px;
      }

      .input-group input {
        width: 100%;
        padding: 8px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 13px;
      }

      .status {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 10px 15px;
        border-radius: 6px;
        font-size: 12px;
        z-index: 1000;
        display: none;
      }

      .status.show {
        display: block;
        animation: fadeIn 0.3s;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>🗺️ 东明路地图控件</h1>
      </div>
      <div class="main-content">
        <div class="sidebar">
          <h2>地图控制</h2>

          <div class="control-group">
            <button class="btn" onclick="viewChange()">🌀 二维/三维切换</button>

            <!-- <button class="btn" onclick="getMapLevel()">🔍 获取缩放级数</button>

            <button class="btn" onclick="performStaticQuery()">📊 画面查询</button> -->

            <button class="btn" onclick="startMeasureDistance()">📏 测距</button>
            <button class="btn btn-warning" onclick="drawPolygon()">🔷 绘制多边形</button>

            <!-- <button class="btn btn-danger" onclick="clearDraw()">🗑️ 清除绘制</button>

            <button class="btn btn-warning" onclick="drawPolygon()">🔷 绘制多边形</button> -->

            <!-- <div class="control-group" style="margin-top: 10px">
              <h3>图层删除</h3>
              <div class="input-group">
                <label>图层ID（layerId）</label>
                <input
                  type="text"
                  id="removeLayerId"
                  placeholder="例如: InputPolygon_xxx 或 layer11"
                />
              </div>
              <button class="btn btn-danger" onclick="removeLayerByIdHandler()">
                🗑 删除指定图层
              </button>
              <button class="btn btn-warning" onclick="removeLastInputPolygonLayer()">
                ↩️ 删除最近一次“输入坐标”图层
              </button>
            </div> -->
            <div class="input-group" style="margin-top: 10px">
              <label>车位边框颜色</label>
              <input
                type="color"
                id="polygonBorderColor"
                value="#FFFFFF"
                style="width: 100%; height: 30px"
              />
            </div>
            <div class="input-group">
              <label>车位填充颜色（可调透明度）</label>
              <input
                type="text"
                id="polygonFillColor"
                placeholder="例如: rgba(255,0,0,0.5) 或 #FF000080"
                style="width: 100%; height: 30px"
              />
            </div>
            <!-- <div class="input-group">
              <label>距离除数（用于首段按比例取点，默认 2 取中点）</label>
              <input
                type="number"
                id="distanceDivider"
                min="1"
                step="1"
                placeholder="默认 2"
                style="width: 100%; height: 30px"
              />
            </div> -->
            <div class="input-group">
              <label>图层ID（用于修改样式或删除）</label>
              <input
                type="text"
                id="layerIdInput"
                placeholder="例如: InputPolygon_input_polygon_1730000000000"
                style="width: 100%; height: 30px"
              />
            </div>
            <button class="btn" onclick="updateLayerBorderColor()">🎨 修改车位边框颜色</button>
            <button class="btn" onclick="updateLayerFillColor()">🎨 修改车位覆盖颜色</button>
            <button class="btn btn-danger" onclick="removeLayerByInput()">🗑 删除图层</button>
          </div>

          <div class="control-group">
            <h3>⬣ 输入坐标绘制多边形</h3>
            <div class="input-group">
              <label>坐标列表（经度,纬度 每行一对；最后一行需与第一行相同）</label>
              <textarea
                id="polygonCoordinatesInput"
                rows="6"
                style="
                  width: 100%;
                  padding: 8px;
                  border: 1px solid #ddd;
                  border-radius: 4px;
                  font-size: 13px;
                "
                placeholder="121.51834619293868,31.14627874900542\n121.52000000000000,31.14627874900542\n121.52000000000000,31.14800000000000\n121.51834619293868,31.14800000000000\n121.51834619293868,31.14627874900542"
              ></textarea>
            </div>
            <button class="btn btn-success" onclick="drawPolygonByCoordinates()">
              ⬣ 通过坐标绘制多边形
            </button>
            <button class="btn btn-warning" onclick="autoDrawAllSegmentPolygons()">
              ⬣ 批量按断点绘制所有车位
            </button>
            <button class="btn btn-danger" onclick="removeLastBatchPolygons()">
              🗑 删除上一次批量绘制的车位
            </button>
            <!-- 
            <button class="btn btn-warning" onclick="clearLastInputPolygon()">
              ↩️ 恢复所有多边形
            </button> -->
          </div>
          <!-- 
          <div class="control-group">
            <h3>— 输入两个坐标连线</h3>
            <div class="input-group">
              <label>起点 经度(X1)</label>
              <input type="text" id="lineX1" placeholder="例如: 121.52 或 3500" />
            </div>
            <div class="input-group">
              <label>起点 纬度(Y1)</label>
              <input type="text" id="lineY1" placeholder="例如: 31.14 或 -12000" />
            </div>
            <div class="input-group">
              <label>终点 经度(X2)</label>
              <input type="text" id="lineX2" placeholder="例如: 121.53 或 3600" />
            </div>
            <div class="input-group">
              <label>终点 纬度(Y2)</label>
              <input type="text" id="lineY2" placeholder="例如: 31.15 或 -12100" />
            </div>
            <div class="input-group">
              <label>线段颜色</label>
              <input
                type="color"
                id="lineColor"
                value="#FF0000"
                style="width: 100%; height: 30px"
              />
            </div>
            <button class="btn btn-success" onclick="drawLineByTwoCoordinates()">
              — 通过两点坐标连线
            </button>
            <button class="btn btn-warning" onclick="clearLastUserPolyline()">
              ↩️ 清除上一条线段
            </button>
          </div> -->

          <div class="control-group">
            <h3>➡️ 起点沿方向偏移</h3>
            <div class="input-group" style="display: flex; gap: 10px">
              <button
                class="btn btn-secondary active"
                id="modeReverseBtn"
                onclick="setMode('reverseParking')"
              >
                侧方位
              </button>
              <button class="btn btn-secondary" id="modeSideBtn" onclick="setMode('sideParking')">
                倒库
              </button>
            </div>
            <div class="input-group">
              <label>起点坐标（经度,纬度）</label>
              <input
                type="text"
                id="directionStart"
                placeholder="例如: 121.5183461929,31.1462787490"
              />
            </div>
            <div class="input-group">
              <label>方向坐标（经度,纬度，用于宽方向）</label>
              <input
                type="text"
                id="directionDirection"
                placeholder="例如: 121.5200000000,31.1480000000"
              />
            </div>
            <div class="input-group">
              <label>车位数量</label>
              <input type="number" id="directionMultiplier" min="1" step="1" placeholder="默认 1" />
            </div>
            <div class="input-group" style="display: flex; gap: 10px">
              <div style="flex: 1">
                <label>宽方向基准步长</label>
                <input
                  type="number"
                  id="baseWidthStep"
                  step="0.000000000000001"
                  placeholder="默认 0.000049284434196296"
                />
              </div>
              <div style="flex: 1">
                <label>高方向基准步长</label>
                <input
                  type="number"
                  id="baseHeightStep"
                  step="0.000000000000001"
                  placeholder="默认 0.000025188647288"
                />
              </div>
            </div>
            <div class="input-group" style="display: flex; gap: 10px">
              <button class="btn btn-secondary" onclick="computeDirectionalBaseByRatio()">
                按 5.3:2.5 比例计算另一个
              </button>
            </div>
            <div class="input-group">
              <label>结果坐标</label>
              <input
                type="text"
                id="directionResult"
                placeholder="点击下方按钮计算后显示"
                readonly
              />
            </div>
            <div class="input-group" style="display: flex; gap: 10px">
              <button
                class="btn btn-secondary active"
                id="shapeRectangleBtn"
                onclick="setShapeMode('rectangle')"
              >
                矩形
              </button>
              <button
                class="btn btn-secondary"
                id="shapeParallelogramBtn"
                onclick="setShapeMode('parallelogram')"
              >
                平行四边形
              </button>
            </div>
            <div class="input-group">
              <label>平行四边形夹角（度，矩形默认 90°）</label>
              <input
                type="number"
                id="parallelogramAngle"
                step="0.1"
                placeholder="默认 60°，为高与宽的夹角"
              />
            </div>
            <div class="input-group" style="display: flex; gap: 10px">
              <button class="btn btn-success" onclick="calculateDirectionalOffsetPoint('width')">
                宽
              </button>
              <button class="btn btn-warning" onclick="calculateDirectionalOffsetPoint('height')">
                高
              </button>
              <button class="btn btn-info" onclick="calculateRectangleFourthPoint()">斜点</button>
            </div>
          </div>

          <div class="control-group">
            <h3>⭘ 绘制圆环</h3>
            <div class="input-group">
              <label>圆心坐标（经度,纬度）</label>
              <input type="text" id="annulusCenter" placeholder="例如: 121.5183,31.1462" />
            </div>
            <div class="input-group">
              <label>外半径（米）</label>
              <input
                type="number"
                id="annulusOuterRadius"
                min="0"
                step="0.1"
                placeholder="例如: 20"
              />
            </div>
            <div class="input-group">
              <label>圆环宽度（米，可选）</label>
              <input type="number" id="annulusWidth" min="0" step="0.1" placeholder="例如: 5" />
            </div>
            <div class="input-group">
              <label>空心半径（米，可选）</label>
              <input
                type="number"
                id="annulusInnerRadius"
                min="0"
                step="0.1"
                placeholder="例如: 10"
              />
            </div>
            <div class="input-group">
              <label>车位数量</label>
              <input
                type="number"
                id="annulusRadialCount"
                min="1"
                step="1"
                placeholder="例如: 27"
              />
            </div>
            <div class="input-group" style="display: flex; gap: 10px">
              <div style="flex: 1">
                <label>圆环边框线颜色</label>
                <input
                  type="text"
                  id="annulusBorderColor"
                  placeholder="#FF0000 或 rgba(255,0,0,0.5)"
                />
              </div>
              <div style="flex: 1">
                <label>圆环覆盖填充颜色</label>
                <input
                  type="text"
                  id="annulusFillColor"
                  placeholder="#FF0000 或 rgba(255,0,0,0.5)"
                />
              </div>
            </div>
            <div class="input-group">
              <label>分割面覆盖颜色（仅作用于内部分割的多边形）</label>
              <input
                type="text"
                id="annulusSegmentFillColor"
                placeholder="#FFFFFF 或 rgba(255,255,255,0.9)"
              />
            </div>
            <div class="input-group" style="display: flex; gap: 10px; flex-direction: column">
              <button class="btn btn-success" onclick="drawAnnulus()">⭘ 绘制圆环</button>
              <button class="btn btn-warning" onclick="drawAnnulusRadials()">
                ⟂ 绘制圆环分割车位线
              </button>
              <button class="btn btn-info" onclick="drawAnnulusSegments()">⬣ 绘制圆环分割面</button>
              <button class="btn btn-danger" onclick="removeLastAnnulus()">🗑 删除上一个圆环</button>
            </div>
            <div class="input-group" style="display: flex; gap: 10px">
              <div style="flex: 1">
                <label>车位ID</label>
                <input
                  type="text"
                  id="annulusSegmentIdToUpdate"
                  placeholder="annulus_segment_..."
                />
              </div>
              <!-- <div style="flex: 1">
                <label>新覆盖色</label>
                <input
                  type="text"
                  id="annulusSegmentFillColor"
                  placeholder="#00FF00 或 rgba(0,255,0,0.9)"
                />
              </div> -->
            </div>
            <button class="btn btn-secondary" onclick="updateAnnulusSegmentFill()">
              更新车位颜色
            </button>
          </div>

          <div class="control-group">
            <h3>弹窗</h3>
            <button class="btn" onclick="showPopup()">💬 显示弹窗</button>
            <button class="btn" onclick="closePopup()">❌ 关闭弹窗</button>
          </div>

          <div class="control-group">
            <h3>车位热力图</h3>
            <button class="btn btn-success" onclick="openParkingHeat()">🔥 显示车位热力图</button>
            <button class="btn btn-danger" onclick="closeParkingHeat()">🧊 关闭车位热力图</button>
          </div>

          <div class="info-panel">
            <h3>地图信息</h3>
            <p id="mapInfo">等待地图加载...</p>
          </div>
        </div>

        <div class="map-container">
          <iframe
            id="myiframe"
            src="http://10.242.181.248:5236/basemap-dongming/wayzmap.html"
            style="width: 100%; height: 100%; border: none; display: block"
            frameborder="0"
          ></iframe>
          <div
            id="mapLoading"
            style="
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              color: #666;
              font-size: 14px;
            "
          >
            正在加载地图...
          </div>
        </div>
      </div>
    </div>

    <div class="status" id="status"></div>

    <script type="module">
      // 导入地图库模块
      // 注意：必须通过 HTTP 服务器运行，不能直接通过 file:// 打开

      // 智能检测：如果是同源部署，使用相对路径；否则使用代理或直接访问
      const currentOrigin = window.location.origin;
      const mapServerOrigin = 'http://10.242.181.248:5236';
      const isSameOrigin = currentOrigin === mapServerOrigin;

      let WAYZMap;

      try {
        if (isSameOrigin) {
          // 同源部署：使用相对路径（推荐方案）
          console.log('✅ 检测到同源部署，使用相对路径');
          // 如果 map.html 在 basemap-dongming 目录下，使用：
          WAYZMap = await import('./wayzmap.js');
          // 如果 map.html 在根目录，使用：
          // WAYZMap = await import('./basemap-dongming/wayzmap.js');
        } else {
          // 跨域：先尝试直接访问，如果失败可以使用代理
          console.log('⚠️ 检测到跨域访问，尝试直接访问');
          console.log('当前源:', currentOrigin, '目标源:', mapServerOrigin);
          // 优先使用本地代理，避免 CORS
          WAYZMap = await import('http://localhost:8080/basemap-dongming/wayzmap.js');
          // 如需直连（服务器已设置 CORS）可改为：
          // WAYZMap = await import('http://aimap.pudong.sh:5236/basemap-dongming/wayzmap.js');
        }
      } catch (e) {
        console.error('地图库直接加载失败:', e);

        // 检查是否是 CORS 错误
        const isCorsError =
          e.message &&
          (e.message.includes('CORS') ||
            e.message.includes('Access-Control-Allow-Origin') ||
            e.message.includes('Failed to fetch dynamically imported module'));

        if (isCorsError) {
          console.log('🔍 检测到 CORS 错误，尝试使用代理服务器...');
          console.log('💡 提示：如果代理也失败，请先运行 start-proxy-py.bat 或 start-proxy.bat');

          // 尝试使用代理作为备用方案
          try {
            WAYZMap = await import('http://localhost:8080/basemap-dongming/wayzmap.js');
            console.log('✅ 代理服务器连接成功！');
          } catch (proxyError) {
            console.error('❌ 代理服务器也失败:', proxyError);
            console.error('');
            console.error('🔧 解决方案：');
            console.error('1. 运行代理服务器：双击 start-proxy-py.bat（需要 Python）');
            console.error('   或双击 start-proxy.bat（需要 Node.js）');
            console.error('2. 或者将页面部署到地图服务器（同源访问）');
            console.error('');

            // 显示用户友好的错误提示
            const loadingEl = document.getElementById('mapLoading');
            if (loadingEl) {
              loadingEl.innerHTML = `
                            <div style="text-align: center; line-height: 1.6;">
                                <strong style="color: #e74c3c;">CORS 错误</strong><br>
                                <small style="font-size: 12px;">
                                    解决方案：<br>
                                    1. 运行代理服务器（start-proxy-py.bat）<br>
                                    2. 或部署到同源地址
                                </small>
                            </div>
                        `;
              loadingEl.style.color = '#e74c3c';
            }

            throw new Error('地图库加载失败：CORS 错误。请使用代理服务器或部署到同源地址。');
          }
        } else {
          // 其他类型的错误
          throw e;
        }
      }

      // 暴露到全局（保持向后兼容）
      window.WAYZMap = WAYZMap;

      let communityVisible = false;
      let neighborhoodVisible = false;
      let gridVisible = false;
      let flickerEnabled = false;
      let highlightEnabled = false;
      let mapInitialized = false;
      let firstClickPosition = null; // 记录第一次点击的位置
      let isAutoDrawing = false; // 是否正在自动绘制中
      let currentClickPosition = null; // 当前点击位置（会逐渐移动）
      let lastMapState = null; // 记录最后的地图状态（包含zoom、pitch、screenX、screenY等）
      let lastManualPolygonCoordinates = null; // 最近一次手绘多边形坐标（geometry.coordinates[0]）
      let polygonsCoordinatesLog = []; // 所有绘制的多边形坐标日志（每项为坐标数组）
      let suppressPolygonLog = false; // 抑制一次性坐标入库（用于“使用上次手绘坐标自动绘制”）
      let skipNextPolygonLog = false; // 跳过下一次绘制的坐标入库（用于“使用上次手绘坐标自动绘制”）
      // 手动绘制与坐标绘制的多边形缓存（用于清除上一条）
      let manualPolygons = []; // 由手动绘制完成回调产生
      let inputPolygons = []; // 由“通过坐标绘制多边形”产生
      // 多边形绘制期间点击坐标记录
      let isDrawingPolygon = false;
      let polygonClickCoords = [];
      let __lastPolygonClickSig = null;
      let __lastPolygonClickAt = 0;
      // 最近一次手绘点击坐标（在绘制完成时保存，用于自动绘制）
      let lastPolygonClickCoords = [];
      // 最近一次“通过坐标绘制多边形”的唯一图层ID（便捷删除）
      let lastInputPolygonLayerId = null;
      // 输入坐标绘制的唯一ID序列，避免 Date.now() 在同一毫秒内重复
      let __inputPolygonSeq = 0;
      // 日志序号（输入坐标绘制多边形）
      let __polygonLogSeq = 0;
      // 多边形显示标签序号（001 起，每次 +1，用于 labelName 显示）
      let __polygonLabelSeq = 1;
      // 覆盖下一次绘制使用的 layerId（用于"批量按断点绘制所有车位"）
      let nextPolygonLayerIdOverride = null;
      // 批量绘制批次序号（每次批量绘制 +1，确保不同批次的 layerId 不重复）
      let __batchSeq = 0;
      // 最近一次悬浮的图层ID（用于悬浮弹窗去抖）
      let __lastHoverLayerId = null;
      let DIRECTION_OFFSET_DISTANCE = 0.000049284434196296116;
      let DIRECTION_OFFSET_DISTANCE2 = 0.000025188647288614076;
      const EARTH_RADIUS_METERS = 6378137;
      const ANNULUS_SEGMENTS = 180;
      let lastWidthUnitVector = null;
      let lastWidthStart = null;
      let lastWidthDirectionPoint = null;
      let lastWidthMultiplier = 1;
      let lastWidthEndPoint = null;
      let lastWidthDownUnitVector = null;
      let lastHeightResultPoint = null;
      // 等距分割绘制相关的最近一次数据缓存
      let lastWidthSegmentPointsList = null; // 宽方向等距断点：[ [lng,lat], ... ]
      let lastHeightToFourthSegmentPointsList = null; // 高至第四点等距断点：[ [lng,lat], ... ]
      let lastFourthPointForSegments = null; // 计算出的第四点 [lng,lat]
      let autoPolygonCurrentIndex = 0; // 批量或逐段绘制定序索引
      // 批量绘制计划数量（用于判断“最后一个图形”）
      let autoPolygonPlannedCount = null;
      // 圆环分割面注册表（单独控制颜色）
      let annulusSegmentsRegistry = []; // { segmentId, layerId, ring }
      let __annulusSegSeq = 0;
      // 最近一次批量绘制出的分割面坐标集合（用于导出/调试）
      let lastBatchSegmentPolygons = []; // [{ id, rings }]
      // 最近一次批量绘制的车位图层ID栈（每次批量是一个数组）
      let lastBatchLayerIdStack = [];
      // 已绘制圆环图层栈（用于删除上一个圆环）
      let annulusLayerStack = [];
      let parkingMode = 'reverseParking';
      let shapeMode = 'rectangle';

      // 计算1cm对应的经纬度偏移量（近似值）
      // 在上海（纬度约31度）附近：
      // 1度纬度 ≈ 111km
      // 1度经度 ≈ 111km * cos(31°) ≈ 95.1km
      // 1cm = 0.00001km
      function calculateOneCmOffset(lat) {
        // 1cm = 0.01m = 0.00001km
        const oneCmInKm = 0.00001;

        // 纬度偏移（南北方向，1度纬度 ≈ 111km，与纬度无关）
        const latOffset = oneCmInKm / 111; // 约 0.00000009度

        // 经度偏移（东西方向，1度经度的长度 = 111km * cos(纬度)）
        const lngOffset = oneCmInKm / (111 * Math.cos((lat * Math.PI) / 180)); // 约 0.000000105度（在31度纬度）

        return {
          lat: latOffset,
          lng: lngOffset,
        };
      }

      function destinationPoint(lng, lat, distanceMeters, bearingRad) {
        const δ = distanceMeters / EARTH_RADIUS_METERS;
        const θ = bearingRad;
        const φ1 = (lat * Math.PI) / 180;
        const λ1 = (lng * Math.PI) / 180;

        const sinφ1 = Math.sin(φ1);
        const cosφ1 = Math.cos(φ1);
        const sinδ = Math.sin(δ);
        const cosδ = Math.cos(δ);
        const sinθ = Math.sin(θ);
        const cosθ = Math.cos(θ);

        const sinφ2 = sinφ1 * cosδ + cosφ1 * sinδ * cosθ;
        const φ2 = Math.asin(Math.min(Math.max(sinφ2, -1), 1));

        const y = sinθ * sinδ * cosφ1;
        const x = cosδ - sinφ1 * sinφ2;
        let λ2 = λ1 + Math.atan2(y, x);
        λ2 = ((λ2 + Math.PI * 3) % (Math.PI * 2)) - Math.PI; // 归一化到 [-π, π]

        return {
          lng: (λ2 * 180) / Math.PI,
          lat: (φ2 * 180) / Math.PI,
        };
      }

      function createCircleRing(lng, lat, radiusMeters, segments = ANNULUS_SEGMENTS) {
        const points = [];
        const segCount = Math.max(16, segments);
        for (let i = 0; i <= segCount; i++) {
          const angle = (i / segCount) * Math.PI * 2;
          const { lng: pLng, lat: pLat } = destinationPoint(lng, lat, radiusMeters, angle);
          points.push([pLng, pLat]);
        }
        if (
          points.length &&
          (points[0][0] !== points[points.length - 1][0] ||
            points[0][1] !== points[points.length - 1][1])
        ) {
          points.push([points[0][0], points[0][1]]);
        }
        return points;
      }

      function rotateVector(vecX, vecY, angleRad) {
        const cos = Math.cos(angleRad);
        const sin = Math.sin(angleRad);
        return [vecX * cos - vecY * sin, vecX * sin + vecY * cos];
      }

      function getAngleDegrees() {
        const angleInput = document.getElementById('parallelogramAngle');
        const raw = angleInput ? parseFloat(angleInput.value) : NaN;
        if (!Number.isFinite(raw)) return 90;
        return raw === 0 ? 0.0001 : raw;
      }

      function performStaticQuery() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }

        showStatus('正在执行画面查询...', 'info');
        const handleStaticData = data => {
          console.log('📊 画面查询结果:', data);
          const result =
            data && typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data || '');
          showStatus('画面查询完成', 'success');
          const output = document.getElementById('queryStreetResult');
          if (output) {
            output.value = result;
          }
        };
        const ok = callMapMethod('画面查询', handleStaticData);
        if (ok === false) {
          showStatus('画面查询触发失败，请查看控制台', 'error');
        }
      }

      // 调用地图方法的辅助函数
      function callMapMethod(methodName, ...args) {
        //      console.log(`📞 调用地图方法: ${methodName}`, args);

        // 检查地图是否已初始化
        if (!mapInitialized && methodName !== 'initMap') {
          console.warn(`⚠️ 地图未初始化，无法调用方法: ${methodName}`);
          showStatus('地图未就绪，请等待加载完成', 'error');
          return false;
        }

        // 检查WAYZMap对象
        if (!WAYZMap) {
          console.error('❌ WAYZMap对象不存在');
          showStatus('地图库未加载，请等待加载完成', 'error');
          return false;
        }

        // 尝试多种方式获取方法
        let method = null;

        // 方式1: 直接访问
        if (WAYZMap[methodName] && typeof WAYZMap[methodName] === 'function') {
          method = WAYZMap[methodName];
        }
        // 方式2: 通过getter（模块可能使用getter）
        else if (
          WAYZMap[methodName] &&
          typeof WAYZMap[methodName] === 'object' &&
          WAYZMap[methodName].get
        ) {
          method = WAYZMap[methodName].get();
        }
        // 方式3: 检查default导出
        else if (
          WAYZMap.default &&
          WAYZMap.default[methodName] &&
          typeof WAYZMap.default[methodName] === 'function'
        ) {
          method = WAYZMap.default[methodName];
        }

        if (method && typeof method === 'function') {
          try {
            //    console.log(`✅ 找到方法 ${methodName}，开始调用...`);
            const result = method.apply(WAYZMap, args);
            //       console.log(`✅ 方法 ${methodName} 调用完成，返回值:`, result);
            return result !== undefined ? result : true;
          } catch (e) {
            console.error(`❌ 调用地图方法失败: ${methodName}`, e);
            console.error('错误堆栈:', e.stack);
            showStatus('操作失败: ' + (e.message || e), 'error');
            return false;
          }
        } else {
          console.warn(`⚠️ WAYZMap.${methodName} 方法不存在或不可调用`);
          console.log('WAYZMap对象:', WAYZMap);
          console.log('WAYZMap类型:', typeof WAYZMap);
          console.log('可用方法列表:', Object.keys(WAYZMap || {}).slice(0, 20));
          showStatus(`地图方法 ${methodName} 不可用，请查看控制台`, 'error');
          return false;
        }
      }

      // iframe 加载完成后的处理
      window.addEventListener('load', function () {
        const iframe = document.getElementById('myiframe');
        if (!iframe) {
          showStatus('未找到地图容器', 'error');
          return;
        }

        // 检查 WAYZMap 是否加载成功
        if (!WAYZMap || !WAYZMap.initMap) {
          console.error('WAYZMap 模块加载失败！');
          console.log('WAYZMap 对象:', WAYZMap);
          const loadingEl = document.getElementById('mapLoading');
          if (loadingEl) {
            loadingEl.innerHTML = `
                        <div style="text-align: center; line-height: 1.6;">
                            <strong style="color: #e74c3c;">地图库加载失败</strong><br>
                            <small style="font-size: 12px;">
                                如果看到 CORS 错误：<br>
                                1. 运行代理服务器（start-proxy-py.bat）<br>
                                2. 或部署到同源地址<br>
                                3. 查看控制台获取详细信息
                            </small>
                        </div>
                    `;
            loadingEl.style.color = '#e74c3c';
          }
          showStatus('地图库加载失败：请检查控制台错误信息', 'error');
          updateMapInfo('加载失败');
          return;
        }

        console.log('WAYZMap 模块已加载成功！', WAYZMap);

        // 尝试立即初始化（如果 iframe 已经加载）
        console.log('检查 iframe 状态...');

        // 监听 iframe 加载完成
        let initAttempted = false;
        let initTimeout = null;

        function tryInitMap() {
          if (initAttempted && mapInitialized) {
            return;
          }

          // 清除之前的超时
          if (initTimeout) {
            clearTimeout(initTimeout);
          }

          initAttempted = true;
          console.log('尝试初始化地图...');

          // 等待更长时间，确保 iframe 内部完全加载
          initTimeout = setTimeout(function () {
            console.log('执行 initMap 调用...');
            initMap();
          }, 2000); // 给 iframe 内部 2 秒时间完全加载
        }

        // 检查 iframe 是否已经加载
        function checkIframeReady() {
          try {
            if (iframe.contentDocument && iframe.contentDocument.readyState === 'complete') {
              console.log('iframe 已经加载完成（同步检查）');
              tryInitMap();
              return true;
            }
          } catch (e) {
            // 跨域访问会失败，这是正常的
            console.log('无法直接访问 iframe 内容（可能跨域），等待 load 事件');
          }
          return false;
        }

        // 立即检查一次
        if (!checkIframeReady()) {
          console.log('等待 iframe 加载...');
        }

        // 监听 iframe 加载事件
        iframe.addEventListener('load', function () {
          console.log('iframe load 事件触发');

          // 再次检查，并等待一段时间确保 iframe 内部完全就绪
          setTimeout(function () {
            checkIframeReady();
            if (!initAttempted) {
              console.log('load 事件后尝试初始化...');
              tryInitMap();
            }
          }, 500);
        });

        // 监听 iframe 的错误事件
        iframe.addEventListener('error', function (e) {
          console.error('iframe 加载错误:', e);
          showStatus('地图 iframe 加载失败，请检查网络连接', 'error');
          updateMapInfo('iframe 加载失败');
        });

        // 超时检测
        setTimeout(function () {
          const loadingEl = document.getElementById('mapLoading');
          if (loadingEl && !loadingEl.classList.contains('hidden') && !mapInitialized) {
            console.warn('地图加载超时');
            console.log(
              '当前状态 - initAttempted:',
              initAttempted,
              'mapInitialized:',
              mapInitialized
            );
            loadingEl.innerHTML =
              '地图加载超时<br><small style="font-size: 12px;">请检查网络连接或 iframe 是否正常加载</small>';
            loadingEl.style.color = '#e74c3c';
            showStatus('地图加载超时', 'error');
            updateMapInfo('加载超时');

            // 最后一次尝试初始化
            if (!initAttempted) {
              console.log('超时前最后一次尝试初始化...');
              tryInitMap();
            }
          }
        }, 20000); // 延长到 20秒超时
      });

      // 地图加载完成后的回调
      function loadFunc() {
        console.log('loadFunc 被调用 - 地图已加载完成！');
        showStatus('地图加载完成！', 'success');
        updateMapInfo('地图已就绪');

        // 隐藏加载提示
        const loadingEl = document.getElementById('mapLoading');
        if (loadingEl) {
          loadingEl.classList.add('hidden');
        }

        // 地图就绪后调整建筑图层透明度
        try {
          if (window.WAYZMap && typeof window.WAYZMap.setLayerStyle === 'function') {
            window.WAYZMap.setLayerStyle('building', {
              'fill-extrusion-opacity': 0.8,
            });
            console.log('已设置 building 图层透明度为 0.8');
          }
        } catch (e) {
          console.warn('设置建筑透明度失败:', e);
        }
      }

      // 地图点击回调
      function clickFunc({ layers, clickData }) {
        //  console.log("地图点击事件:", layers, clickData);
        console.log('地图点击事件:', layers, clickData.position);

        // 如果正在绘制多边形，记录点击的经纬度（或x,y）
        if (isDrawingPolygon && clickData && clickData.position) {
          let lng, lat;
          if (clickData.position.lng !== undefined && clickData.position.lat !== undefined) {
            lng = clickData.position.lng;
            lat = clickData.position.lat;
          } else if (clickData.position.x !== undefined && clickData.position.y !== undefined) {
            lng = clickData.position.x;
            lat = clickData.position.y;
          }
          if (lng !== undefined && lat !== undefined) {
            // 去重：同一坐标在极短时间内（400ms）重复回调时忽略（应对底层双回调）
            const now = Date.now();
            const sig = `${lng.toFixed(6)},${lat.toFixed(6)}`;
            if (__lastPolygonClickSig === sig && now - __lastPolygonClickAt < 400) {
              console.log('⏩ 忽略重复点击（去重命中）:', { lng, lat });
            } else {
              __lastPolygonClickSig = sig;
              __lastPolygonClickAt = now;
              polygonClickCoords.push({ x: lng, y: lat });
              console.log('🧭 多边形绘制点击点:', { lng, lat });
              console.log(polygonClickCoords, 'polygonClickCoords');

              //   console.log('🧭 当前多边形点击坐标序列:', JSON.stringify(polygonClickCoords));
            }
          }
        }

        // 如果正在绘制点模式，记录点击的点
        if (isDrawingPoint && clickData && (clickData.position || clickData.center)) {
          // 直接调用 handlePointDrawn，它内部会处理去重
          handlePointDrawn(clickData);
          // 继续执行后续逻辑（不return），因为绘制点模式也需要记录地图状态
        }

        // 如果正在绘制线，记录点击的点
        if (isDrawingLine && clickData && clickData.position) {
          let x, y;

          // 优先使用 x 和 y 字段
          if (clickData.position.x !== undefined && clickData.position.y !== undefined) {
            x = clickData.position.x;
            y = clickData.position.y;
          } else if (clickData.position.lng !== undefined && clickData.position.lat !== undefined) {
            x = clickData.position.lng;
            y = clickData.position.lat;
          }

          if (x !== undefined && y !== undefined) {
            linePoints.push({ x: x, y: y, lng: x, lat: y });
            console.log('════════════════════════════════════════════════════════════════');
            console.log('📏 绘制线 - 添加点');
            console.log('════════════════════════════════════════════════════════════════');
            console.log('   当前点数:', linePoints.length);
            console.log('   新点坐标: x =', x, ', y =', y);
            console.log(
              '   所有点:',
              linePoints.map((p, i) => `点${i + 1}: [${p.x}, ${p.y}]`).join(', ')
            );
            console.log('════════════════════════════════════════════════════════════════');
            showStatus(`已添加第 ${linePoints.length} 个点，点击"完成绘制线"完成绘制`, 'success');
            return; // 绘制线模式下，不执行后续的点击处理
          }
        }

        // 记录地图状态（用于准确定位）
        if (clickData) {
          lastMapState = {
            zoom: clickData.zoom,
            pitch: clickData.pitch,
            bearing: clickData.bearing || 0,
            screenX: clickData.position?.screenX,
            screenY: clickData.position?.screenY,
            position: clickData.position
              ? {
                  lng: clickData.position.lng,
                  lat: clickData.position.lat,
                }
              : null,
            center: clickData.center
              ? {
                  lng: clickData.center.lng,
                  lat: clickData.center.lat,
                }
              : null,
          };
          //  console.log('════════════════════════════════════════════════════════════════');
          //     console.log('📝 记录地图状态');
          //     console.log('════════════════════════════════════════════════════════════════');
          //     console.log('   点击位置 (position):', lastMapState.position ?
          //         `${lastMapState.position.lng}, ${lastMapState.position.lat}` : '无');
          //     console.log('   地图中心 (center):', lastMapState.center ?
          //         `${lastMapState.center.lng}, ${lastMapState.center.lat}` : '无');
          //     console.log('   缩放级别:', lastMapState.zoom);
          //     console.log('   倾斜角度:', lastMapState.pitch);
          //     console.log('   屏幕坐标:', `screenX=${lastMapState.screenX}, screenY=${lastMapState.screenY}`);
          //     console.log('════════════════════════════════════════════════════════════════');
        }

        // 记录第一次点击的位置
        if (clickData && !firstClickPosition) {
          let x, y;

          // 从 position 中提取坐标
          if (clickData.position) {
            if (clickData.position.lng !== undefined && clickData.position.lat !== undefined) {
              x = clickData.position.lng;
              y = clickData.position.lat;
            } else if (clickData.position.x !== undefined && clickData.position.y !== undefined) {
              x = clickData.position.x;
              y = clickData.position.y;
            }
          }

          // 如果 position 中没有，尝试从 center 中获取
          if (!x && !y && clickData.center) {
            if (clickData.center.lng !== undefined && clickData.center.lat !== undefined) {
              x = clickData.center.lng;
              y = clickData.center.lat;
            } else if (clickData.center.x !== undefined && clickData.center.y !== undefined) {
              x = clickData.center.x;
              y = clickData.center.y;
            }
          }

          if (x && y) {
            firstClickPosition = { x: x, y: y };
            //  console.log('════════════════════════════════════════════════════════════════');
            //  console.log('📍 记录第一次点击位置');
            //  console.log('════════════════════════════════════════════════════════════════');
            //  console.log('   经度 (x):', x);
            //  console.log('   纬度 (y):', y);
            //  console.log('   坐标: [', x, ',', y, ']');
            //  console.log('════════════════════════════════════════════════════════════════');
            //  showStatus(`已记录点击位置: (${x.toFixed(6)}, ${y.toFixed(6)})，请点击"绘制点"按钮开始自动绘制`, 'success');
          }
        }

        showStatus('地图点击: ' + JSON.stringify(clickData).substring(0, 50) + '...');
      }

      // 添加地图监听
      window.addEventListener(
        'message',
        function (e) {
          var data = e.data;

          // 调试：打印所有收到的消息，帮助找到正确的回调方法名
          if (data && (data.method || Object.keys(data).length > 0)) {
            const methodName = data.method ? data.method.toLowerCase() : '';
            // 特别关注包含 street、query、xy 等关键字的消息，或者查询后6秒内的所有消息
            const timeSinceQuery = Date.now() - (window.lastQueryTime || 0);
            const shouldLog =
              methodName.includes('street') ||
              methodName.includes('query') ||
              methodName.includes('xy') ||
              !data.method ||
              timeSinceQuery < 6000; // 查询后6秒内的所有消息

            if (shouldLog) {
              console.log('📨 收到消息（重点关注）:', {
                method: data.method,
                keys: Object.keys(data),
                timeSinceQuery: timeSinceQuery + 'ms',
                fullData: data,
              });
              console.log('   完整JSON:', JSON.stringify(data, null, 2));
            }
          }

          // 临时调试：打印所有消息（仅在查询后6秒内）
          const timeSinceQuery = Date.now() - (window.lastQueryTime || 0);
          if (timeSinceQuery < 6000 && data) {
            console.log('🔍 [调试] 查询后收到的所有消息（时间差: ' + timeSinceQuery + 'ms）:', {
              method: data.method,
              origin: e.origin,
              source: e.source,
              fullData: data,
              stringified: JSON.stringify(data, null, 2),
            });

            // 尝试检查是否有任何包含街镇信息的字段
            const dataStr = JSON.stringify(data).toLowerCase();
            if (
              dataStr.includes('street') ||
              dataStr.includes('街') ||
              dataStr.includes('镇') ||
              dataStr.includes('居委')
            ) {
              console.log('⚠️⚠️⚠️ 检测到可能包含街镇信息的数据！');
              console.log('   完整数据:', JSON.stringify(data, null, 2));

              // 尝试提取街镇信息
              let streetInfo = null;
              if (data.data) {
                if (typeof data.data === 'string') {
                  streetInfo = data.data;
                } else if (data.data.name) {
                  streetInfo = data.data.name;
                } else if (data.data.streetName) {
                  streetInfo = data.data.streetName;
                } else {
                  streetInfo = JSON.stringify(data.data);
                }
              }

              if (streetInfo) {
                document.getElementById('queryStreetResult').value = streetInfo;
                showStatus('检测到街镇信息: ' + streetInfo, 'success');
              }
            }
          }

          switch (data.method) {
            case 'queryAddressCallback':
            case 'queryAddressReturn': {
              try {
                const val =
                  data && data.data
                    ? typeof data.data === 'string'
                      ? data.data
                      : JSON.stringify(data.data)
                    : '查询成功，但无返回数据';
                const out = document.getElementById('addressResult');
                if (out) out.value = val;
                console.log('📮 地址查询结果:', val);
                showStatus('地址查询完成', 'success');
              } catch (e2) {
                console.warn('⚠️ 处理地址查询结果出错:', e2);
              }
              break;
            }
            case 'TrackPolylineCallback':
              callMapMethod('removeLayerById', 'layerPath');
              break;
            case 'maploadCallback': {
              console.log('地图加载回调 - maploadCallback');
              const loadingEl = document.getElementById('mapLoading');
              if (loadingEl) {
                loadingEl.classList.add('hidden');
              }
              showStatus('地图加载完成！', 'success');
              window.mapInitialized = true; // 设置全局标志
              mapInitialized = true; // 设置局部标志
              break;
            }
            case 'mapclickCallback': {
              //  console.log("地图点击回调", data.data);
              try {
                if (data.data && typeof clickFunc === 'function') {
                  clickFunc(data.data);
                }
                // 注意：handlePointDrawn 已在 clickFunc 中调用，这里不需要重复调用
              } catch (error) {
                // 捕获绘制实例未初始化的错误
                if (
                  error.message &&
                  error.message.includes('_aimapDrawInstance.map is not a function')
                ) {
                  console.warn('⚠️ 绘制实例尚未完全初始化，请稍候再试');
                  console.warn('   提示：请先点击"启动绘制点模式"按钮，等待1秒后再点击地图');
                  showStatus('绘制实例未就绪，请稍候再试', 'warning');
                } else {
                  console.error('❌ 地图点击回调处理出错:', error);
                  console.error('错误堆栈:', error.stack);
                }
              }
              break;
            }
            case 'mapCenterCallback': {
              console.log('获取地图当前中心点坐标', data);
              updateMapInfo(`中心点: ${data.data?.x}, ${data.data?.y}`);
              showStatus(`中心点: ${data.data?.x}, ${data.data?.y}`);
              break;
            }
            case 'mapLevelCallback': {
              console.log('获取地图当前缩放级数', data);
              updateMapInfo(`缩放级数: ${data.data}`);
              showStatus(`缩放级数: ${data.data}`);
              break;
            }
            case 'mapMousemoveCallback': {
              try {
                const payload = (data && data.data) || data || {};
                // console.log('🖱️ mapMousemoveCallback payload:', JSON.stringify(payload, null, 2));
                const layers = payload.layers || payload.hoverLayers || [];

                // 坐标从 moveData.position 取
                const moveData = payload.moveData || {};
                const pos = moveData.position || {};
                const lng = pos.lng;
                const lat = pos.lat;

                // 从 layers 中找到第一个非 basemap 的绘制面
                let drawnLayerId = null;
                if (Array.isArray(layers)) {
                  for (const layer of layers) {
                    if (layer && layer.layerid && layer.layerid !== 'basemap') {
                      drawnLayerId = layer.layerid;
                      break;
                    }
                  }
                }

                // 如果没有找到绘制面，关闭弹窗
                if (!drawnLayerId) {
                  if (__lastHoverLayerId !== null) {
                    console.log('◀ 悬浮离开: ', __lastHoverLayerId);
                    callMapMethod('closePopup');
                    __lastHoverLayerId = null;
                  }
                  break;
                }

                // 同一图层持续悬浮，不重复弹窗
                if (__lastHoverLayerId === drawnLayerId) {
                  break;
                }

                // 切换到新图层时，先关闭旧弹窗
                if (__lastHoverLayerId !== null) {
                  console.log('◀ 切换离开: ', __lastHoverLayerId);
                  callMapMethod('closePopup');
                }

                // console.log(
                //   '▶ 悬浮进入: ',
                //   drawnLayerId,
                //   ' 坐标:',
                //   Number.isFinite(lng) && Number.isFinite(lat) ? [lng, lat] : '未知'
                // );
                __lastHoverLayerId = drawnLayerId;

                if (Number.isFinite(lng) && Number.isFinite(lat)) {
                  // 暂时注释掉悬浮弹窗显示逻辑，需要时解开
                  /*
                  callMapMethod('showPopup', [
                    {
                      x: lng,
                      y: lat,
                      content:
                        "<div style='padding:6px 10px;background:#1f2937;color:#fff;border-radius:4px;font-size:12px;white-space:nowrap'>" +
                        drawnLayerId +
                        '</div>',
                      id: 'hover-layerid',
                    },
                  ]);
                  */
                }
              } catch (err) {
                console.error('mapMousemoveCallback 处理出错:', err);
              }
              break;
            }
            case 'doPopupClickReturn': {
              console.log('自定义信息窗', data);
              showStatus('弹窗点击: ' + JSON.stringify(data.data));
              break;
            }
            case 'openbufferSet': {
              showStatus('缓冲区设置打开');
              break;
            }
            case 'changeBufferDis': {
              let dis = data.data;
              if (dis >= 1000) {
                dis = (dis / 1000).toFixed(1) + ' KM';
              } else {
                dis = Math.round(dis) + ' M';
              }
              showStatus(`缓冲区距离: ${dis}`);
              break;
            }
            case 'closeBufferSet': {
              showStatus('缓冲区设置关闭');
              break;
            }

            case 'queryStreetByXYCallback':
            case 'queryStreetCallback':
            case 'queryStreetByXYReturn':

            case 'mapZoomCallback': {
              // console.log("地图缩放事件回调", data)
              break;
            }
            case 'mapDrawDoneCallback': {
              // 参照 md 文档：绘制完成回调
              console.log('绘制完成', data.data);
              showStatus('绘制完成');
              // 结束记录，并打印本次绘制点击坐标
              try {
                if (isDrawingPolygon) {
                  isDrawingPolygon = false;
                  // console.log(
                  //   '🧭 本次多边形绘制点击坐标（lng,lat 顺序）:',
                  //   JSON.stringify(polygonClickCoords)
                  // );
                  // 保存一份到最近一次数据，并清空临时数组
                  // lastPolygonClickCoords = Array.isArray(polygonClickCoords)
                  //   ? polygonClickCoords.slice()
                  //   : [];

                  __lastPolygonClickSig = null;
                  __lastPolygonClickAt = 0;
                }
              } catch (e) {}
              // 计算首段距离与中点坐标（使用绘制过程点击坐标 polygonClickCoords：lng->x, lat->y）
              try {
                const geom = data.data && data.data.geometry;
                const rings = geom && geom.coordinates && geom.coordinates[0];
                // 保存最近手绘的坐标（供自动绘制使用）
                if (Array.isArray(rings) && rings.length > 0) {
                  lastManualPolygonCoordinates = rings;
                }
                // 使用绘制过程中记录的点击坐标进行分段计算（lng->x, lat->y）
                const clicksRaw =
                  Array.isArray(lastPolygonClickCoords) && lastPolygonClickCoords.length
                    ? lastPolygonClickCoords
                    : Array.isArray(polygonClickCoords)
                    ? polygonClickCoords
                    : [];
                // 归一化为 [x,y] 数组，兼容 {x,y} 或 [x,y] 形式
                const clicks = clicksRaw
                  .map(pt =>
                    Array.isArray(pt)
                      ? [Number(pt[0]), Number(pt[1])]
                      : [Number(pt?.x), Number(pt?.y)]
                  )
                  .filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));
                const dividerInput = document.getElementById('distanceDivider');
                const dividerRaw =
                  dividerInput && dividerInput.value ? parseFloat(dividerInput.value) : NaN;
                const n =
                  Number.isFinite(dividerRaw) && dividerRaw > 0 ? Math.floor(dividerRaw) : 2;
                // 第一段：点1 → 点2
                if (clicks.length >= 2) {
                  const p1 = clicks[0]; // [x,y]
                  const p2 = clicks[1]; // [x,y]
                  const total12 = calculateDistance(p1, p2); // 欧几里得距离
                  const perSeg12 = total12 / n;
                  const points12 = [];
                  for (let k = 0; k <= n; k++) {
                    const t = k / n;
                    const x = p1[0] + (p2[0] - p1[0]) * t;
                    const y = p1[1] + (p2[1] - p1[1]) * t;
                    points12.push([x, y]);
                  }
                  console.log('════════════════════════════════════════════════════════════════');
                  console.log('📐 多边形点击坐标 - 点1→点2 分段取点');
                  console.log('   点1:', p1, '点2:', p2);
                  console.log('   总距离:', total12, '  段数:', n, '  每段距离:', perSeg12);
                  console.log('   分段端点坐标(含首尾):', JSON.stringify(points12));
                  console.log('════════════════════════════════════════════════════════════════');
                }
                // 第二段：点3 → 点4
                if (clicks.length >= 4) {
                  const p3 = clicks[2]; // [x,y]
                  const p4 = clicks[3]; // [x,y]
                  const total34 = calculateDistance(p3, p4); // 欧几里得距离
                  const perSeg34 = total34 / n;
                  const points34 = [];
                  for (let k = 0; k <= n; k++) {
                    const t = k / n;
                    const x = p3[0] + (p4[0] - p3[0]) * t;
                    const y = p3[1] + (p4[1] - p3[1]) * t;
                    points34.push([x, y]);
                  }
                  console.log('════════════════════════════════════════════════════════════════');
                  console.log('📐 多边形点击坐标 - 点3→点4 分段取点');
                  console.log('   点3:', p3, '点4:', p4);
                  console.log('   总距离:', total34, '  段数:', n, '  每段距离:', perSeg34);
                  console.log('   分段端点坐标(含首尾):', JSON.stringify(points34));
                  console.log('════════════════════════════════════════════════════════════════');
                  polygonClickCoords = [];
                }
              } catch (calcErr) {
                console.warn('⚠️ 计算中点失败:', calcErr);
              }

              // 处理多边形绘制完成，应用自定义样式
              if (data.data && data.data.geometry && data.data.geometry.type === 'Polygon') {
                applyCustomPolygonStyle(data.data);
              }
              break;
            }
            default: {
              // 捕获所有未处理的消息，帮助调试
              if (data && data.method) {
                const methodName = data.method.toLowerCase();
                // 如果方法名包含 street 或 query 关键字，可能是街镇查询的回调
                if (
                  methodName.includes('street') ||
                  (methodName.includes('query') && methodName.includes('xy'))
                ) {
                  console.log('⚠️ 检测到可能的街镇查询回调（未匹配）:', data.method);
                  console.log('════════════════════════════════════════════════════════════════');
                  console.log('🏘️ 街镇查询 - 回调结果（通过default捕获）');
                  console.log('════════════════════════════════════════════════════════════════');
                  console.log('回调方法名:', data.method);
                  console.log('完整数据:', JSON.stringify(data, null, 2));

                  // 尝试处理这个回调
                  if (data.data) {
                    let streetName = null;
                    let streetInfo = null;

                    if (typeof data.data === 'string') {
                      streetName = data.data;
                      streetInfo = data.data;
                    } else if (data.data.name) {
                      streetName = data.data.name;
                      streetInfo = JSON.stringify(data.data);
                    } else if (data.data.streetName) {
                      streetName = data.data.streetName;
                      streetInfo = JSON.stringify(data.data);
                    } else if (data.data.code) {
                      streetName = data.data.code;
                      streetInfo = JSON.stringify(data.data);
                    } else {
                      streetInfo = JSON.stringify(data.data);
                      streetName = streetInfo;
                    }

                    if (streetName || streetInfo) {
                      document.getElementById('queryStreetResult').value =
                        streetName || streetInfo || '查询成功，但无街镇信息';
                      showStatus(`查询成功: ${streetName || '已获取街镇信息'}`, 'success');
                      console.log('✅ 已处理街镇查询结果:', streetName || streetInfo);
                      console.log(
                        '════════════════════════════════════════════════════════════════'
                      );
                    }
                  } else {
                    console.warn('⚠️ 街镇查询回调数据为空');
                  }
                }
              }
              break;
            }
          }
        },
        false
      );

      // 基础操作
      function zoomIn() {
        if (callMapMethod('ZoomIn')) {
          showStatus('地图放大');
        }
      }

      function zoomOut() {
        if (callMapMethod('ZoomOut')) {
          showStatus('地图缩小');
        }
      }

      function getMapLevel() {
        callMapMethod('doOnMapLevel');
      }

      function getMapCenter() {
        // 注意：获取中心点需要通过消息回调实现
        callMapMethod('doOnMapCenter');
      }

      // 测量工具
      function measureLength() {
        callMapMethod('measureLength');
        showStatus('测距模式已启动');
      }

      function measureSquare() {
        callMapMethod('measureSquare');
        showStatus('测面积模式已启动');
      }

      function clearDraw() {
        callMapMethod('clearDraw');
        showStatus('已清除绘制');
      }

      // 绘制线的状态变量
      let isDrawingLine = false;
      let linePoints = []; // 存储绘制线的点
      // 累积用户通过两点绘制的线段（避免覆盖上一条）
      const userLineLayerId = 'InputLine';
      let userPolylines = [];

      // 绘制点的状态变量
      let isDrawingPoint = false; // 是否正在绘制点模式
      let drawnPoints = []; // 存储已绘制的点

      // 计算两点之间的距离（欧几里得距离）
      function calculateDistance(point1, point2) {
        const dx = point2[0] - point1[0];
        const dy = point2[1] - point1[1];
        return Math.sqrt(dx * dx + dy * dy);
      }

      // 解析坐标输入（每行一个 lng,lat），返回 [[lng,lat], ...]
      function parsePolygonCoordinatesInput(rawText) {
        const lines = (rawText || '')
          .split(/\n|;|\r/)
          .map(s => s.trim())
          .filter(Boolean);
        if (lines.length === 0) return [];
        const coords = [];
        for (const line of lines) {
          // 支持以逗号或空格分隔
          const parts = line
            .replace(/\s+/g, ',')
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);
          if (parts.length < 2) continue;
          const lng = parseFloat(parts[0]);
          const lat = parseFloat(parts[1]);
          if (Number.isFinite(lng) && Number.isFinite(lat)) {
            coords.push([lng, lat]);
          }
        }
        return coords;
      }

      function parseCoordinatePairInput(rawText) {
        if (!rawText) return null;
        const parts = rawText
          .replace(/\s+/g, ',')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
        if (parts.length < 2) {
          return null;
        }
        const lng = parseFloat(parts[0]);
        const lat = parseFloat(parts[1]);
        if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
          return null;
        }
        return [lng, lat];
      }

      function arePointsApproximatelyEqual(p1, p2, tolerance = 1e-9) {
        if (!Array.isArray(p1) || !Array.isArray(p2) || p1.length < 2 || p2.length < 2) {
          return false;
        }
        return Math.abs(p1[0] - p2[0]) <= tolerance && Math.abs(p1[1] - p2[1]) <= tolerance;
      }

      function getWidthBaseDistance() {
        return parkingMode === 'sideParking'
          ? DIRECTION_OFFSET_DISTANCE2
          : DIRECTION_OFFSET_DISTANCE;
      }

      function getHeightBaseDistance() {
        return parkingMode === 'sideParking'
          ? DIRECTION_OFFSET_DISTANCE
          : DIRECTION_OFFSET_DISTANCE2;
      }

      function getShapeAngleRad() {
        if (shapeMode !== 'parallelogram') {
          return Math.PI / 2;
        }
        const angleInput = document.getElementById('parallelogramAngle');
        const raw = angleInput ? angleInput.value.trim() : '';
        let deg = parseFloat(raw);
        if (!Number.isFinite(deg)) {
          deg = 60;
        }
        if (deg === 0) deg = 0.0001;
        return (deg * Math.PI) / 180;
      }

      function computeHeightUnitVector(unitX, unitY) {
        if (!Number.isFinite(unitX) || !Number.isFinite(unitY)) {
          return [0, -1];
        }

        const angleRad = getShapeAngleRad();
        const candidates = [
          rotateVector(unitX, unitY, angleRad),
          rotateVector(unitX, unitY, -angleRad),
        ];
        let chosen = candidates[0];
        if (candidates[1][1] < chosen[1]) {
          chosen = candidates[1];
        }
        const len = Math.hypot(chosen[0], chosen[1]) || 1;
        return [chosen[0] / len, chosen[1] / len];
      }

      function resetCachedDirections() {
        lastWidthUnitVector = null;
        lastWidthStart = null;
        lastWidthDirectionPoint = null;
        lastWidthMultiplier = 1;
        lastWidthEndPoint = null;
        lastWidthDownUnitVector = null;
        lastHeightResultPoint = null;
      }

      function setMode(mode) {
        if (mode !== 'reverseParking' && mode !== 'sideParking') return;
        if (parkingMode === mode) return;
        parkingMode = mode;
        const reverseBtn = document.getElementById('modeReverseBtn');
        const sideBtn = document.getElementById('modeSideBtn');
        if (reverseBtn && sideBtn) {
          reverseBtn.classList.toggle('active', mode === 'reverseParking');
          sideBtn.classList.toggle('active', mode === 'sideParking');
        }
        resetCachedDirections();
        showStatus(
          mode === 'reverseParking' ? '已切换为倒库模式' : '已切换为侧方位模式',
          'success'
        );
      }

      function setShapeMode(mode) {
        if (mode !== 'rectangle' && mode !== 'parallelogram') return;
        if (shapeMode === mode) return;
        shapeMode = mode;
        const rectBtn = document.getElementById('shapeRectangleBtn');
        const paraBtn = document.getElementById('shapeParallelogramBtn');
        if (rectBtn && paraBtn) {
          rectBtn.classList.toggle('active', mode === 'rectangle');
          paraBtn.classList.toggle('active', mode === 'parallelogram');
        }
        resetCachedDirections();
        const angleInput = document.getElementById('parallelogramAngle');
        if (mode === 'rectangle') {
          showStatus('已切换为矩形模式（默认 90°）', 'success');
          if (angleInput && !angleInput.value) angleInput.value = '90';
        } else {
          showStatus('已切换为平行四边形模式', 'success');
          if (angleInput && !angleInput.value) angleInput.value = '60';
        }
      }

      // 坐标不做任何校验，直接通过
      function validatePolygonCoordinates(coords) {
        return { ok: true };
      }

      // 通过输入坐标绘制多边形
      function drawPolygonByCoordinates() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        const raw = document.getElementById('polygonCoordinatesInput')?.value || '';
        const coordinates = parsePolygonCoordinatesInput(raw);
        const validation = validatePolygonCoordinates(coordinates);

        // 读取用户自定义样式（安全回退）
        const borderColorEl2 = document.getElementById('polygonBorderColor');
        const fillColorEl2 = document.getElementById('polygonFillColor');
        const borderWidthEl2 = document.getElementById('polygonBorderWidth');
        const fillOpacityEl2 = document.getElementById('polygonFillOpacity');
        const fillAlphaEl2 = document.getElementById('polygonFillAlpha');
        const borderColor =
          borderColorEl2 && borderColorEl2.value ? borderColorEl2.value : '#FFFFFF';
        const fillColor = fillColorEl2 && fillColorEl2.value ? fillColorEl2.value : '#FF0000';
        const borderWidth = borderWidthEl2 && borderWidthEl2.value ? borderWidthEl2.value : '2';
        const fillOpacity =
          fillAlphaEl2 && fillAlphaEl2.value
            ? fillAlphaEl2.value
            : fillOpacityEl2 && fillOpacityEl2.value
            ? fillOpacityEl2.value
            : '0.5';

        const polygonId = `input_polygon_${Date.now()}_${++__inputPolygonSeq}`;
        try {
          // 若批量绘制设置了覆盖，则提取序号部分（batch_1_001 → 001）；否则走全局自增编号
          let displayLabel;
          if (nextPolygonLayerIdOverride) {
            // 从 batch_X_001 格式中提取最后的序号部分
            const parts = String(nextPolygonLayerIdOverride).split('_');
            displayLabel =
              parts.length >= 3 ? parts[parts.length - 1] : String(nextPolygonLayerIdOverride);
          } else {
            displayLabel = String(__polygonLabelSeq).padStart(3, '0');
            __polygonLabelSeq++;
          }
          inputPolygons.push({ lineId: polygonId, name: displayLabel, rings: coordinates });
        } catch (e) {}
        // 为每次绘制创建独立图层ID，确保相互不影响
        const uniqueLayerId =
          (nextPolygonLayerIdOverride && String(nextPolygonLayerIdOverride)) ||
          `InputPolygon_${polygonId}`;
        // 用完即清空覆盖
        nextPolygonLayerIdOverride = null;
        // 记录最近一次“输入坐标”图层，便捷删除
        lastInputPolygonLayerId = uniqueLayerId;
        const params = {
          layerId: uniqueLayerId,
          isblock: true, // 是否不被建筑图层遮挡
          // 仅悬浮显示（不常驻）：启用弹窗，移除常驻文字
          popupEnabled: true,
          geometrys: [
            {
              lineId: polygonId,
              name: inputPolygons[inputPolygons.length - 1]?.name || polygonId, // 悬浮展示 001/002/...
              rings: [coordinates],
            },
          ],
          // 使用用户自定义样式
          symbolStyle: {
            outLineColor: borderColor,
            outLineWidth: 1,
            fillColor: fillColor,
            fillOpacity: parseFloat(fillOpacity) || 0.5,
          },
        };

        console.log(
          `🧭(#${++__polygonLogSeq}) 通过输入坐标绘制多边形，参数:`,
          JSON.stringify(params)
        );
        const result = callMapMethod('addPolygonToMap', params);
        if (result !== false) {
          // 记录并只打印数组（对象只入库不打印）
          try {
            if (!skipNextPolygonLog) {
              const logItem = { id: polygonId, source: 'input', coordinates: coordinates };
              polygonsCoordinatesLog.push(logItem);
              console.log(JSON.stringify(polygonsCoordinatesLog.map(p => p.coordinates)));
            } else {
              skipNextPolygonLog = false;
            }
          } catch (e) {
            skipNextPolygonLog = false;
          }
          showStatus('多边形已绘制（来自输入坐标）', 'success');
        } else {
          showStatus('多边形绘制失败，请查看控制台', 'error');
        }
      }

      // 基于最近一次的断点数据，组装指定序号(i)的四边形坐标（并闭合）
      function __buildSegmentPolygonCoordinates(i) {
        if (
          !Array.isArray(lastWidthSegmentPointsList) ||
          !Array.isArray(lastHeightToFourthSegmentPointsList) ||
          !Array.isArray(lastWidthStart) ||
          !Array.isArray(lastFourthPointForSegments)
        ) {
          return null;
        }
        const arraysMin = Math.min(
          lastWidthSegmentPointsList.length,
          lastHeightToFourthSegmentPointsList.length
        );
        const n =
          Number.isInteger(autoPolygonPlannedCount) && autoPolygonPlannedCount > 0
            ? Math.min(autoPolygonPlannedCount, arraysMin)
            : arraysMin;
        if (n <= 0) return null;
        if (!Number.isInteger(i) || i < 0 || i >= n) return null;

        let p1, p2, p3, p4;
        if (i === 0) {
          p1 = [lastWidthStart[0], lastWidthStart[1]];
          p2 = [lastWidthSegmentPointsList[0][0], lastWidthSegmentPointsList[0][1]];
          p3 = [
            lastHeightToFourthSegmentPointsList[0][0],
            lastHeightToFourthSegmentPointsList[0][1],
          ];
          // 第一个面的第4点改为“高方向偏移结果”的 result（lastHeightResultPoint）
          if (!Array.isArray(lastHeightResultPoint)) return null;
          p4 = [lastHeightResultPoint[0], lastHeightResultPoint[1]];
        } else if (i === n - 1 && n > 1) {
          // 最后一个图形：
          // 第1点：宽方向等距断点的最后一个
          // 第2点：高方向偏移结果 result（lastHeightResultPoint）
          // 第3点：第四点偏移结果 result（lastFourthPointForSegments）
          // 第4点：高至第四点等距断点的最后一个
          if (!Array.isArray(lastHeightResultPoint) || !Array.isArray(lastFourthPointForSegments)) {
            return null;
          }
          const wLast = lastWidthSegmentPointsList[n - 1];
          const hLast = lastHeightToFourthSegmentPointsList[n - 1];
          p1 = [wLast[0], wLast[1]];
          p2 = [lastHeightResultPoint[0], lastHeightResultPoint[1]];
          p3 = [lastFourthPointForSegments[0], lastFourthPointForSegments[1]];
          p4 = [hLast[0], hLast[1]];
        } else {
          p1 = [lastWidthSegmentPointsList[i - 1][0], lastWidthSegmentPointsList[i - 1][1]];
          p2 = [lastWidthSegmentPointsList[i][0], lastWidthSegmentPointsList[i][1]];
          p3 = [
            lastHeightToFourthSegmentPointsList[i][0],
            lastHeightToFourthSegmentPointsList[i][1],
          ];
          p4 = [
            lastHeightToFourthSegmentPointsList[i - 1][0],
            lastHeightToFourthSegmentPointsList[i - 1][1],
          ];
        }
        // 闭合
        return [p1, p2, p3, p4, p1];
      }

      // 将指定序号(i)的分割面坐标写入输入框并直接调用现有绘制
      function __fillAndDrawSegmentPolygon(i) {
        const coords = __buildSegmentPolygonCoordinates(i);
        if (!coords) {
          showStatus('无法构建分割面坐标，请先计算宽/高/第四点', 'error');
          return false;
        }
        const textarea = document.getElementById('polygonCoordinatesInput');
        if (!textarea) {
          showStatus('未找到坐标输入框', 'error');
          return false;
        }
        textarea.value = coords.map(pt => `${pt[0].toFixed(15)},${pt[1].toFixed(15)}`).join('\n');
        // 使用现有输入绘制逻辑
        skipNextPolygonLog = true;
        drawPolygonByCoordinates();
        return true;
      }

      // 批量按“等距断点”绘制全部面：数量来源于“宽方向倍数 n”输入
      function autoDrawAllSegmentPolygons() {
        // 读取用户输入的绘制数量（宽方向倍数 n）
        const multiplierInput = document.getElementById('directionMultiplier');
        const raw = multiplierInput ? multiplierInput.value.trim() : '';
        const requested = raw ? Number(raw) : NaN;
        if (!Number.isFinite(requested) || requested <= 0 || !Number.isInteger(requested)) {
          showStatus('请在“宽方向倍数 n”中输入正整数', 'warning');
          return;
        }
        const availWidth = Array.isArray(lastWidthSegmentPointsList)
          ? lastWidthSegmentPointsList.length
          : 0;
        const availHeight = Array.isArray(lastHeightToFourthSegmentPointsList)
          ? lastHeightToFourthSegmentPointsList.length
          : 0;
        const available = Math.min(availWidth, availHeight);
        if (
          !Array.isArray(lastWidthStart) ||
          !Array.isArray(lastHeightResultPoint) ||
          available <= 0
        ) {
          showStatus('请先完成：宽方向 → 高方向 → 第四点 的计算', 'warning');
          return;
        }
        const n = Math.min(requested, available);
        if (n < requested) {
          showStatus(`可用断点不足，按 ${n}/${requested} 绘制`, 'warning');
        }
        // 记录本次计划绘制数量，供构建函数判断"最后一个图形"
        autoPolygonPlannedCount = n;
        // 批次序号 +1，确保每次批量绘制的 layerId 不会与之前重复
        __batchSeq++;
        const currentBatchSeq = __batchSeq;
        // 逐个绘制
        const batchPolygons = [];
        const batchLayerIds = [];
        for (let i = 0; i < n; i++) {
          // 按规则构造每个面的四个点并闭合
          let coords = null;
          if (i === 0) {
            // 第一个面：起点 → 宽[0] → 高[0] → 高result → 起点
            const start = lastWidthStart;
            const w0 = lastWidthSegmentPointsList[0];
            const h0 = lastHeightToFourthSegmentPointsList[0];
            const hRes = lastHeightResultPoint;
            if (
              !Array.isArray(start) ||
              !Array.isArray(w0) ||
              !Array.isArray(h0) ||
              !Array.isArray(hRes)
            ) {
              showStatus('数据不足，无法构建第一个面的坐标', 'error');
              return;
            }
            coords = [start, w0, h0, hRes, start];
          } else {
            // 其他面：宽[i-1] → 宽[i] → 高[i] → 高[i-1] → 宽[i-1]
            const wPrev = lastWidthSegmentPointsList[i - 1];
            const wCurr = lastWidthSegmentPointsList[i];
            const hCurr = lastHeightToFourthSegmentPointsList[i];
            const hPrev = lastHeightToFourthSegmentPointsList[i - 1];
            if (
              !Array.isArray(wPrev) ||
              !Array.isArray(wCurr) ||
              !Array.isArray(hCurr) ||
              !Array.isArray(hPrev)
            ) {
              showStatus(`数据不足，无法构建第 ${i + 1} 个面的坐标`, 'error');
              return;
            }
            coords = [wPrev, wCurr, hCurr, hPrev, wPrev];
          }
          const textarea = document.getElementById('polygonCoordinatesInput');
          if (!textarea) {
            showStatus('未找到坐标输入框', 'error');
            return;
          }
          // 获取当前全局序号并自增（确保批量绘制时序号连续，例如 001~005, 下次 006~010）
          const currentNum = __polygonLabelSeq;
          __polygonLabelSeq++;
          const numStr = String(currentNum).padStart(3, '0');

          // 设置下一次绘制的 layerId 覆盖：按 CZY_批次_序号 格式
          nextPolygonLayerIdOverride = `CZY_${currentBatchSeq}_${numStr}`;
          textarea.value = coords.map(pt => `${pt[0].toFixed(15)},${pt[1].toFixed(15)}`).join('\n');
          skipNextPolygonLog = true;
          const result = drawPolygonByCoordinates();
          if (result === false) {
            showStatus(`第 ${i + 1} 段绘制失败，已中断`, 'error');
            return;
          }
          // 记录本次面所在图层ID（由 drawPolygonByCoordinates 设置）
          if (lastInputPolygonLayerId) {
            batchLayerIds.push(lastInputPolygonLayerId);
          }
          // 收集当前绘制面的 JSON 结构
          const segId = `seg_polygon_${Date.now()}_${i}_${++__inputPolygonSeq}`;
          batchPolygons.push({ id: segId, rings: [coords] });
        }
        // 保存并打印
        lastBatchSegmentPolygons = batchPolygons;
        if (batchLayerIds.length) {
          lastBatchLayerIdStack.push(batchLayerIds);
        }
        try {
          console.log(`📦 批量绘制(${n}) 结果:`, JSON.stringify(batchPolygons));
        } catch (e) {
          console.log(batchPolygons);
        }
        showStatus(`已按断点批量绘制 ${n} 个面`, 'success');
      }

      // 删除上一次“批量按断点绘制”的所有车位
      function removeLastBatchPolygons() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        if (!lastBatchLayerIdStack.length) {
          showStatus('没有可删除的批量车位', 'warning');
          return;
        }
        const layers = lastBatchLayerIdStack.pop();
        let removed = 0;
        for (const layerId of layers) {
          const result = callMapMethod('removeLayerById', layerId);
          if (result !== false) removed++;
        }

        // 回滚序号：减去本次删除的数量
        if (removed > 0) {
          __polygonLabelSeq = Math.max(1, __polygonLabelSeq - removed);

          // 同时从 inputPolygons 中移除对应数量的记录，保持数据同步
          if (inputPolygons.length >= removed) {
            inputPolygons.splice(inputPolygons.length - removed, removed);
          }
        }

        showStatus(
          `已删除上一次批量绘制的车位：${removed}/${layers.length}，序号已回滚`,
          'success'
        );
      }
      // 按 5.3:2.5 比例计算宽/高基准步长（任填其一；都空则使用默认）
      function computeDirectionalBaseByRatio() {
        const ratioWidth = 5.3;
        const ratioHeight = 2.5;
        const widthEl = document.getElementById('baseWidthStep');
        const heightEl = document.getElementById('baseHeightStep');
        const wRaw = widthEl && widthEl.value ? widthEl.value.trim() : '';
        const hRaw = heightEl && heightEl.value ? heightEl.value.trim() : '';
        const wVal = wRaw ? parseFloat(wRaw) : NaN;
        const hVal = hRaw ? parseFloat(hRaw) : NaN;

        // 默认采用当前全局（即最初常量）；若只填其一，则按比例推导另一个
        let widthBase = Number.isFinite(wVal)
          ? wVal
          : Number.isFinite(hVal)
          ? hVal * (ratioWidth / ratioHeight)
          : DIRECTION_OFFSET_DISTANCE;
        let heightBase = Number.isFinite(hVal)
          ? hVal
          : Number.isFinite(wVal)
          ? wVal * (ratioHeight / ratioWidth)
          : DIRECTION_OFFSET_DISTANCE2;

        if (!Number.isFinite(widthBase) || widthBase <= 0) widthBase = DIRECTION_OFFSET_DISTANCE;
        if (!Number.isFinite(heightBase) || heightBase <= 0)
          heightBase = DIRECTION_OFFSET_DISTANCE2;

        // 写回全局变量，供后续计算使用
        DIRECTION_OFFSET_DISTANCE = widthBase;
        DIRECTION_OFFSET_DISTANCE2 = heightBase;

        // 回填输入框
        if (widthEl) widthEl.value = widthBase.toFixed(15);
        if (heightEl) heightEl.value = heightBase.toFixed(15);

        showStatus(
          `已设置基准步长：宽=${widthBase.toFixed(15)}，高=${heightBase.toFixed(15)}`,
          'success'
        );
      }
      // 使用最近手绘坐标：填充输入框并直接绘制
      function drawPolygonFromLastManual() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        if (
          !Array.isArray(lastManualPolygonCoordinates) ||
          lastManualPolygonCoordinates.length < 3
        ) {
          showStatus('暂无可用的手绘坐标，请先使用“绘制多边形”手动绘制一次', 'warning');
          return;
        }
        const textarea = document.getElementById('polygonCoordinatesInput');
        if (!textarea) {
          showStatus('未找到坐标输入框', 'error');
          return;
        }
        // 将手绘坐标写入输入框（lng,lat 每行一对）
        const lines = lastManualPolygonCoordinates.map(pt => `${pt[0]},${pt[1]}`);
        textarea.value = lines.join('\n');
        // 直接调用现有的绘制逻辑，但不记录坐标
        skipNextPolygonLog = true;
        drawPolygonByCoordinates();
      }

      // 重建所有多边形图层（合并手动与坐标绘制的剩余多边形）
      function rebuildAllPolygonsLayer() {
        const borderColorEl3 = document.getElementById('polygonBorderColor');
        const borderWidthEl3 = document.getElementById('polygonBorderWidth');
        const fillColorEl3 = document.getElementById('polygonFillColor');
        const fillOpacityEl3 = document.getElementById('polygonFillOpacity');
        const fillAlphaEl3 = document.getElementById('polygonFillAlpha');
        const borderColor =
          borderColorEl3 && borderColorEl3.value ? borderColorEl3.value : '#FFFFFF';
        const borderWidth = borderWidthEl3 && borderWidthEl3.value ? borderWidthEl3.value : '2';
        const fillColor = fillColorEl3 && fillColorEl3.value ? fillColorEl3.value : 'transparent';
        const fillOpacity =
          fillAlphaEl3 && fillAlphaEl3.value
            ? fillAlphaEl3.value
            : fillOpacityEl3 && fillOpacityEl3.value
            ? fillOpacityEl3.value
            : '0.5';
        // 先移除整层
        callMapMethod('removeLayerById', 'CustomPolygons');
        const geometries = [];
        for (const p of manualPolygons) {
          geometries.push({ lineId: p.lineId, name: p.name || p.lineId, rings: [p.rings] });
        }
        for (const p of inputPolygons) {
          geometries.push({ lineId: p.lineId, name: p.name || p.lineId, rings: [p.rings] });
        }
        if (geometries.length === 0) return;
        const params = {
          layerId: 'CustomPolygons',
          // 仅悬浮显示（不常驻）：启用弹窗，移除常驻文字
          popupEnabled: true,
          geometrys: geometries,
          symbolStyle: {
            outLineColor: borderColor,
            outLineWidth: parseFloat(borderWidth) || 2,
            fillColor: fillColor || 'transparent',
            fillOpacity: parseFloat(fillOpacity) || 0.5,
          },
        };
        callMapMethod('addPolygonToMap', params);
      }

      // 清除上一个手动多边形
      function clearLastManualPolygon() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        if (!manualPolygons.length) {
          showStatus('没有可清除的手动画面', 'warning');
          return;
        }
        manualPolygons.pop();
        rebuildAllPolygonsLayer();
        showStatus(
          `已清除上一手动画面，剩余: ${manualPolygons.length + inputPolygons.length}`,
          'success'
        );
      }

      // 清除上一个坐标绘制多边形
      function clearLastInputPolygon() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        if (!inputPolygons.length) {
          showStatus('没有可清除的坐标多边形', 'warning');
          return;
        }
        inputPolygons.pop();
        rebuildAllPolygonsLayer();
        showStatus(
          `已清除上一坐标多边形，剩余: ${manualPolygons.length + inputPolygons.length}`,
          'success'
        );
      }

      // 输入两个坐标直接连线（参照 md: addPolylineToMap）
      function drawLineByTwoCoordinates() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        const x1Str = (document.getElementById('lineX1')?.value || '').trim();
        const y1Str = (document.getElementById('lineY1')?.value || '').trim();
        const x2Str = (document.getElementById('lineX2')?.value || '').trim();
        const y2Str = (document.getElementById('lineY2')?.value || '').trim();

        if (!x1Str || !y1Str || !x2Str || !y2Str) {
          showStatus('请完整输入两点坐标', 'error');
          return;
        }

        const x1 = parseFloat(x1Str);
        const y1 = parseFloat(y1Str);
        const x2 = parseFloat(x2Str);
        const y2 = parseFloat(y2Str);
        if (
          !Number.isFinite(x1) ||
          !Number.isFinite(y1) ||
          !Number.isFinite(x2) ||
          !Number.isFinite(y2)
        ) {
          showStatus('坐标格式错误，请输入数字', 'error');
          return;
        }

        const lineId = `input_line_${Date.now()}`;
        const colorInput = document.getElementById('lineColor');
        const userLineColor = colorInput && colorInput.value ? colorInput.value : '#FF0000';
        const polyline = {
          lineId: lineId,
          name: lineId,
          paths: [
            [x1, y1],
            [x2, y2],
          ],
          symbolStyle: { lineColor: userLineColor, lineWidth: '2' },
        };
        userPolylines.push(polyline);

        // 参照文档示例的参数结构（map.md 232-255）
        const params = {
          layerId: userLineLayerId,
          isGoLocate: true,
          legendVisible: false,
          popupEnabled: false,
          polylines: userPolylines,
        };
        console.log('🧭 通过两点坐标连线（文档形参），参数:', JSON.stringify(params));
        const result = callMapMethod('addPolylineToMap', params);
        showStatus(
          result !== false ? `已新增线段，总数: ${userPolylines.length}` : '连线失败，请查看控制台',
          result !== false ? 'success' : 'error'
        );
      }

      function calculateDirectionalOffsetPoint(mode = 'width') {
        const startInput = document.getElementById('directionStart');
        const directionInput = document.getElementById('directionDirection');
        const multiplierInput = document.getElementById('directionMultiplier');
        const resultInput = document.getElementById('directionResult');

        const startRaw = startInput ? startInput.value.trim() : '';
        const directionRaw = directionInput ? directionInput.value.trim() : '';

        if (resultInput) {
          resultInput.value = '';
        }

        if (!startRaw) {
          showStatus('请先输入起点坐标', 'error');
          return;
        }

        const start = parseCoordinatePairInput(startRaw);
        if (!start) {
          showStatus('起点坐标格式错误，请使用“经度,纬度”格式输入数字', 'error');
          return;
        }

        const modeLabel = mode === 'height' ? '高' : '宽';

        if (mode === 'height') {
          let unitX = null;
          let unitY = null;

          if (
            lastWidthUnitVector &&
            lastWidthStart &&
            arePointsApproximatelyEqual(lastWidthStart, start)
          ) {
            unitX = lastWidthUnitVector[0];
            unitY = lastWidthUnitVector[1];
          } else {
            if (!directionRaw) {
              showStatus('请先输入方向坐标并计算宽方向', 'error');
              return;
            }
            const direction = parseCoordinatePairInput(directionRaw);
            if (!direction) {
              showStatus('方向坐标格式错误，请使用“经度,纬度”格式输入数字', 'error');
              return;
            }
            const dxTemp = direction[0] - start[0];
            const dyTemp = direction[1] - start[1];
            const lenTemp = Math.hypot(dxTemp, dyTemp);
            if (!Number.isFinite(lenTemp) || lenTemp === 0) {
              showStatus('方向坐标不能与起点相同，请重新输入', 'error');
              return;
            }
            unitX = dxTemp / lenTemp;
            unitY = dyTemp / lenTemp;
            lastWidthUnitVector = [unitX, unitY];
            lastWidthStart = [start[0], start[1]];
            lastWidthDirectionPoint = [direction[0], direction[1]];
          }

          const baseDistance = getHeightBaseDistance();
          const heightUnit = computeHeightUnitVector(unitX, unitY);
          const resultLng = start[0] + heightUnit[0] * baseDistance;
          const resultLat = start[1] + heightUnit[1] * baseDistance;
          const formatted = `${resultLng.toFixed(15)},${resultLat.toFixed(15)}`;

          if (resultInput) {
            resultInput.value = formatted;
          }

          lastHeightResultPoint = [resultLng, resultLat];
          lastWidthDownUnitVector = heightUnit;

          console.log('📍 高方向偏移结果:', {
            start,
            widthUnit: [unitX, unitY],
            heightUnit,
            shapeMode,
            baseDistance,
            result: [resultLng, resultLat],
          });
          showStatus(`偏移坐标（${modeLabel}）：${formatted}`, 'success');
          return;
        }

        if (!directionRaw) {
          showStatus('请完整输入起点和方向坐标', 'error');
          return;
        }

        const direction = parseCoordinatePairInput(directionRaw);
        if (!direction) {
          showStatus('方向坐标格式错误，请使用“经度,纬度”格式输入数字', 'error');
          return;
        }

        let multiplier = 1;
        const multiplierRaw = multiplierInput ? multiplierInput.value.trim() : '';
        if (multiplierRaw) {
          const parsed = Number(multiplierRaw);
          if (!Number.isFinite(parsed) || parsed <= 0 || !Number.isInteger(parsed)) {
            showStatus('宽方向倍数必须为正整数', 'error');
            return;
          }
          multiplier = parsed;
        }

        const dx = direction[0] - start[0];
        const dy = direction[1] - start[1];
        const length = Math.hypot(dx, dy);
        if (!Number.isFinite(length) || length === 0) {
          showStatus('方向坐标不能与起点相同，请重新输入', 'error');
          return;
        }

        const unitX = dx / length;
        const unitY = dy / length;
        const baseDistance = getWidthBaseDistance();
        const totalDistance = baseDistance * multiplier;
        const resultLng = start[0] + unitX * totalDistance;
        const resultLat = start[1] + unitY * totalDistance;
        const formatted = `${resultLng.toFixed(15)},${resultLat.toFixed(15)}`;

        if (resultInput) {
          resultInput.value = formatted;
        }

        const segmentPoints = [];
        for (let i = 1; i <= multiplier; i++) {
          const segLng = start[0] + unitX * baseDistance * i;
          const segLat = start[1] + unitY * baseDistance * i;
          segmentPoints.push({
            index: i,
            lng: Number(segLng.toFixed(15)),
            lat: Number(segLat.toFixed(15)),
          });
        }
        console.log('📌 宽方向等距断点坐标列表:', segmentPoints);
        // 保存最近一次的“宽方向等距断点”数组（仅坐标对）
        lastWidthSegmentPointsList = segmentPoints.map(p => [p.lng, p.lat]);

        lastWidthUnitVector = [unitX, unitY];
        lastWidthStart = [start[0], start[1]];
        lastWidthDirectionPoint = [direction[0], direction[1]];
        lastWidthMultiplier = multiplier;
        lastWidthEndPoint = [resultLng, resultLat];
        const heightUnitFromWidth = computeHeightUnitVector(unitX, unitY);
        lastWidthDownUnitVector = heightUnitFromWidth;

        console.log('📍 宽方向偏移结果:', {
          start,
          direction,
          mode,
          multiplier,
          baseDistance,
          totalDistance,
          unitVector: [unitX, unitY],
          heightUnit: heightUnitFromWidth,
          shapeMode,
          result: [resultLng, resultLat],
          segmentPoints,
        });
        showStatus(`偏移坐标（${modeLabel}，n=${multiplier}）：${formatted}`, 'success');
      }

      function calculateRectangleFourthPoint() {
        if (!lastWidthEndPoint || !lastWidthDownUnitVector || !lastWidthStart) {
          showStatus('请先点击“宽”计算宽方向', 'error');
          return;
        }

        if (!lastHeightResultPoint) {
          showStatus('请先点击“高”计算高方向', 'error');
          return;
        }

        const currentStartRaw = document.getElementById('directionStart')?.value?.trim();
        const currentStart = parseCoordinatePairInput(currentStartRaw || '');
        if (currentStart && !arePointsApproximatelyEqual(currentStart, lastWidthStart, 1e-6)) {
          console.warn(
            '⚠️ 当前起点与最近一次宽方向计算的起点不一致，仍将使用最近宽方向结果计算第四点'
          );
        }

        const baseDistance = getHeightBaseDistance();
        const fourthLng = lastWidthEndPoint[0] + lastWidthDownUnitVector[0] * baseDistance;
        const fourthLat = lastWidthEndPoint[1] + lastWidthDownUnitVector[1] * baseDistance;
        const formatted = `${fourthLng.toFixed(15)},${fourthLat.toFixed(15)}`;

        const resultInput = document.getElementById('directionResult');
        if (resultInput) {
          resultInput.value = formatted;
        }

        const startPoint = lastHeightResultPoint;
        const endPoint = [fourthLng, fourthLat];
        const dx = endPoint[0] - startPoint[0];
        const dy = endPoint[1] - startPoint[1];
        const distance = Math.hypot(dx, dy);
        const segments = Math.max(1, lastWidthMultiplier || 1);
        const segmentLength = distance / segments;
        const unitX = distance === 0 ? 0 : dx / distance;
        const unitY = distance === 0 ? 0 : dy / distance;

        const segmentPoints = [];
        for (let i = 1; i <= segments; i++) {
          const segLng = startPoint[0] + unitX * segmentLength * i;
          const segLat = startPoint[1] + unitY * segmentLength * i;
          segmentPoints.push({
            index: i,
            lng: Number(segLng.toFixed(15)),
            lat: Number(segLat.toFixed(15)),
          });
        }

        console.log('📍 第四点偏移结果:', {
          widthEndPoint: lastWidthEndPoint,
          downUnitVector: lastWidthDownUnitVector,
          baseDistance,
          result: endPoint,
        });
        console.log('📌 高至第四点等距断点:', segmentPoints);
        // 保存最近一次的“第四点”与“高至第四点等距断点”数组（仅坐标对）
        lastFourthPointForSegments = endPoint;
        lastHeightToFourthSegmentPointsList = segmentPoints.map(p => [p.lng, p.lat]);
        autoPolygonCurrentIndex = 0;
        showStatus(`第四点坐标：${formatted}`, 'success');
      }

      function startMeasureDistance() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }

        showStatus('测距模式已启动，在地图上点击即可量测距离', 'info');
        const result = callMapMethod('measureLength');
        if (result === false) {
          showStatus('测距启动失败，请查看控制台', 'error');
        }
      }

      function drawAnnulus() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }

        const centerRaw = document.getElementById('annulusCenter')?.value?.trim();
        const outerRaw = document.getElementById('annulusOuterRadius')?.value?.trim();
        const widthRaw = document.getElementById('annulusWidth')?.value?.trim();
        const innerRaw = document.getElementById('annulusInnerRadius')?.value?.trim();

        const center = parseCoordinatePairInput(centerRaw) || [0, 0];
        const outerInput = parseFloat(outerRaw);
        let outerRadius =
          Number.isFinite(outerInput) && outerInput > 0
            ? outerInput
            : DIRECTION_OFFSET_DISTANCE * 1000;
        const widthVal = widthRaw ? parseFloat(widthRaw) : NaN;
        const innerVal = innerRaw ? parseFloat(innerRaw) : NaN;

        let innerRadius = Number.isFinite(innerVal) && innerVal >= 0 ? innerVal : NaN;
        if (!Number.isFinite(innerRadius)) {
          if (Number.isFinite(widthVal) && widthVal >= 0) {
            innerRadius = Math.max(outerRadius - widthVal, 0);
          } else {
            innerRadius = Math.max(outerRadius / 2, 0);
          }
        }

        if (innerRadius >= outerRadius) {
          const fallbackWidth =
            Number.isFinite(widthVal) && widthVal > 0
              ? Math.min(widthVal, outerRadius * 0.9)
              : outerRadius / 2;
          innerRadius = Math.max(outerRadius - fallbackWidth, 0);
        }

        if (outerRadius <= 0) {
          outerRadius = 10;
        }

        const segments = ANNULUS_SEGMENTS;
        const outerRing = createCircleRing(center[0], center[1], outerRadius, segments);
        const innerRing = createCircleRing(center[0], center[1], innerRadius, segments).reverse();

        // 圆环专用颜色优先，其次回退到通用多边形颜色，再回退默认
        const annulusBorderColorEl = document.getElementById('annulusBorderColor');
        const annulusFillColorEl = document.getElementById('annulusFillColor');
        const borderColorEl = document.getElementById('polygonBorderColor');
        const fillColorEl = document.getElementById('polygonFillColor');
        const borderWidthEl = document.getElementById('polygonBorderWidth');
        const fillOpacityEl = document.getElementById('polygonFillOpacity');
        const borderColor =
          (annulusBorderColorEl && annulusBorderColorEl.value) ||
          (borderColorEl && borderColorEl.value) ||
          '#FFFFFF';
        const fillColor =
          (annulusFillColorEl && annulusFillColorEl.value) ||
          (fillColorEl && fillColorEl.value) ||
          'rgba(52,152,219,0.3)';
        const borderWidth =
          borderWidthEl && borderWidthEl.value ? parseFloat(borderWidthEl.value) || 2 : 2;
        const fillOpacity =
          fillOpacityEl && fillOpacityEl.value ? parseFloat(fillOpacityEl.value) || 0.3 : 0.3;

        const layerId = `Annulus_${Date.now()}`;
        const annulusId = `annulus_${Date.now()}`;
        const params = {
          layerId,
          isGoLocate: true,
          legendVisible: false,
          popupEnabled: false,
          geometrys: [
            {
              lineId: annulusId,
              name: annulusId,
              rings: [outerRing, innerRing],
            },
          ],
          symbolStyle: {
            outLineColor: borderColor,
            outLineWidth: borderWidth,
            fillColor,
            fillOpacity,
          },
        };

        console.log('⭘ 绘制圆环参数:', params);
        const result = callMapMethod('addPolygonToMap', params);
        if (result === false) {
          showStatus('圆环绘制失败，请查看控制台', 'error');
          return;
        }

        // 记录图层，供“删除上一个圆环”
        annulusLayerStack.push(layerId);

        showStatus(
          `圆环已绘制（外半径: ${outerRadius.toFixed(2)}m，内半径: ${innerRadius.toFixed(2)}m）`,
          'success'
        );
      }
      // 绘制圆环的径向分割线：将内外环按 n 等分，连接对应断点
      function drawAnnulusRadials() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        const centerRaw = document.getElementById('annulusCenter')?.value?.trim();
        const outerRaw = document.getElementById('annulusOuterRadius')?.value?.trim();
        const widthRaw = document.getElementById('annulusWidth')?.value?.trim();
        const innerRaw = document.getElementById('annulusInnerRadius')?.value?.trim();
        const nRaw = document.getElementById('annulusRadialCount')?.value?.trim();

        const center = parseCoordinatePairInput(centerRaw) || [0, 0];
        const outerInput = parseFloat(outerRaw);
        let outerRadius = Number.isFinite(outerInput) && outerInput > 0 ? outerInput : 50; // 给个可见默认
        const widthVal = widthRaw ? parseFloat(widthRaw) : NaN;
        const innerVal = innerRaw ? parseFloat(innerRaw) : NaN;

        let innerRadius = Number.isFinite(innerVal) && innerVal >= 0 ? innerVal : NaN;
        if (!Number.isFinite(innerRadius)) {
          if (Number.isFinite(widthVal) && widthVal >= 0) {
            innerRadius = Math.max(outerRadius - widthVal, 0);
          } else {
            innerRadius = Math.max(outerRadius / 2, 0);
          }
        }
        if (innerRadius >= outerRadius) {
          const fallbackWidth =
            Number.isFinite(widthVal) && widthVal > 0
              ? Math.min(widthVal, outerRadius * 0.9)
              : outerRadius / 2;
          innerRadius = Math.max(outerRadius - fallbackWidth, 0);
        }
        if (outerRadius <= 0) outerRadius = 10;

        const n = nRaw ? parseInt(nRaw, 10) : NaN;
        if (!Number.isInteger(n) || n <= 0) {
          showStatus('请输入有效的分割数 n（正整数）', 'warning');
          return;
        }

        // 颜色与线宽
        const annulusBorderColorEl = document.getElementById('annulusBorderColor');
        const borderColorEl = document.getElementById('polygonBorderColor');
        const lineColor =
          (annulusBorderColorEl && annulusBorderColorEl.value) ||
          (borderColorEl && borderColorEl.value) ||
          '#FFFFFF';
        const borderWidthEl = document.getElementById('polygonBorderWidth');
        const lineWidth = borderWidthEl && borderWidthEl.value ? String(borderWidthEl.value) : '2';

        // 构造 n 条径向线
        const polylines = [];
        for (let i = 0; i < n; i++) {
          const angle = (i / n) * Math.PI * 2; // 均匀角度
          const pOuter = destinationPoint(center[0], center[1], outerRadius, angle);
          const pInner = destinationPoint(center[0], center[1], innerRadius, angle);
          polylines.push({
            lineId: `annulus_radial_${Date.now()}_${i}`,
            name: `annulus_radial_${i}`,
            paths: [
              [pInner.lng, pInner.lat],
              [pOuter.lng, pOuter.lat],
            ],
            symbolStyle: {
              lineColor,
              lineWidth,
            },
          });
        }
        const params = {
          layerId: `AnnulusRadials_${Date.now()}`,
          isGoLocate: false,
          legendVisible: false,
          popupEnabled: false,
          polylines,
        };
        console.log('⟂ 绘制圆环分割线参数:', params);
        const result = callMapMethod('addPolylineToMap', params);
        if (result === false) {
          showStatus('分割线绘制失败，请查看控制台', 'error');
          return;
        }
        showStatus(`已绘制 ${n} 条圆环分割线`, 'success');
      }

      // 删除已绘制的“上一个圆环”（仅删除圆环面本体，不影响分割线/分割面）
      function removeLastAnnulus() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        if (!annulusLayerStack.length) {
          showStatus('没有可删除的圆环', 'warning');
          return;
        }
        const lastLayerId = annulusLayerStack.pop();
        const result = callMapMethod('removeLayerById', lastLayerId);
        if (result === false) {
          showStatus('删除圆环失败，请查看控制台', 'error');
          return;
        }
        showStatus(`已删除上一圆环（${lastLayerId}）`, 'success');
      }
      // 绘制圆环等分的“分割面”（楔形环带），用于设置与整体不同的覆盖色
      function drawAnnulusSegments() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        const centerRaw = document.getElementById('annulusCenter')?.value?.trim();
        const outerRaw = document.getElementById('annulusOuterRadius')?.value?.trim();
        const widthRaw = document.getElementById('annulusWidth')?.value?.trim();
        const innerRaw = document.getElementById('annulusInnerRadius')?.value?.trim();
        const nRaw = document.getElementById('annulusRadialCount')?.value?.trim();
        const segFillEl = document.getElementById('annulusSegmentFillColor');
        const borderColorEl = document.getElementById('annulusBorderColor');
        const fillOpacityEl = document.getElementById('polygonFillOpacity');

        const center = parseCoordinatePairInput(centerRaw) || [0, 0];
        const outerInput = parseFloat(outerRaw);
        let outerRadius = Number.isFinite(outerInput) && outerInput > 0 ? outerInput : 50;
        const widthVal = widthRaw ? parseFloat(widthRaw) : NaN;
        const innerVal = innerRaw ? parseFloat(innerRaw) : NaN;

        let innerRadius = Number.isFinite(innerVal) && innerVal >= 0 ? innerVal : NaN;
        if (!Number.isFinite(innerRadius)) {
          if (Number.isFinite(widthVal) && widthVal >= 0) {
            innerRadius = Math.max(outerRadius - widthVal, 0);
          } else {
            innerRadius = Math.max(outerRadius / 2, 0);
          }
        }
        if (innerRadius >= outerRadius) {
          const fallbackWidth =
            Number.isFinite(widthVal) && widthVal > 0
              ? Math.min(widthVal, outerRadius * 0.9)
              : outerRadius / 2;
          innerRadius = Math.max(outerRadius - fallbackWidth, 0);
        }
        if (outerRadius <= 0) outerRadius = 10;

        const n = nRaw ? parseInt(nRaw, 10) : NaN;
        if (!Number.isInteger(n) || n <= 0) {
          showStatus('请输入有效的分割数 n（正整数）', 'warning');
          return;
        }

        const segFill = (segFillEl && segFillEl.value && segFillEl.value.trim()) || '#FFFFFF';
        const outLineColor =
          (borderColorEl && borderColorEl.value && borderColorEl.value.trim()) || '#FF0000';
        const fillOpacity =
          (fillOpacityEl && fillOpacityEl.value && parseFloat(fillOpacityEl.value)) || 0.9;

        // 清空旧注册表
        annulusSegmentsRegistry = [];
        // 生成每个分割面的环形扇形多边形，并以独立图层绘制，便于单独更新
        const segmentsPerSector = Math.max(6, Math.round(ANNULUS_SEGMENTS / Math.max(1, n)));
        for (let i = 0; i < n; i++) {
          const startAngle = (i / n) * Math.PI * 2;
          const endAngle = ((i + 1) / n) * Math.PI * 2;
          const outerArc = [];
          const innerArc = [];
          // 外弧：从 start -> end
          for (let k = 0; k <= segmentsPerSector; k++) {
            const t = k / segmentsPerSector;
            const a = startAngle + (endAngle - startAngle) * t;
            const p = destinationPoint(center[0], center[1], outerRadius, a);
            outerArc.push([p.lng, p.lat]);
          }
          // 内弧：从 end -> start（反向）
          for (let k = 0; k <= segmentsPerSector; k++) {
            const t = k / segmentsPerSector;
            const a = endAngle - (endAngle - startAngle) * t;
            const p = destinationPoint(center[0], center[1], innerRadius, a);
            innerArc.push([p.lng, p.lat]);
          }
          // 拼接为一个闭合环形扇形（单 ring）
          const ring = [...outerArc, ...innerArc];
          if (
            ring.length &&
            (ring[0][0] !== ring[ring.length - 1][0] || ring[0][1] !== ring[ring.length - 1][1])
          ) {
            ring.push([ring[0][0], ring[0][1]]);
          }
          const segId = `annulus_segment_${Date.now()}_${++__annulusSegSeq}_${i}`;
          const layerId = `AnnulusSegment_${segId}`;
          const params = {
            layerId,
            isGoLocate: false,
            legendVisible: false,
            popupEnabled: false,
            geometrys: [
              {
                lineId: segId,
                name: segId,
                rings: [ring],
              },
            ],
            symbolStyle: {
              outLineColor,
              outLineWidth: 2,
              fillColor: segFill,
              fillOpacity,
            },
          };
          callMapMethod('addPolygonToMap', params);
          annulusSegmentsRegistry.push({ segmentId: segId, layerId, ring });
          console.log('圆环分割面列表', annulusSegmentsRegistry);
        }
        showStatus(`已绘制 ${n} 个圆环分割面（可单独修改颜色）`, 'success');
      }

      // 根据 segmentId 更新单个分割面的覆盖色
      function updateAnnulusSegmentFill() {
        const idInput = document.getElementById('annulusSegmentIdToUpdate');
        const colorInput = document.getElementById('annulusSegmentFillColor');
        const segId = idInput && idInput.value ? idInput.value.trim() : '';
        const newColor = colorInput && colorInput.value ? colorInput.value.trim() : '';
        if (!segId) {
          showStatus('请先输入分割面ID', 'warning');
          return;
        }
        if (!newColor) {
          showStatus('请先输入分割面覆盖颜色', 'warning');
          return;
        }
        const rec = annulusSegmentsRegistry.find(r => r.segmentId === segId);
        if (!rec) {
          showStatus('未找到该分割面ID，请先绘制分割面或检查ID', 'error');
          return;
        }
        // 线色与透明度回退
        const borderColorEl = document.getElementById('annulusBorderColor');
        const outLineColor =
          (borderColorEl && borderColorEl.value && borderColorEl.value.trim()) || '#FF0000';
        const fillOpacityEl = document.getElementById('polygonFillOpacity');
        const fillOpacity =
          (fillOpacityEl && fillOpacityEl.value && parseFloat(fillOpacityEl.value)) || 0.9;

        // 先移除旧图层，再用新颜色重建
        callMapMethod('removeLayerById', rec.layerId);
        const params = {
          layerId: rec.layerId,
          isGoLocate: false,
          legendVisible: false,
          popupEnabled: false,
          geometrys: [
            {
              lineId: rec.segmentId,
              name: rec.segmentId,
              rings: [rec.ring],
            },
          ],
          symbolStyle: {
            outLineColor,
            outLineWidth: 2,
            fillColor: newColor,
            fillOpacity,
          },
        };
        const result = callMapMethod('addPolygonToMap', params);
        if (result === false) {
          showStatus('更新分割面颜色失败，请查看控制台', 'error');
          return;
        }
        showStatus(`已更新分割面 ${segId} 的覆盖色`, 'success');
      }
      // 清除上一条线段（仅移除最后一条，保留其余）
      function clearLastUserPolyline() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        if (!userPolylines.length) {
          showStatus('没有可以清除的线段', 'warning');
          return;
        }
        // 移除最后一条
        userPolylines.pop();
        // 先移除整层，再根据剩余线段重绘
        callMapMethod('removeLayerById', userLineLayerId);
        if (userPolylines.length > 0) {
          const params = { layerId: userLineLayerId, polylines: userPolylines };
          callMapMethod('addPolylineToMap', params);
        }
        showStatus(`已清除上一条线段，剩余: ${userPolylines.length}`, 'success');
      }

      function undoLastPoint() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }

        // 如果正在绘制点模式，也从记录中移除最后一个点
        if (isDrawingPoint && drawnPoints.length > 0) {
          drawnPoints.pop();
          console.log('已撤销上一个点，当前已绘制点数:', drawnPoints.length);
        }

        setTimeout(function () {
          try {
            callMapMethod('doOnUndoLastPoint');
            showStatus('已撤销上一点', 'success');
          } catch (error) {
            console.error('❌ 撤销上一点出错:', error);
            if (
              error.message &&
              error.message.includes('_aimapDrawInstance.map is not a function')
            ) {
              console.warn('⚠️ 绘制实例尚未完全初始化，请稍候再试');
              showStatus('绘制实例未就绪，请稍候再试', 'warning');
            } else {
              showStatus('撤销失败: ' + error.message, 'error');
            }
          }
        }, 500);
      }

      // 输入坐标绘制点
      function drawPointByCoordinate() {
        const xInput = document.getElementById('inputPointX').value.trim();
        const yInput = document.getElementById('inputPointY').value.trim();
        const nameInput = document.getElementById('inputPointName').value.trim();

        if (!xInput || !yInput) {
          showStatus('请输入X和Y坐标', 'error');
          console.warn('⚠️ 请输入X和Y坐标');
          return;
        }

        const x = parseFloat(xInput);
        const y = parseFloat(yInput);

        if (isNaN(x) || isNaN(y)) {
          showStatus('坐标格式错误，请输入有效的数字', 'error');
          console.error('❌ 坐标格式错误');
          return;
        }

        // 已移除坐标范围验证，允许输入任何数值

        console.log('════════════════════════════════════════════════════════════════');
        console.log('📍 输入坐标绘制点');
        console.log('════════════════════════════════════════════════════════════════');
        console.log('📝 输入参数:');
        console.log('   X坐标（经度）:', x);
        console.log('   Y坐标（纬度）:', y);
        console.log('   点名称:', nameInput || '未命名');

        // 生成唯一的点ID
        const pointId = `input_point_${Date.now()}`;
        const pointName = nameInput || `输入点 ${new Date().toLocaleTimeString()}`;

        // 构建点位数据（添加name字段作为唯一ID）
        const pointData = {
          pointId: String(pointId),
          pointX: String(x),
          pointY: String(y),
          attributes: {
            DATAID: String(pointId),
            DATANAME: String(pointName),
            CODE: 'INPUT',
          },
        };

        console.log('📝 构建点位数据:', JSON.stringify(pointData, null, 2));

        // 调用地图API绘制点
        const params = {
          layerId: 'ScatterPoint',
          points: [pointData],
          symbolStyle: {
            // 参照 md：圆点样式仅需 color 与 size
            color: 'rgba(0, 255, 0, 1)',
            size: '8',
          },
        };

        console.log('📝 调用 addPointsToMap 绘制点');
        console.log('   完整参数:', JSON.stringify(params, null, 2));

        const result = callMapMethod('addPointsToMap', params);

        if (result !== false) {
          console.log('✅ 点位绘制成功');
          console.log('   坐标: x =', x, ', y =', y);
          console.log('════════════════════════════════════════════════════════════════');
          showStatus(`点位已绘制：${pointName} (${x.toFixed(6)}, ${y.toFixed(6)})`, 'success');

          // 如果正在绘制点模式，也记录这个点
          if (isDrawingPoint) {
            drawnPoints.push({ x: x, y: y });
            console.log('   已添加到绘制点列表，当前点数:', drawnPoints.length);

            // 如果有2个点，计算距离和中间值
            if (drawnPoints.length === 2) {
              console.log(drawnPoints, 'drawnPoints');

              const point1 = drawnPoints[0];
              const point2 = drawnPoints[1];
              console.log('drawnPoints, point', point1, point2);

              const distance = calculateDistance([point1.x, point1.y], [point2.x, point2.y]);
              const midX = (point1.x + point2.x) / 2;
              const midY = (point1.y + point2.y) / 2;

              console.log('════════════════════════════════════════════════════════════════');
              console.log('📏 两点距离计算结果');
              console.log('════════════════════════════════════════════════════════════════');
              console.log('   点1坐标: x =', point1.x, ', y =', point1.y);
              console.log('   点2坐标: x =', point2.x, ', y =', point2.y);
              console.log('   两点距离:', distance);
              console.log('   中间值坐标: x =', midX, ', y =', midY);
              console.log('════════════════════════════════════════════════════════════════');

              showStatus(
                `已绘制2个点，距离: ${distance.toFixed(6)}，中间值: (${midX.toFixed(
                  6
                )}, ${midY.toFixed(6)})`,
                'success'
              );
            }
          }
        } else {
          console.error('❌ 点位绘制失败');
          showStatus('点位绘制失败，请查看控制台', 'error');
        }
      }

      // 清除已绘制的点
      function clearDrawnPoints() {
        drawnPoints = [];
        isDrawingPoint = false;
        showStatus('已清除已绘制点记录', 'success');
        console.log('已清除已绘制点记录');
      }

      function drawPolygonSquare() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        showStatus('正在启动绘制矩形模式，请稍候...', 'info');
        setTimeout(function () {
          try {
            callMapMethod('doOnDrawPolygonSquare');
            showStatus('绘制矩形模式已启动', 'success');
          } catch (error) {
            console.error('❌ 绘制矩形模式启动出错:', error);
            showStatus('绘制矩形模式启动失败: ' + error.message, 'error');
          }
        }, 1000);
      }

      // 绘制多边形（参照 map.js 和 md 文档实现）
      function drawPolygon() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        // 开始记录多边形绘制点击
        isDrawingPolygon = true;
        showStatus('正在启动绘制多边形模式，请稍候...', 'info');
        setTimeout(function () {
          try {
            // 参照 md 文档：WAYZMap.doOnDrawPolygon();
            callMapMethod('doOnDrawPolygon');
            showStatus('绘制多边形模式已启动，在地图上点击绘制，双击完成', 'success');
          } catch (error) {
            console.error('❌ 绘制多边形模式启动出错:', error);
            showStatus('绘制多边形模式启动失败: ' + error.message, 'error');
          }
        }, 1000);
      }

      function drawPolygonCircle() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        showStatus('正在启动绘制圆形模式，请稍候...', 'info');
        setTimeout(function () {
          try {
            callMapMethod('doOnDrawPolygonCircle');
            showStatus('绘制圆形模式已启动', 'success');
          } catch (error) {
            console.error('❌ 绘制圆形模式启动出错:', error);
            showStatus('绘制圆形模式启动失败: ' + error.message, 'error');
          }
        }, 1000);
      }

      // 自动绘制示例多边形（使用给定的五个坐标，已闭合）
      function autoDrawDefaultPolygon() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        // 优先使用最近一次手绘的点击坐标
        let rings = Array.isArray(lastPolygonClickCoords) ? lastPolygonClickCoords.slice() : [];
        console.log('自动绘制坐标', rings);

        if (!Array.isArray(rings) || rings.length < 3) {
          showStatus('暂无有效点击坐标，请先点击“绘制多边形”并至少点击3个点', 'warning');
          return;
        }
        // 确保闭合
        const f = rings[0];
        const l = rings[rings.length - 1];
        if (!f || !l || f[0] !== l[0] || f[1] !== l[1]) {
          rings.push([f[0], f[1]]);
        }
        // 读取样式（容错）
        const borderColorEl = document.getElementById('polygonBorderColor');
        const fillColorEl = document.getElementById('polygonFillColor');
        const borderWidthEl = document.getElementById('polygonBorderWidth');
        const fillOpacityEl = document.getElementById('polygonFillOpacity');
        const borderColor = borderColorEl && borderColorEl.value ? borderColorEl.value : '#FFFFFF';
        const fillColor = fillColorEl && fillColorEl.value ? fillColorEl.value : '#FF0000';
        const borderWidth =
          borderWidthEl && borderWidthEl.value ? parseFloat(borderWidthEl.value) : 2;
        const fillOpacity =
          fillOpacityEl && fillOpacityEl.value ? parseFloat(fillOpacityEl.value) : 0.5;
        const polygonId = `auto_polygon_${Date.now()}`;
        const params = {
          layerId: 'CustomPolygons',
          geometrys: [
            {
              lineId: polygonId,
              name: polygonId,
              rings: [rings],
            },
          ],
          symbolStyle: {
            outLineColor: borderColor,
            outLineWidth: Number.isFinite(borderWidth) ? borderWidth : 2,
            fillColor: fillColor,
            fillOpacity: Number.isFinite(fillOpacity) ? fillOpacity : 0.5,
          },
        };
        console.log('🧭 自动绘制示例面（来自最近点击坐标），参数:', JSON.stringify(params));
        const result = callMapMethod('addPolygonToMap', params);
        showStatus(
          result !== false ? '已自动绘制示例面' : '绘制失败，请查看控制台',
          result !== false ? 'success' : 'error'
        );
      }

      // 应用自定义多边形样式（参照 md 文档的 addPolygonToMap 格式）
      function applyCustomPolygonStyle(polygonData) {
        try {
          console.log('🎨 应用自定义多边形样式');
          console.log('绘制完成数据:', polygonData);

          // 获取用户设置的颜色和样式（容错处理，元素可能不存在）
          const borderColorEl = document.getElementById('polygonBorderColor');
          const fillColorEl = document.getElementById('polygonFillColor');
          const borderWidthEl = document.getElementById('polygonBorderWidth');
          const fillOpacityEl = document.getElementById('polygonFillOpacity');
          const borderColor =
            borderColorEl && borderColorEl.value ? borderColorEl.value : '#FFFFFF';
          const fillColor = fillColorEl && fillColorEl.value ? fillColorEl.value : 'transparent';
          const borderWidth = borderWidthEl && borderWidthEl.value ? borderWidthEl.value : '2';
          const fillOpacity = fillOpacityEl && fillOpacityEl.value ? fillOpacityEl.value : '0.5';

          // 提取多边形坐标
          if (!polygonData.geometry || !polygonData.geometry.coordinates) {
            console.warn('⚠️ 无法获取多边形坐标数据');
            return;
          }

          const coordinates = polygonData.geometry.coordinates[0];
          if (!coordinates || coordinates.length < 3) {
            console.warn('⚠️ 多边形坐标数据无效，至少需要3个点');
            return;
          }

          // 确保多边形闭合（第一个点和最后一个点相同，参照 md 文档要求）
          let rings = coordinates;
          if (coordinates.length > 0) {
            const firstPoint = coordinates[0];
            const lastPoint = coordinates[coordinates.length - 1];
            // 如果第一个点和最后一个点不相同，添加第一个点使其闭合
            if (firstPoint[0] !== lastPoint[0] || firstPoint[1] !== lastPoint[1]) {
              rings = [...coordinates, firstPoint];
            }
          }

          // 生成唯一的ID
          const polygonId = `custom_polygon_${Date.now()}`;

          // 参照 md 文档构建多边形参数
          // 记录手动绘制的多边形（用于清除上一条）
          try {
            manualPolygons.push({ lineId: polygonId, rings });
          } catch (e) {}

          const params = {
            layerId: 'CustomPolygons',
            geometrys: [
              {
                lineId: polygonId,
                name: polygonId,
                rings: [rings],
              },
            ],
            symbolStyle: {
              outLineColor: borderColor,
              outLineWidth: parseFloat(borderWidth) || 2,
              fillColor: fillColor,
              fillOpacity: parseFloat(fillOpacity) || 0.5,
            },
          };

          console.log('调用 addPolygonToMap，参数:', params);

          // 参照 map.js：调用 addPolygonToMap
          const result = callMapMethod('addPolygonToMap', params);

          if (result !== false) {
            // 记录并只打印数组（对象只入库不打印）
            try {
              const logItem = { id: polygonId, source: 'manual', coordinates: rings };
              polygonsCoordinatesLog.push(logItem);

              console.log(
                '多边形坐标日志',
                JSON.stringify(polygonsCoordinatesLog.map(p => p.coordinates))
              );
            } catch (e) {}
            console.log('✅ 多边形绘制成功（已应用自定义样式）');
            showStatus(`多边形已绘制（边框: ${borderColor}, 填充: ${fillColor}）`, 'success');
          } else {
            console.error('❌ 多边形绘制失败');
            showStatus('多边形绘制失败，请查看控制台', 'error');
          }
        } catch (error) {
          console.error('❌ 应用自定义多边形样式时出错:', error);
          showStatus('应用样式时出错: ' + error.message, 'error');
        }
      }

      // 行政边界
      function toggleCommunity() {
        communityVisible = !communityVisible;
        callMapMethod(
          'PudongCommunity',
          communityVisible,
          {
            lineColor: 'rgb(100, 30, 245)',
            fillColor: 'rgba(100, 30, 245, 0.2)',
            fillOpacity: 0.3,
            lineWidth: 2,
          },
          [],
          true
        );
        showStatus(communityVisible ? '小区图层已打开' : '小区图层已关闭');
      }

      function toggleNeighborhood() {
        neighborhoodVisible = !neighborhoodVisible;
        callMapMethod(
          'PudongNeighborhood',
          neighborhoodVisible,
          {
            lineColor: 'rgb(100, 30, 245)',
            fillColor: 'rgba(100, 30, 245, 0.2)',
            fillOpacity: 0.3,
            lineWidth: 2,
          },
          [],
          true
        );
        showStatus(neighborhoodVisible ? '居委图层已打开' : '居委图层已关闭');
      }

      function toggleGrid() {
        gridVisible = !gridVisible;
        callMapMethod(
          'PudongGrid',
          gridVisible,
          {
            lineColor: 'rgb(100, 30, 245)',
            fillColor: 'rgba(100, 30, 245, 0.2)',
            fillOpacity: 0.3,
            lineWidth: 2,
          },
          [],
          true
        );
        showStatus(gridVisible ? '网格图层已打开' : '网格图层已关闭');
      }

      // 点位操作
      function addSamplePoints() {
        callMapMethod('addPointsToMap', {
          layerId: 'ScatterPoint',
          points: [
            {
              pointId: '31011580001181029002',
              pointX: '121.51846111044802',
              pointY: '31.140640944237617',
              name: '31011580001181029002', // 添加name字段作为唯一ID
              attributes: {
                DATAID: '31011580001181029002',
                DATANAME: '新城西门2HG',
                CODE: 'SPL',
              },
            },
            {
              pointId: '31011580001180010002',
              pointX: '121.51846111044802',
              pointY: '31.140640944237617',
              name: '31011580001180010002', // 添加name字段作为唯一ID
              attributes: {
                DATAID: '31011580001180010002',
                DATANAME: '万达停车场HG',
                CODE: 'SPL',
              },
            },
          ],
          symbolStyle: {
            symbolType: 'picture',
            picUrl: './icon/blue-point.png',
            picSize: 0.2,
          },
          flickerColor: 'pink',
          flickerRadius: 100,
          allowOverlap: true,
        });
        showStatus('示例点位已添加');
      }

      function flickerPoints() {
        const pointIds = document.getElementById('pointIds').value;
        if (pointIds) {
          const ids = pointIds.split(',').map(id => id.trim());
          callMapMethod('pointFlicker', ids, true);
          flickerEnabled = true;
          showStatus('点位闪烁已启动');
        } else {
          showStatus('请先输入点位ID', 'error');
        }
      }

      function closeFlicker() {
        callMapMethod('closePointFlicker');
        flickerEnabled = false;
        showStatus('点位闪烁已关闭');
      }

      function highlightPoint() {
        const pointIds = document.getElementById('pointIds').value;
        if (pointIds) {
          const id = pointIds.split(',')[0].trim();
          callMapMethod('pointHighLight', id, true, 1.5);
          highlightEnabled = true;
          showStatus('点位高亮已启动');
        } else {
          showStatus('请先输入点位ID', 'error');
        }
      }

      function closeHighlight() {
        callMapMethod('closePointHighLight');
        highlightEnabled = false;
        showStatus('点位高亮已关闭');
      }

      // 修改图层边框颜色（使用 setLayerStyle）
      function updateLayerBorderColor() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        const layerIdEl = document.getElementById('layerIdInput');
        const layerId = (layerIdEl && layerIdEl.value ? layerIdEl.value : '').trim();
        if (!layerId) {
          showStatus('请输入要修改的 layerId', 'error');
          return;
        }
        const borderColorEl = document.getElementById('polygonBorderColor');
        const color = borderColorEl && borderColorEl.value ? borderColorEl.value : '#FF0000';
        const style = { outLineColor: color };
        const result = callMapMethod('setLayerStyle', layerId, style);
        showStatus(
          result !== false ? `已更新边框颜色: ${color}` : '更新失败，请查看控制台',
          result !== false ? 'success' : 'error'
        );
      }

      // 修改图层覆盖颜色（使用 setLayerStyle）
      function updateLayerFillColor() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        const layerIdEl = document.getElementById('layerIdInput');
        const layerId = (layerIdEl && layerIdEl.value ? layerIdEl.value : '').trim();
        if (!layerId) {
          showStatus('请输入要修改的 layerId', 'error');
          return;
        }
        // 优先读取“车位填充颜色（可调透明度）”输入框，否则默认绿色
        const fillColorEl = document.getElementById('polygonFillColor');
        const color = fillColorEl && fillColorEl.value ? fillColorEl.value : '#00FF00';
        const style = { fillColor: color };
        const result = callMapMethod('setLayerStyle', layerId, style);
        showStatus(
          result !== false ? `已更新覆盖颜色: ${color}` : '更新失败，请查看控制台',
          result !== false ? 'success' : 'error'
        );
      }
      // 根据输入框 layerId 删除对应图层
      function removeLayerByInput() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        const layerIdEl = document.getElementById('layerIdInput');
        const layerId = (layerIdEl && layerIdEl.value ? layerIdEl.value : '').trim();
        if (!layerId) {
          showStatus('请输入要删除的 layerId', 'error');
          return;
        }
        const result = callMapMethod('removeLayerById', layerId);
        showStatus(
          result !== false ? `已删除图层: ${layerId}` : '删除失败，请查看控制台',
          result !== false ? 'success' : 'error'
        );
      }

      // 二维/三维切换
      function viewChange() {
        if (!mapInitialized) {
          showStatus('地图未就绪，请等待地图加载完成', 'error');
          return;
        }
        const result = callMapMethod('ViewChange');
        showStatus(
          result !== false ? '已切换二维/三维' : '切换失败，请查看控制台',
          result !== false ? 'success' : 'error'
        );
      }

      // 定位
      function goToPoint() {
        const x = document.getElementById('locateX').value;
        const y = document.getElementById('locateY').value;
        if (x && y) {
          callMapMethod('goToPoint', {
            x: x,
            y: y,
          });
          showStatus(`定位到: ${x}, ${y}`);
        } else {
          showStatus('请输入坐标', 'error');
        }
      }

      // 根据坐标查询街镇
      function queryStreetByXYHandler() {
        const x = document.getElementById('queryStreetX').value.trim();
        const y = document.getElementById('queryStreetY').value.trim();

        if (!x || !y) {
          showStatus('请输入经度和纬度', 'error');
          console.warn('⚠️ 请输入经度和纬度');
          return;
        }

        const lng = parseFloat(x);
        const lat = parseFloat(y);

        if (isNaN(lng) || isNaN(lat)) {
          showStatus('坐标格式错误，请输入有效的数字', 'error');
          console.error('❌ 坐标格式错误');
          return;
        }

        if (lng < -180 || lng > 180) {
          showStatus('经度范围应在 -180 到 180 之间', 'error');
          return;
        }

        if (lat < -90 || lat > 90) {
          showStatus('纬度范围应在 -90 到 90 之间', 'error');
          return;
        }

        console.log('════════════════════════════════════════════════════════════════');
        console.log('🏘️ 查询街镇信息');
        console.log('════════════════════════════════════════════════════════════════');
        console.log('📝 输入参数:');
        console.log('   经度 (X):', lng);
        console.log('   纬度 (Y):', lat);
        console.log('   调用方法: queryStreetByXY');
        console.log('════════════════════════════════════════════════════════════════');

        // 清空之前的结果
        document.getElementById('queryStreetResult').value = '查询中...';

        // 记录查询时间，用于调试
        window.lastQueryTime = Date.now();
        console.log('⏰ 记录查询时间:', new Date().toLocaleTimeString());

        // 调用地图API查询街镇
        const result = callMapMethod('queryStreetByXY', lng, lat);

        if (result !== false) {
          showStatus('正在查询街镇信息，请等待结果...', 'info');
          console.log('✅ 查询请求已发送，等待回调结果');
          console.log(
            '💡 提示：请查看控制台是否有 "📨 收到消息" 的输出，这将帮助找到正确的回调方法名'
          );

          // 设置超时检测
          setTimeout(function () {
            const resultValue = document.getElementById('queryStreetResult').value;
            if (resultValue === '查询中...' || resultValue === '') {
              console.warn('⚠️ 查询超时：5秒内未收到回调结果');
              console.warn('   可能的原因：');
              console.warn('   1. 回调方法名不匹配');
              console.warn('   2. 地图系统未返回回调');
              console.warn('   3. 请检查控制台是否有其他消息');
              document.getElementById('queryStreetResult').value = '查询超时，请查看控制台';
              showStatus('查询超时，请查看控制台调试信息', 'error');
            }
          }, 5000); // 5秒超时
        } else {
          console.error('❌ 查询请求失败');
          showStatus('查询请求失败，请查看控制台', 'error');
          document.getElementById('queryStreetResult').value = '查询失败';
        }
      }

      // 地址查询（调用 map.js 的 queryAddress）
      function queryAddressHandler() {
        const name = (document.getElementById('addressName')?.value || '').trim();
        if (!name) {
          showStatus('请输入地址名称', 'error');
          return;
        }
        const out = document.getElementById('addressResult');
        if (out) out.value = '查询中...';
        const result = callMapMethod('queryAddress', name);
        if (result !== false) {
          showStatus('正在查询地址...', 'info');
        } else {
          showStatus('地址查询请求失败', 'error');
        }
      }

      // 定位到点（使用完整状态信息：zoom、pitch、screenX、screenY等）
      function goToPointWithState() {
        const x = document.getElementById('locateX').value;
        const y = document.getElementById('locateY').value;

        if (!x || !y) {
          showStatus('请输入坐标', 'error');
          return;
        }

        // 构建定位参数对象
        const locateParams = {
          x: x,
          y: y,
        };

        // 如果输入框中有zoom值，使用它；否则使用最后记录的地图状态
        const zoomInput = document.getElementById('locateZoom').value.trim();
        if (zoomInput) {
          locateParams.zoom = parseFloat(zoomInput);
        } else if (lastMapState && lastMapState.zoom) {
          locateParams.zoom = lastMapState.zoom;
        }

        // 如果输入框中有pitch值，使用它；否则使用最后记录的地图状态
        const pitchInput = document.getElementById('locatePitch').value.trim();
        if (pitchInput) {
          locateParams.pitch = parseFloat(pitchInput);
        } else if (lastMapState && lastMapState.pitch !== undefined) {
          locateParams.pitch = lastMapState.pitch;
        }

        // 添加screenX和screenY（如果存在）
        if (lastMapState) {
          if (lastMapState.screenX !== undefined) {
            locateParams.screenX = lastMapState.screenX;
          }
          if (lastMapState.screenY !== undefined) {
            locateParams.screenY = lastMapState.screenY;
          }
          if (lastMapState.bearing !== undefined) {
            locateParams.bearing = lastMapState.bearing;
          }
        }

        console.log('════════════════════════════════════════════════════════════════');
        console.log('🎯 定位到点（使用完整状态）');
        console.log('════════════════════════════════════════════════════════════════');
        console.log('📝 定位参数:');
        console.log('   坐标:', x, ',', y);
        console.log('   缩放级别:', locateParams.zoom || '未设置');
        console.log('   倾斜角度:', locateParams.pitch || '未设置');
        console.log('   屏幕X:', locateParams.screenX || '未设置');
        console.log('   屏幕Y:', locateParams.screenY || '未设置');
        console.log('   旋转角度:', locateParams.bearing || '未设置');
        console.log('   完整参数:', JSON.stringify(locateParams, null, 2));
        console.log('════════════════════════════════════════════════════════════════');

        callMapMethod('goToPoint', locateParams);
        showStatus(
          `定位到: ${x}, ${y} (zoom: ${locateParams.zoom || 'auto'}, pitch: ${
            locateParams.pitch || 'auto'
          })`
        );
      }

      // 弹窗
      function showPopup() {
        callMapMethod('showPopup', [
          {
            x: 121.511590993,
            y: 31.14903134,
            content:
              "<div style='width:200px;height:80px;background: yellow;padding:10px;border-radius:4px;'><h3 style='margin:0 0 10px 0;'>示例弹窗</h3><button onclick='popupClick({id:1})' style='padding:5px 10px;background:#667eea;color:white;border:none;border-radius:4px;cursor:pointer;'>点击按钮</button></div>",
            id: 'info1',
          },
        ]);
        showStatus('弹窗已显示');
      }

      function closePopup() {
        callMapMethod('closePopup');
        showStatus('弹窗已关闭');
      }

      // 车位热力图开关
      function openParkingHeat() {
        const ok = callMapMethod('doOpenHeatLayer');
        if (ok !== false) {
          showStatus('已打开车位热力图', 'success');
        }
      }
      function closeParkingHeat() {
        const ok = callMapMethod('doCloseHeatLayer');
        if (ok !== false) {
          showStatus('已关闭车位热力图', 'success');
        }
      }

      // 弹窗点击回调
      function popupClick(data) {
        console.log('弹窗点击', data);
        showStatus('弹窗按钮被点击: ' + JSON.stringify(data));
      }

      // 工具函数
      function showStatus(message, type = 'info') {
        const status = document.getElementById('status');
        status.textContent = message;
        status.className = 'status show';

        // 3秒后自动隐藏
        setTimeout(() => {
          status.classList.remove('show');
        }, 3000);
      }

      function updateMapInfo(info) {
        document.getElementById('mapInfo').textContent = info;
      }

      // 初始化地图
      function initMap() {
        if (mapInitialized) {
          return;
        }

        if (!WAYZMap || !WAYZMap.initMap) {
          console.warn('WAYZMap 未准备好，等待...');
          setTimeout(initMap, 500);
          return;
        }

        try {
          console.log('开始初始化地图...');
          console.log('WAYZMap.initMap 类型:', typeof WAYZMap.initMap);

          // 根据源码：initMap(id, loadFunc, clickFunc, style, params)
          // 注意：根据 wayzmap.js 源码，第一个参数 id 是 iframe 的 id，不是地图容器的 id
          // wayzmap.js 内部使用 document.getElementById(iframeId) 来获取 iframe
          const initParams = {
            pitch: 45,
            center: [121.51139099377383, 31.1490313446652],
            zoom: 12,
          };

          // 根据文档示例和 wayzmap.js 源码：
          // wayzmap.js 内部会通过 postMessage 发送 id 到 iframe
          // iframe 内部的 wayzmap.html 应该有一个 id 为 "map" 的容器元素
          // 根据文档示例：WAYZMap.initMap("map", ...)
          const mapContainerId = 'map';
          console.log('调用 initMap，参数:', mapContainerId, initParams);
          console.log('注意：确保 iframe 内部的 wayzmap.html 有 id="map" 的容器元素');

          WAYZMap.initMap(
            mapContainerId, // iframe 内部地图容器的 id
            loadFunc,
            clickFunc,
            initParams, // style
            initParams // params
          );

          mapInitialized = true;
          console.log('地图初始化调用成功');

          // 注意：实际的加载完成需要等待 iframe 内部的回调
          // loadFunc 会在 iframe 内部发送 maploadCallback 消息时被调用
        } catch (e) {
          console.error('地图初始化失败:', e);
          console.error('错误堆栈:', e.stack);
          showStatus('地图初始化失败: ' + (e.message || e), 'error');
          updateMapInfo('初始化失败');

          const loadingEl = document.getElementById('mapLoading');
          if (loadingEl) {
            loadingEl.innerHTML =
              '地图初始化失败<br><small style="font-size: 12px;">' + (e.message || e) + '</small>';
            loadingEl.style.color = '#e74c3c';
          }
        }
      }

      // 将函数暴露到全局作用域，以便在 HTML 的 onclick 中使用
      window.zoomIn = zoomIn;
      window.zoomOut = zoomOut;
      window.getMapLevel = getMapLevel;
      window.getMapCenter = getMapCenter;
      window.measureLength = measureLength;
      window.measureSquare = measureSquare;
      window.clearDraw = clearDraw;
      // drawPoint 和 drawPointDirectly 函数已移除，如需使用请使用 drawPointByCoordinate

      window.undoLastPoint = undoLastPoint;
      window.drawPointByCoordinate = drawPointByCoordinate;
      window.clearDrawnPoints = clearDrawnPoints;
      window.drawPolygonSquare = drawPolygonSquare;
      window.drawPolygon = drawPolygon;
      window.drawPolygonCircle = drawPolygonCircle;
      window.drawPolygonByCoordinates = drawPolygonByCoordinates;
      window.drawPolygonFromLastManual = drawPolygonFromLastManual;
      window.clearLastManualPolygon = clearLastManualPolygon;
      window.clearLastInputPolygon = clearLastInputPolygon;
      window.autoDrawAllSegmentPolygons = autoDrawAllSegmentPolygons;
      window.removeLastBatchPolygons = removeLastBatchPolygons;
      window.drawLineByTwoCoordinates = drawLineByTwoCoordinates;
      window.computeDirectionalBaseByRatio = computeDirectionalBaseByRatio;
      window.calculateDirectionalOffsetPoint = calculateDirectionalOffsetPoint;
      window.calculateRectangleFourthPoint = calculateRectangleFourthPoint;
      window.clearLastUserPolyline = clearLastUserPolyline;
      window.setMode = setMode;
      window.setShapeMode = setShapeMode;
      window.performStaticQuery = performStaticQuery;
      window.drawAnnulus = drawAnnulus;
      window.drawAnnulusRadials = drawAnnulusRadials;
      window.drawAnnulusSegments = drawAnnulusSegments;
      window.updateAnnulusSegmentFill = updateAnnulusSegmentFill;
      window.removeLastAnnulus = removeLastAnnulus;
      window.updateLayerFillColor = updateLayerFillColor;
      window.startMeasureDistance = startMeasureDistance;
      window.toggleCommunity = toggleCommunity;
      window.toggleNeighborhood = toggleNeighborhood;
      window.toggleGrid = toggleGrid;
      window.addSamplePoints = addSamplePoints;
      window.flickerPoints = flickerPoints;
      window.closeFlicker = closeFlicker;
      window.highlightPoint = highlightPoint;
      window.closeHighlight = closeHighlight;
      window.queryStreetByXYHandler = queryStreetByXYHandler;
      window.queryAddressHandler = queryAddressHandler;

      window.goToPoint = goToPoint;
      window.goToPointWithState = goToPointWithState;
      window.showPopup = showPopup;
      window.closePopup = closePopup;
      window.popupClick = popupClick;
      window.viewChange = viewChange;
      window.autoDrawDefaultPolygon = autoDrawDefaultPolygon;
      window.updateLayerBorderColor = updateLayerBorderColor;
      window.removeLayerByInput = removeLayerByInput;
      // 同步填充透明度标签
      const __alphaRange = document.getElementById('polygonFillAlpha');
      const __alphaLabel = document.getElementById('polygonFillAlphaLabel');
      if (__alphaRange && __alphaLabel) {
        __alphaLabel.textContent = parseFloat(__alphaRange.value || '0.5').toFixed(2);
        __alphaRange.addEventListener('input', function () {
          __alphaLabel.textContent = parseFloat(__alphaRange.value || '0.5').toFixed(2);
        });
      }
    </script>
  </body>
</html>
