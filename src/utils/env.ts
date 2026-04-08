/**
 * 环境判断工具
 */

interface Uni {
  postMessage: (options: { data: Record<string, unknown> }) => void
}

declare global {
  interface Window {
    __wxjs_environment?: string
    uni?: Uni
  }
}

/** 是否为小程序环境 (WeChat Mini Program via WebView) */
export function isMiniProgram(): boolean {
  const ua = navigator.userAgent.toLowerCase()
  const isWx = ua.indexOf('micromessenger') !== -1 && ua.indexOf('miniprogram') !== -1
  const isWxEnv = window.__wxjs_environment === 'miniprogram'

  return isWx || isWxEnv
}

/** 获取 uni 对象 (用于 H5 桥接到小程序) */
export function getUni(): Uni | undefined {
  return window.uni
}
