import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  base: '/companion-survey/',
  server: {
    // 监听所有网卡，手机同 WiFi 下可用 Network 地址预览
    host: true,
    // HTTPS 必需 —— getUserMedia() 在非 HTTPS 下被浏览器安全策略拒绝
    // 自签名证书；首次用 http 打开会在控制台提示换 https 也行
    https: true,
    port: 5173,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
