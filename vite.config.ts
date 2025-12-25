import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // 核心改动：使用相对路径基准，确保在任何部署环境下都能找到资源
  base: './', 
  build: {
    // 确保打包输出目录与 Netlify 设置一致
    outDir: 'dist',
    // 建议开启，方便报错时定位问题
    sourcemap: false 
  }
})
