/** 独立局域网网页构建：复用 Vue 与主题资源，不包含 Electron preload、桌面组合根或开发服务器代理。 */
import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  root: resolve('src/lan-web'),
  base: '/',
  plugins: [vue(), tailwindcss()],
  build: {
    outDir: resolve('out/lan-web'),
    emptyOutDir: true,
    rollupOptions: { input: resolve('src/lan-web/index.html') }
  }
})
