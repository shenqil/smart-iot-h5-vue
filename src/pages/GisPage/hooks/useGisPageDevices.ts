/**
 * GIS 页设备数据层
 *
 * - `deviceBySn`（Map）与 `devices`（数组）同步维护；统一用 `addDevicesIfAbsent`（单条传 `[d]`，分页传整页 `records`）：
 *   先过滤已存在的 `deviceNum`，再一次性 `push` 并 `triggerRef`（`shallowRef`）。
 * - 切换园区：中止请求、清空 Map、清空选中，再重新拉取。
 * - 内部 `isPageActive`（keep-alive）：未激活时不发请求，激活后继续分页。
 * - 选中：`setSelectedDevice` 仅接受设备或 `null`；按 SN 用 `setSelectedDeviceBySN`。
 */

import type { Ref, ShallowRef } from 'vue'
import {
  ref,
  shallowRef,
  triggerRef,
  watch,
  onMounted,
  onActivated,
  onDeactivated,
  onUnmounted,
} from 'vue'
import { useDeviceStore } from '@/stores/device'
import { getMyDevicesApi, type IMyDeviceRecord } from '@/api/auth/myDevices'

// ---------------------------------------------------------------------------
// 拉取节奏（可按产品调优）
// ---------------------------------------------------------------------------

const PAGE_SIZE = 20
const INTERVAL_MS = 1500

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * 页面未激活时挂起分页循环，激活后通过 promise resolve 继续。
 * dispose：组件卸载或世代切换时取消 watch，避免泄漏。
 */
function waitUntilPageActive(isPageActive: { value: boolean }): {
  promise: Promise<void>
  dispose: () => void
} {
  if (isPageActive.value) {
    return { promise: Promise.resolve(), dispose: () => {} }
  }
  let dispose = () => {}
  const promise = new Promise<void>((resolve) => {
    const stop = watch(
      () => isPageActive.value,
      (active) => {
        if (active) {
          stop()
          resolve()
        }
      },
      { flush: 'sync' },
    )
    dispose = stop
  })
  return { promise, dispose }
}

/** 将路由/表单等处的 SN 规范为 deviceNum（number），非法则 null */
function parseDeviceSn(sn: string | number): number | null {
  const num = typeof sn === 'string' ? Number(String(sn).trim()) : sn
  return Number.isFinite(num) ? num : null
}

// ---------------------------------------------------------------------------
// 对外类型
// ---------------------------------------------------------------------------

export interface UseGisPageDevicesReturn {
  devices: ShallowRef<IMyDeviceRecord[]>
  loading: Ref<boolean>
  selectedDevice: ShallowRef<IMyDeviceRecord | null>
  setSelectedDevice: (target: IMyDeviceRecord | null) => void
  /** 仅当列表中已有该 deviceNum 时选中；不存在则保持当前选中不变 */
  setSelectedDeviceBySN: (sn: string | number) => void
}

export function useGisPageDevices(): UseGisPageDevicesReturn {
  const deviceStore = useDeviceStore()

  /** deviceNum -> 记录；与 `devices` 由 `addDevicesIfAbsent` 一并维护 */
  const deviceBySn = new Map<number, IMyDeviceRecord>()
  const devices = shallowRef<IMyDeviceRecord[]>([])
  const selectedDevice = shallowRef<IMyDeviceRecord | null>(null)

  const isPageActive = ref(false)
  const loading = ref(false)

  /** 递增世代：园区切换 / 卸载时使进行中的 fetchAll 整段失效 */
  let generation = 0
  let abortCtrl: AbortController | null = null
  let disposeWaitActive: (() => void) | null = null

  /**
   * 批量新增：先过滤掉 `deviceBySn` 已存在的项，再统一写入 Map、`push` 到 `devices`，最后 `triggerRef` 一次。
   */
  const addDevicesIfAbsent = (records: readonly IMyDeviceRecord[]) => {
    const toAdd = records.filter((d) => !deviceBySn.has(d.deviceNum))
    if (toAdd.length === 0) return
    for (const d of toAdd) {
      deviceBySn.set(d.deviceNum, d)
    }
    devices.value.push(...toAdd)
    triggerRef(devices)
  }

  /**
   * 设置选中（仅设备对象或清空；按 SN 请用 `setSelectedDeviceBySN`）：
   * - `null`：清空选中
   * - 对象：Map 已有则选中 Map 内引用；否则先合入再选中
   */
  const setSelectedDevice = (target: IMyDeviceRecord | null) => {
    if (target === null) {
      selectedDevice.value = null
      return
    }

    const num = target.deviceNum
    if (deviceBySn.has(num)) {
      selectedDevice.value = deviceBySn.get(num) ?? null
      return
    }

    addDevicesIfAbsent([target])
    selectedDevice.value = deviceBySn.get(num) ?? target
  }

  /** 仅列表已加载该 SN 时更新选中，避免误清空当前选中 */
  const setSelectedDeviceBySN = (sn: string | number) => {
    const num = parseDeviceSn(sn)
    if (num === null) return
    const d = deviceBySn.get(num)
    if (d !== undefined) {
      selectedDevice.value = d
    }
  }

  const resetLocalStateForNewSite = () => {
    deviceBySn.clear()
    devices.value = []
    selectedDevice.value = null
  }

  /**
   * 按园区 code 分页拉全量设备；失败则间隔重试。
   * 依赖 `generation === gen` 与 AbortSignal 保证旧任务可安全丢弃。
   */
  const fetchAllPagesForSite = async (gen: number) => {
    const siteCode = deviceStore.selectedSite?.code
    if (!siteCode) {
      loading.value = false
      return
    }

    loading.value = true
    let fetchedCount = 0
    let page = 1

    while (generation === gen) {
      const { promise, dispose } = waitUntilPageActive(isPageActive)
      disposeWaitActive = dispose
      await promise
      disposeWaitActive = null
      if (generation !== gen) return

      abortCtrl?.abort()
      abortCtrl = new AbortController()

      const res = await getMyDevicesApi(
        { siteCode: [siteCode], pageNumber: page, pageSize: PAGE_SIZE },
        { signal: abortCtrl.signal },
      ).catch(() => null)

      if (generation !== gen) return

      if (!res) {
        await sleep(INTERVAL_MS)
        continue
      }

      const { records } = res
      if (records.length === 0) break

      fetchedCount += records.length
      addDevicesIfAbsent(records)

      if (fetchedCount >= res.totalCount) break
      page++
      await sleep(INTERVAL_MS)
    }

    if (generation === gen) {
      loading.value = false
    }
  }

  const startFetch = () => {
    abortCtrl?.abort()
    fetchAllPagesForSite(++generation)
  }

  const abortFetchAndBumpGeneration = () => {
    generation += 1
    abortCtrl?.abort()
    abortCtrl = null
    disposeWaitActive?.()
    disposeWaitActive = null
  }

  onMounted(() => {
    isPageActive.value = true
  })
  onActivated(() => {
    isPageActive.value = true
  })
  onDeactivated(() => {
    isPageActive.value = false
  })
  onUnmounted(() => {
    isPageActive.value = false
    abortFetchAndBumpGeneration()
  })

  watch(
    () => deviceStore.selectedSite?.code,
    () => {
      abortFetchAndBumpGeneration()
      resetLocalStateForNewSite()
      startFetch()
    },
    { immediate: true },
  )

  return {
    devices,
    loading,
    selectedDevice,
    setSelectedDevice,
    setSelectedDeviceBySN,
  }
}
