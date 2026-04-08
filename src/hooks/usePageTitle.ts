import { ref, onUnmounted, onDeactivated } from 'vue'

// 全局单例状态，驱动顶层 AppBar 显示
const globalTitle = ref('')

/**
 * 页面标题管理钩子
 * 职责：允许页面组件动态设置全局 AppBar 的标题，并自动处理销毁/停用时的清理
 */
export function usePageTitle() {
  /** 设置全局标题 */
  const setPageTitle = (title: string) => {
    globalTitle.value = title
  }

  /** 自动清理逻辑：当使用该 Hook 的组件卸载或被 KeepAlive 停用时，重置标题 */
  const autoClear = () => {
    globalTitle.value = ''
  }

  onUnmounted(autoClear)
  onDeactivated(autoClear)

  return {
    pageTitle: globalTitle,
    setPageTitle
  }
}
