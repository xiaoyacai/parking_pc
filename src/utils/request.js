import axios from 'axios';

export const BASE_URL = import.meta.env.PROD ? '/prod-api' : '/api';

const service = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: false,
});

service.interceptors.request.use(
  config => {
    // 确保 headers 存在
    config.headers = config.headers || {};

    // 允许通过自定义标记跳过自动注入鉴权头
    const skipAuth = config.__skipAuth === true || config.headers['x-skip-auth'] === true;

    if (!skipAuth) {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        config.headers.token = token;
      }
    } else {
      // 避免把内部标记透传到服务端
      delete config.headers['x-skip-auth'];
    }

    return config;
  },
  error => Promise.reject(error)
);

service.interceptors.response.use(
  response => response.data,
  error => Promise.reject(error)
);

export default service;
