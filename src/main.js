import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';
import { login } from './api/bigscreen';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';

async function bootstrap() {
  try {
    // 检查是否有 auth_token (SSO 已在 index.html 中处理并存储)
    const authToken = localStorage.getItem('auth_token');

    if (!authToken) {
      console.warn('未找到 auth_token,可能需要重新登录');

      // 可选:尝试使用 SSO_BACK_TOKEN 进行一次登录
      const ssoBackToken = localStorage.getItem('SSO_BACK_TOKEN');
      if (ssoBackToken) {
        console.log('尝试使用 SSO_BACK_TOKEN 进行登录');
        const res = await login({
          ssoToken: ssoBackToken,
        });

        if (res && res.token) {
          localStorage.setItem('auth_token', res.token);
          console.log('使用 SSO_BACK_TOKEN 登录成功');
        } else {
          console.warn('基于 SSO_BACK_TOKEN 登录失败:', res);
        }
      }
    } else {
      console.log('auth_token 已存在,跳过自动登录');
    }
  } catch (error) {
    console.error('自动登录失败:', error);
  }

  const app = createApp(App);
  app.use(router);
  app.use(ElementPlus);
  app.mount('#app');
}

bootstrap();
