### 引用方法

```html
<iframe
  id="myiframe"
  src="http://10.242.181.248:5236/basemap-dongming/wayzmap.html"
></iframe>
```

```js
import * as WAYZMap from "./wayzmap.js";
import * as WAYZMap from "http://10.242.181.248:5236/basemap-dongming/wayzmap.js";
// 添加地图监听
window.addEventListener(
  "message",
  function (e) {
    var data = e.data;
    switch (data.method) {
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
        console.log("mouse move data", data);
        break;
      }
      case "doPopupClickReturn": {
        console.log("自定义信息窗", data);
        break;
      }
      case "openbufferSet":
        {
          const set = document.getElementById("bufferSet");
          set.style.display = "block";
        }
        break;
      case "changeBufferDis": {
        let dis = data.data;
        if (dis >= 1000) {
          changeUnit("KM");
          dis = (dis / 1000).toFixed(1);
        } else {
          changeUnit("M");
          dis = Math.round(dis);
        }
        const slider = document.getElementById("disSlider");
        slider.value = dis;

        let input = document.getElementById("bufferDistance");
        let text = dis;
        input.placeholder = text;
        break;
      }
      case "closeBufferSet": {
        closeBufferSet();
        break;
      }
      case "pixelToxyCallback": {
        test = data;
        console.log("屏幕像素转坐标", data);
        break;
      }
      case "xyToPixelCallback": {
        console.log("坐标转屏幕像素", data);
        break;
      }
      case "mapZoomCallback": {
        // console.log("地图缩放事件回调", data)
        break;
      }
      case "mapDrawDoneCallback": {
        console.log("绘制完成", data.data);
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
  console.log(
    new Date(),
    "🚀 ~ clickFunc ~ layers, clickData:",
    layers,
    clickData
  );
}
```

### 初始化地图

```js
WAYZMap.initMap("map", loadFunc, clickFunc, {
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

- `symbolType`：可选，默认圆点，可选`picture`，图片
- `picUrl`：可选，图片路径
- `picSize`：可选，图片比例大小

```js
WAYZMap.addPointsToMap({
  layerId: "ScatterPoint",
  points: [
    {
      pointId: "31011580001181029002",
      pointX: "121.51846111044802",
      pointY: "31.140640944237617",
      attributes: {
        DATAID: "31011580001181029002",
        DATANAME: "新城西门2HG",
        CODE: "SPL",
      },
    },
    {
      pointId: "31011580001180010002",
      pointX: "121.51846111044802",
      pointY: "31.140640944237617",
      attributes: {
        DATAID: "31011580001180010002",
        DATANAME: "万达停车场HG",
        CODE: "SPL",
      },
    },
  ],
  symbolStyle: {
    // 选择圆点或图片
    // "color": "rgba(255,255,255,1)",
    // "size": "5",
    symbolType: "picture",
    picUrl: "./icon/blue-point.png",
    picSize: 0.2,
  },
  flickerColor: "pink",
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
  layerId: "line2",
  isGoLocate: true,
  legendVisible: true,
  popupEnabled: true,
  polylines: [
    {
      lineId: "L2",
      name: "test2",
      paths: [
        [121.5236878598198, 31.143721572580404],
        [121.5236878598198, 31.143721572580408],
      ],
      symbolStyle: {
        lineColor: "green",
        lineWidth: "6",
      },
    },
  ],
  labelName: "name",
  fontSize: 20,
  textColor: "yellow",
});
```

### 添加面

```js
WAYZMap.addPolygonToMap({
  layerId: "layer11", // 必须
  isGoLocate: true,
  legendVisible: false,
  popupEnabled: false,
  geometrys: [
    {
      lineId: "L1",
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
  labelName: "qwer",
  textColor: "#ffffff",
  textSize: 22,
  symbolStyle: {
    "line-color": "#FF0000",
    "fill-color": "#FF0000",
    "fill-opacity": 0.5,
    "line-width": "1px",
    "text-size": 12,
    textColor: "#ffffff",
  },
});
```

### 删除面

```js
WAYZMap.removeLayerById("layer11");
```

### 闪烁已撒的点

```js
WAYZMap.pointFlicker(["31011580001181028011"], true);
```

### 关闭闪烁已撒的点

```js
WAYZMap.closePointFlicker();
```

### 高亮已撒的点

```js
WAYZMap.pointHighLight("31011580001181029002", true, 1.5);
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
  x: "119.3356447",
  y: "30.200218",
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
    id: "info1",
  },
  {
    x: 121.511390993,
    y: 31.14903134,
    content:
      "<div style='width:100px;height:50px;background: red'><button onclick='popupClick({id:0})'>ss</button></div>",
    id: "info2",
  },
]);
```

### 关闭自定义弹窗

```js
WAYZMap.closePopup();
```
