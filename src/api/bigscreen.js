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
