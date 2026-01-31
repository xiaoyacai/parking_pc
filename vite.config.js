import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig(({ command, mode }) => {
  return {
    base: '/map/',
    plugins: [vue()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue', '.png', '.jpg', '.jpeg', '.gif', '.svg']
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      open: true,
      proxy: {
        // 将本地 /basemap-dongming/* 代理到远程 http://aimap.pudong.sh:5236
        // 这样浏览器始终访问 http://localhost:3000/basemap-dongming/wayzmap.js（同源），不会有 CORS 问题，
        // 但实际请求仍然转发到你说的远程服务器
        '/basemap-dongming': {
          target: 'http://10.220.111.128:18003',
          changeOrigin: true,
          secure: false,
        },
        '/api': {
          target: 'http://192.168.3.166:8835',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/api/, ''),
        },
        '/weather-api': {
          target: 'http://10.220.111.128:18001',
          changeOrigin: true,
          secure: false,
          rewrite: path => path.replace(/^\/weather-api/, ''),
        },
      },
    },
  };
});
