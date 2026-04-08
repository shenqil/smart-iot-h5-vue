import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import type { Plugin, HtmlTagDescriptor } from 'vite'

// 创建 require 实例以加载 node_modules 中的 package.json
const _require = createRequire(import.meta.url)

/**
 * JS 保留字集合，用于在生成具名导出时进行过滤，防止语法错误
 */
const JS_RESERVED = new Set([
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'function',
  'if',
  'import',
  'in',
  'instanceof',
  'let',
  'new',
  'null',
  'return',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'typeof',
  'undefined',
  'var',
  'void',
  'while',
  'with',
  'yield',
])

export interface CdnModule {
  name: string // NPM 包名，如 'vue'
  var: string // 全局变量名，如 'Vue'
  path: string | string[] // CDN 的 JS 文件路径（相对路径或文件名）
  css?: string | string[] // CDN 的 CSS 文件路径
}

export interface CdnOptions {
  prodUrl: string // CDN 模板地址，例如: https://cdn.com/{name}@{version}/{path}
  modules: CdnModule[] // 模块配置列表
  enabled?: boolean // 是否启用插件，不传则默认仅在 build 模式启用
}

/**
 * 自定义 CDN 插件 - 适配 Vite 8 / Rolldown
 */
export function cdnPlugin(opts: CdnOptions): Plugin {
  let isBuild = false
  const exportsCache = new Map<string, string[]>()

  /**
   * 获取本地安装的 NPM 包版本号
   */
  const getVersion = (name: string): string => {
    try {
      const pkgPath = _require.resolve(`${name}/package.json`)
      return JSON.parse(readFileSync(pkgPath, 'utf-8')).version
    } catch (e) {
      console.warn(`[cdn-plugin] 未能找到 ${name} 的本地版本，将使用空字符串代替`)
      return ''
    }
  }

  /**
   * 根据模板生成最终的 CDN URL
   */
  const renderUrl = (name: string, version: string, path: string) =>
    opts.prodUrl
      .replace(/\{name\}/g, name)
      .replace(/\{version\}/g, version)
      .replace(/\{path\}/g, path)

  /**
   * 分析模块的导出成员，以便支持 import { xxx } from 'module' 的写法
   */
  const getExportNames = (name: string): string[] => {
    if (exportsCache.has(name)) return exportsCache.get(name)!
    let names: string[] = ['default'] // 默认导出是必须的
    try {
      // 尝试 require 模块以提取其导出的 key
      const mod = _require(name)
      if (mod && typeof mod === 'object') {
        const keys = Object.keys(mod).filter(
          (k) => k !== '__esModule' && /^[a-zA-Z_$][\w$]*$/.test(k) && !JS_RESERVED.has(k),
        )
        names = Array.from(new Set([...names, ...keys]))
      }
    } catch (e) {
      // 捕获 require 失败（纯 ESM 模块或浏览器库）
      console.log(`[cdn-plugin] 模块 ${name} 不支持 Node require 分析，仅提供 default 导出`)
    }
    exportsCache.set(name, names)
    return names
  }

  return {
    name: 'vite-plugin-cdn',
    enforce: 'pre', // 必须在解析模块前执行

    config(_, { command }) {
      isBuild = opts.enabled ?? command === 'build'
    },

    /**
     * Vite 钩子：解析 ID。将包名映射到虚拟模块 ID (\0cdn:xxx)
     */
    resolveId(id) {
      if (isBuild && opts.modules.some((m) => m.name === id)) {
        return {
          id: `\0cdn:${id}`,
          moduleSideEffects: false, // 标记为无副作用，有利于 tree-shaking
        }
      }
      return null
    },

    /**
     * Vite 钩子：加载模块。返回从全局变量代理的虚拟代码
     */
    load(id) {
      if (!id.startsWith('\0cdn:')) return null

      const name = id.slice(5) // 获取真实包名
      const mod = opts.modules.find((m) => m.name === name)!
      const allExports = getExportNames(name)

      // 生成如下代码示例：
      // const _m = window['Vue'];
      // export default _m;
      // export const ref = _m['ref'];
      const codeLines = [`const _m = window['${mod.var}'];`, `export default _m;`]

      allExports.forEach((key) => {
        if (key !== 'default') {
          codeLines.push(`export const ${key} = _m['${key}'];`)
        }
      })

      return codeLines.join('\n')
    },

    /**
     * Vite 钩子：转换 IndexHTML。注入 CDN 标签
     */
    transformIndexHtml(html) {
      if (!isBuild) return html

      const tags: HtmlTagDescriptor[] = []

      opts.modules.forEach((mod) => {
        const ver = getVersion(mod.name)

        // 注入 CSS 链接
        if (mod.css) {
          const cssList = Array.isArray(mod.css) ? mod.css : [mod.css]
          cssList.forEach((cssPath) => {
            tags.push({
              tag: 'link',
              attrs: { rel: 'stylesheet', href: renderUrl(mod.name, ver, cssPath) },
              injectTo: 'head-prepend', // 注入到 head 顶部
            })
          })
        }

        // 注入 JS 脚本
        const jsList = Array.isArray(mod.path) ? mod.path : [mod.path]
        jsList.forEach((jsPath) => {
          tags.push({
            tag: 'script',
            attrs: {
              src: renderUrl(mod.name, ver, jsPath),
              crossorigin: 'anonymous',
            },
            injectTo: 'head-prepend',
          })
        })
      })

      return tags
    },
  }
}
