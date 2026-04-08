import { writeFileSync } from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

/**
 * 版本信息生成插件
 */
export function versionPlugin(): Plugin {
  // 生成当前构建的时间戳
  const buildTimestamp = Date.now().toString()
  let outDir = 'dist'

  return {
    name: 'vite-plugin-version',
    apply: 'build', // 明确指定仅在生产构建阶段生效

    /**
     * 获取最终确定的构建配置（如输出目录）
     */
    configResolved(config) {
      outDir = config.build.outDir || 'dist'
    },

    /**
     * 在 HTML 中注入版本元信息
     */
    transformIndexHtml(html) {
      // 匹配 </head> 并在其上方插入 meta 标签
      return html.replace(
        '</head>',
        `  <meta name="app-version" content="${buildTimestamp}">\n  </head>`,
      )
    },

    /**
     * 构建结束后的钩子：生成 version.txt 文件
     */
    closeBundle() {
      // 确定文件的完整物理路径
      const filePath = path.resolve(process.cwd(), outDir, 'version.txt')

      try {
        writeFileSync(filePath, buildTimestamp, 'utf-8')
        console.log(`\x1b[32m\n✓ Version file [version.txt] generated in ${outDir}/\x1b[0m`)
      } catch (err) {
        console.error('\x1b[31m\n✗ Failed to generate version file:\x1b[0m', err)
      }
    },
  }
}
