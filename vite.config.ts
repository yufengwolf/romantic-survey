import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    // 监听所有网卡，手机同 WiFi 下可用 Network 地址预览
    host: true,
    // dev 环境跑 HTTP 稳定；localhost 是浏览器"可信上下文"，PC 端摄像头不需要 HTTPS
    // 手机端 LAN 访问时 getUserMedia 会被拒绝，这时候手动复制粘贴 offer/answer 码就好
    // 生产部署（Cloudflare Pages / Netlify）自带 HTTPS，扫码自然能用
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
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined

          if (
            id.includes('recharts') ||
            id.includes('d3-') ||
            id.includes('victory-vendor')
          ) {
            return 'charts'
          }
          if (
            id.includes('framer-motion') ||
            id.includes('motion-dom') ||
            id.includes('motion-utils')
          ) {
            return 'motion'
          }
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
            return 'react'
          }
          if (id.includes('qrcode') || id.includes('html-to-image')) {
            return 'share'
          }
          return 'vendor'
        },
      },
    },
  },
})
