import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: '圣甲虫宠检 · 宠物寄生虫检验助手',
        short_name: '圣甲虫宠检',
        description: '圣甲虫宠检：宠物医院寄生虫检验辅助——国内常见犬猫寄生虫检索、形态学图片初筛、规范用药与检验记录。',
        lang: 'zh-CN',
        theme_color: '#0a1f3c',
        background_color: '#f3f6fb',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: '图片辅助识别', short_name: '识图', url: './#/identify', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] },
          { name: '寄生虫图鉴', short_name: '图鉴', url: './#/atlas', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webp}'],
        globIgnores: ['**/logo.png'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
      devOptions: { enabled: false },
    }),
  ],
  server: {
    port: 5173,
    strictPort: false,
    watch: { ignored: ['**/scripts/**', '**/docs/**', '**/artifacts/**', '**/dist/**'] },
  },
  preview: { port: 4173 },
  build: { chunkSizeWarningLimit: 700 },
})
