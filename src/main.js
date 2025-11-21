import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
import { login } from './api/bigscreen';

async function bootstrap() {
  try {
    localStorage.removeItem('auth_token');
    const res = await login({
      username: 'admin',
      password: 'admin123',
    });
    if (res && res.token) {
      localStorage.setItem('auth_token', res.token);
    } else {
      console.warn('登录成功但未返回 token:', res);
    }
  } catch (error) {
    console.error('自动登录失败:', error);
  }

  createApp(App).mount('#app');
}

bootstrap();
