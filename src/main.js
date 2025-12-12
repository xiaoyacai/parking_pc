import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';
import { login } from './api/bigscreen';

async function bootstrap() {
  try {
    // 优先从本地获取 SSO 登录后写入的后端令牌
    const ssoBackToken = localStorage.getItem('SSO_BACK_TOKEN');

    if (!ssoBackToken) {
      console.warn('未在 localStorage 中找到 SSO_BACK_TOKEN，跳过自动登录');
    } else {
      // 约定：把 SSO_BACK_TOKEN 作为参数传给后端，由后端校验/换取真正的接口 token
      const res = await login({
        ssoToken: ssoBackToken,
      });

      if (res && res.token) {
        localStorage.setItem('auth_token', res.token);
      } else {
        console.warn('基于 SSO_BACK_TOKEN 登录成功但未返回 token:', res);
      }
    }
  } catch (error) {
    console.error('自动登录失败:', error);
  }

  const app = createApp(App);
  app.use(router);
  app.mount('#app');
}

bootstrap();
