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
  error => {
    // 处理 token 失效的情况
    if (error.response) {
      const status = error.response.status;
      const code = error.response.data?.code;
      const message = error.response.data?.message || error.response.data?.msg || '';

      // 只在明确的认证失败情况下才跳转登录
      // 401: 未授权
      // code 401/403: 后端自定义的认证失败状态码
      const isAuthError = status === 401 || status === 403 || code === 401 || code === 403;

      if (isAuthError) {
        console.warn('[Auth] Token 失效,需要重新登录:', status, code, message);

        // 避免重复触发（使用标记防止多个请求同时触发）
        if (!window.__AUTH_REDIRECTING__) {
          window.__AUTH_REDIRECTING__ = true;

          // 清除本地存储的 token
          localStorage.removeItem('auth_token');
          localStorage.removeItem('Admin-Token');
          localStorage.removeItem('SSO_BACK_TOKEN');

          // 显示提示
          alert('登录已失效或链接已过期,请重新登录(token 为空或已过期)');

          // 跳转到 404 页面或父系统登录页
          window.location.replace('/map/404.html');
        }
      }
    }

    return Promise.reject(error);
  }
);

export default service;
