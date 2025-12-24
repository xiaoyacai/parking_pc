import request from '../utils/request';
import { md5 } from '../utils/md5';
import { uuidv4 } from '../utils/uuid';

const WEATHER_URL = 'http://10.220.111.128:18001/api/v1/api/dashboard/remote/weather';
const WEATHER_DEV_PROXY_URL = '/weather-api/api/v1/api/dashboard/remote/weather';
const APP = 'ZHTC_20251120152453876';
const SECRET = '251120152454NE4AmOyGDvakR4YSavZp';

export function buildWeatherParams({ timestamp = Date.now(), token = uuidv4() } = {}) {
  const ts = String(timestamp);
  const t = String(token);
  const vcode = md5(ts + APP + t + SECRET);
  return { timestamp: ts, token: t, app: APP, secret: SECRET, vcode };
}

export function getRemoteWeather(paramsOverrides) {
  const params = buildWeatherParams(paramsOverrides);
  const url = import.meta.env.DEV ? WEATHER_DEV_PROXY_URL : WEATHER_URL;
  const baseURL = import.meta.env.DEV ? '' : undefined;
  return request.get(url, { params, __skipAuth: true, baseURL });
}
