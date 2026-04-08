import { ref, watch, onUnmounted, computed } from 'vue'
import { useDeviceStore } from '@/stores/device'
import {
  getDeviceRealTimeApi,
  type IDeviceRealTimeData,
  type IRelayData,
  type ISensorWithData,
  type IRelayWithData,
} from '@/api/auth/myDevices'

/**
 * 设备实时数据 Hook
 * 职责：根据当前选中的设备 SN 自动拉取实时数据，并与有效传感器/继电器列表进行映射。
 * 支持：自动轮询（可选）、手动刷新。
 */
export function useDeviceRealTime(options: { polling?: boolean; interval?: number } = {}) {
  const deviceStore = useDeviceStore()
  const realTimeData = ref<IDeviceRealTimeData | null>(null)
  const fetching = ref(false)
  /** 上次接口请求完成的时间戳（秒） */
  const fetchedAt = ref<number | null>(null)

  // 聚合 Loading 状态：设备上下文同步中 或 实时数据获取中
  const loading = computed(() => deviceStore.deviceLoading || fetching.value)

  const sensorsWithData = ref<ISensorWithData[]>([])
  const relaysWithData = ref<IRelayWithData[]>([])

  let timer: ReturnType<typeof setInterval> | null = null

  /** 同步与映射逻辑 */
  const syncMappedData = () => {
    const sensorData = realTimeData.value?.sensor_data || {}
    sensorsWithData.value = deviceStore.effectiveSensors.map((sensor) => {
      const key = `S-${sensor.channelNum}`
      const value = sensorData[key]
      return {
        ...sensor,
        currentValue: value !== undefined ? (value as number) : null,
      }
    })

    const relayDataMap = realTimeData.value?.relay_data || {}
    relaysWithData.value = deviceStore.effectiveRelays.map((relay) => {
      const key = String(relay.channelNum)
      const data: IRelayData | undefined = relayDataMap[key]
      return {
        ...relay,
        currentValue: data?.value ?? null,
        timestamp: data?.timestamp ?? null,
      }
    })
  }

  /** 手动获取数据 */
  const refresh = async () => {
    const deviceSN = deviceStore.selectedDevice?.deviceNum
    if (!deviceSN) {
      realTimeData.value = null
      return
    }

    fetching.value = true
    try {
      const data = await getDeviceRealTimeApi(String(deviceSN))
      realTimeData.value = data
      fetchedAt.value = Math.floor(Date.now() / 1000)
      syncMappedData()
    } catch (err) {
      console.error('[useDeviceRealTime] Fetch failed:', err)
    } finally {
      fetching.value = false
    }
  }

  /** 轮询控制 */
  const startPolling = () => {
    stopPolling()
    if (!options.polling) return
    timer = setInterval(refresh, options.interval || 60000)
  }

  const stopPolling = () => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  /** 监听基础数据变化，自动同步映射 */
  watch(
    [
      () => realTimeData.value,
      () => deviceStore.effectiveSensors,
      () => deviceStore.effectiveRelays,
    ],
    () => {
      syncMappedData()
    },
    { immediate: true },
  )

  /** 监听设备切换，自动刷新 */
  watch(
    () => deviceStore.selectedDevice?.deviceNum,
    (newSN) => {
      if (newSN) {
        refresh()
        startPolling()
      } else {
        realTimeData.value = null
        stopPolling()
      }
    },
    { immediate: true },
  )

  onUnmounted(stopPolling)

  return {
    realTimeData,
    sensorsWithData,
    relaysWithData,
    loading,
    fetchedAt,
    refresh,
  }
}
