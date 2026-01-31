import request from '../utils/request';

export function login(data) {
  return request.post('/login', data, {
    headers: {
      'Content-Type': 'application/json',
      'x-skip-auth': true,
    },
    __skipAuth: true,
    withCredentials: false,
  });
}

export function getDashboardData(params) {
  return request.get('/parking/bigscreen/dashboard', { params });
}

export function getOverview(params) {
  return request.get('/parking/bigscreen/overview', { params });
}

export function getRealtime(params) {
  return request.get('/parking/bigscreen/realtime', { params });
}

export function getSpaceUsage(params) {
  return request.get('/parking/bigscreen/space-usage', { params });
}

export function getLotUsage(params) {
  return request.get('/parking/bigscreen/lot-usage', { params });
}

export function getAvgDuration(params) {
  return request.get('/parking/app/duration', { params });
}

export function getSpaceSummary(params) {
  return request.get('/parking/bigscreen/space-summary', { params });
}

export function getDeviceSummary(params) {
  return request.get('/parking/bigscreen/device-summary', { params });
}

export function getCamera(params){
  return request.get(' http://10.224.15.246:80/webadmin/api/public/v4/devices/org',{params})
}

//获取车位信息
export function getSpaceInfo(params){
  return request.get('/parking/parking_space/list',{params})
}

//获取监控设备列表
export function listMonitor(params){
  return request.get('/parking/parking_monitor/list',{params})
}

//获取停车场列表
export function getParkingLotList(params){
  return request.get('/parking/parking_lot/list',{params})
}

//获取停车场详情
export function getParkingLotDetail(lotId){
  if (!lotId) {
    return Promise.reject(new Error('缺少停车场ID参数'));
  }
  return request.get(`/parking/parking_lot/${lotId}`)
}

//获取停车区域详情
export function getParkingAreaDetail(params){
  // 后端期望 RESTful 风格：/parking/parking_area/{id}
  const id = params.id || params.areaId;
  if (!id) {
    return Promise.reject(new Error('缺少区域ID参数'));
  }
  return request.get(`/parking/parking_area/${id}`)
}

//获取停车区域列表
export function getParkingAreaList(params){
  return request.get('/parking/parking_area/list',{params})
}

//获取告警工单列表
export function getParkingEventList(params){
  return request.get('/parking/parking_event/list',{params})
}