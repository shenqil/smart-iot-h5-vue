import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

// 核心插件
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// 自动导入相关
import autoImport from 'unplugin-auto-import/vite'
import components from 'unplugin-vue-components/vite'
import { VarletImportResolver } from '@varlet/import-resolver'
import Icons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'

// 自定义抽离插件
import { cdnPlugin } from './plugins/vite-plugin-cdn'
import { versionPlugin } from './plugins/vite-plugin-version'

// CDN 模块配置（build 时走 CDN，dev 时走 node_modules）
const cdnModules = [
  { name: 'vue', var: 'Vue', path: 'dist/vue.runtime.global.prod.js' },
  { name: '@varlet/ui', var: 'Varlet', path: 'umd/varlet.js', css: 'lib/varlet.css' },
  {
    name: 'maplibre-gl',
    var: 'maplibregl',
    path: 'dist/maplibre-gl.js',
    css: 'dist/maplibre-gl.css',
  },
  { name: '@antv/f2', var: 'F2', path: 'dist/index.min.js' },
  { name: 'ezuikit-js', var: 'EZUIKit', path: 'ezuikit.js' },
]

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd())
  const isBuild = command === 'build'

  return {
    // 公共基础路径
    base: '/h5/',

    plugins: [
      // 1. 基础插件
      vue(),
      vueJsx(),
      // 仅在开发环境开启 DevTools
      !isBuild && vueDevTools(),
      tailwindcss(),

      // 2. 版本管理插件 (生产环境自动注入 meta 和生成 version.txt)
      versionPlugin(),

      // 3. CDN 自动处理 (Vite 8 / Rolldown 适配版)
      cdnPlugin({
        prodUrl: 'https://cdn.jsdelivr.net/npm/{name}@{version}/{path}',
        modules: cdnModules,
      }),

      // 4. 自动导入 API
      autoImport({
        include: [/\.[tj]sx?$/, /\.vue$/, /\.vue\?vue/],
        imports: ['vue', 'vue-router', 'pinia'],
        resolvers: [
          VarletImportResolver({
            autoImport: true,
            importStyle: false, // 已有 CDN CSS，关闭自动按需引入样式
          }),
        ],
        dts: 'auto-imports.d.ts',
      }),

      // 5. 自动导入组件
      components({
        include: [/\.vue$/, /\.vue\?vue/, /\.[tj]sx?$/],
        resolvers: [
          VarletImportResolver({
            importStyle: false, // 已有 CDN CSS，关闭自动按需引入样式
          }),
          IconsResolver({
            prefix: 'i',
            enabledCollections: ['lucide'],
          }),
        ],
        dts: 'components.d.ts',
      }),

      // 6. 图标插件
      Icons({
        autoInstall: true,
        compiler: 'vue3',
      }),
    ].filter(Boolean), // 过滤掉 false 值

    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },

    build: {
      target: 'esnext',
      outDir: 'dist',
      reportCompressedSize: false, // 关闭压缩大小报告以提速
      chunkSizeWarningLimit: 1000, // 适当调大警告阈值

      // 针对 Vite 8 (Rolldown) 的底层配置
      rolldownOptions: {
        output: {
          // 静态资源分块优化
          chunkFileNames: 'static/js/[name]-[hash].js',
          entryFileNames: 'static/js/[name]-[hash].js',
          assetFileNames: 'static/[ext]/[name]-[hash].[ext]',

          // 剩下的本地依赖分包逻辑
          manualChunks(id) {
            if (id.includes('node_modules')) {
              // 将常用工具库打入 vueuse chunk
              if (id.includes('@vueuse')) {
                return 'vueuse'
              }
              // 剩下的所有 node_modules 依赖打入 vendor
              return 'vendor'
            }
          },
        },
      },
    },

    server: {
      host: true, // 允许局域网访问
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_PROXY_TARGET || 'https://www.agentiot.online',
          changeOrigin: true,
          secure: true,
        },
        '/api-ezviz': {
          target: 'https://open.ys7.com/api/lapp',
          changeOrigin: true,
          secure: true,
          rewrite: (p: string) => p.replace(/^\/api-ezviz/, ''),
        },
      },
    },
  }
})
