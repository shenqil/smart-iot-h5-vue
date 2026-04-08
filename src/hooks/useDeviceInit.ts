import { watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDeviceStore } from '@/stores/device'

/**
 * 设备系统初始化 Hook
 * 职责：监听企业身份变化，驱动设备上下文（园区、天气等）的自动初始化。
 */
export function useDeviceInit() {
  const authStore = useAuthStore()
  const deviceStore = useDeviceStore()

  watch(
    () => authStore.currentCompanyId,
    (newCompanyId) => {
      if (newCompanyId) {
        // 当企业 ID 存在且变化时，驱动设备 Store 执行初始化逻辑（加载园区、天气等）
        deviceStore.initContext(newCompanyId)
      } else {
        // 若企业 ID 丢失（例如用户登出或无权限），立即重置设备上下文
        deviceStore.clearContext()
      }
    },
    { immediate: true },
  )
}
