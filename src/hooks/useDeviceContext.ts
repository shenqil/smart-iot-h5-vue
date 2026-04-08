import { onUnmounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import { useDeviceStore } from '@/stores/device'
import { getMyDevicesApi, type IMyDeviceRecord } from '@/api/auth/myDevices'
import { getCachedDeviceNameByTypes, setCachedDeviceNameByTypes } from '@/utils/deviceCache'

/**
 * 自动化设备上下文管理 Hook (架构师优化版)
 *
 * 核心逻辑：
 * 1. 自动从当前路由 Meta 中提取 menuTypes。
 * 2. 监听园区(Site)和业务类型(menuTypes)的双重变化。
 * 3. 实现跨页面的设备状态自动还原与缓存。
 */
export function useDeviceContext() {
  const route = useRoute()
  const deviceStore = useDeviceStore()
  let abortController: AbortController | null = null

  // 1. 响应式提取当前业务允许的设备类型
  const allowedTypes = computed(() => (route.meta.menuTypes as string[]) || [])

  /** [策略层] 解析目标设备 */
  async function resolveTargetDevice(
    siteCode: string,
    types: string[],
    signal: AbortSignal,
  ): Promise<IMyDeviceRecord | null> {
    const cachedName = getCachedDeviceNameByTypes(siteCode, types)

    // 1. 优先尝试从该业务模块的缓存中恢复
    if (cachedName) {
      try {
        const res = await getMyDevicesApi(
          {
            siteCode: [siteCode],
            deviceName: cachedName,
            deviceType: types.length ? types : undefined,
            pageNumber: 1,
            pageSize: 1,
          },
          { signal },
        )

        const match = res.records?.find((d) => d.name === cachedName)
        if (match) return match
      } catch (err) {
        if (axios.isCancel(err)) throw err
        // 缓存获取失败，继续执行兜底策略
      }
    }

    // 2. 兜底策略：加载当前业务模块下的第一个可用设备
    const res = await getMyDevicesApi(
      {
        siteCode: [siteCode],
        deviceType: types.length ? types : undefined,
        pageNumber: 1,
        pageSize: 1,
      },
      { signal },
    )

    return res.records?.[0] || null
  }

  /** [控制层] 执行上下文同步 */
  const syncContext = async () => {
    const siteCode = deviceStore.selectedSite?.code
    const types = allowedTypes.value

    if (!siteCode || !types || types.length === 0) return

    // 竞态处理：取消之前的同步任务
    abortController?.abort()
    abortController = new AbortController()
    const { signal } = abortController

    deviceStore.deviceLoading = true

    try {
      const device = await resolveTargetDevice(siteCode, types, signal)

      if (!signal.aborted) {
        deviceStore.changeDevice(device)
        if (device) {
          setCachedDeviceNameByTypes(siteCode, types, device.name || null)
        }
      }
    } catch (err: unknown) {
      if (axios.isCancel(err)) return

      console.error('[DeviceContext] Sync failed:', err)
      deviceStore.changeDevice(null)
    } finally {
      if (!signal.aborted) {
        deviceStore.deviceLoading = false
      }
    }
  }

  // 2. 精确监听核心依赖变化：使用 JSON 序列化进行深度比较以防止 menuTypes 引用变化导致的冗余同步
  watch(
    [() => deviceStore.selectedSite?.code, () => JSON.stringify(allowedTypes.value)],
    ([newSite, newTypesStr], [oldSite, oldTypesStr]) => {
      if (newSite !== oldSite || newTypesStr !== oldTypesStr) {
        syncContext()
      }
    },
    { immediate: true },
  )

  onUnmounted(() => abortController?.abort())

  return { syncContext }
}
