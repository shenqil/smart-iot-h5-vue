import { defineComponent, ref, watch, onBeforeUnmount, computed } from 'vue'
import axios from 'axios'
import { useDeviceStore } from '@/stores/device'
import { getDeviceSensorHistoryApi, type ISensorHistoryRecord } from '@/api/auth/myDevices'
import FilterBar, { type IFilterState } from './FilterBar'
import SensorHistoryChart from './SensorHistoryChart'

export default defineComponent({
  name: 'HistoricalData',
  setup() {
    const deviceStore = useDeviceStore()

    // --- 筛选参数状态 ---
    const filter = ref<IFilterState>({
      channelNum: null,
      interval: 60,
      startTime: Math.floor(Date.now() / 1000) - 24 * 3600,
      endTime: Math.floor(Date.now() / 1000),
    })

    // --- UI 控制状态 ---
    const loading = ref(false)
    const historyData = ref<ISensorHistoryRecord[]>([])
    const hasSearched = ref(false)

    // --- 计算属性 ---
    const currentSensor = computed(() => {
      if (filter.value.channelNum === null) return null
      return (
        deviceStore.effectiveSensors.find((s) => s.channelNum === filter.value.channelNum) || null
      )
    })

    // --- 请求控制器 ---
    let abortController: AbortController | null = null

    const handleQuery = async () => {
      const deviceSN = deviceStore.selectedDevice?.deviceNum
      const channelNum = filter.value.channelNum

      if (!deviceSN || channelNum === null) return

      // 如果有正在进行的请求，则取消
      if (abortController) {
        abortController.abort()
      }
      abortController = new AbortController()
      const currentController = abortController

      loading.value = true
      hasSearched.value = true
      try {
        const res = await getDeviceSensorHistoryApi(
          {
            deviceSN: String(deviceSN),
            startTime: filter.value.startTime,
            endTime: filter.value.endTime,
            interval: filter.value.interval,
            columns: [`S-${channelNum}`],
          },
          { signal: currentController.signal },
        )

        // 只有当前请求依然是最新请求时才更新数据和状态
        if (abortController === currentController) {
          historyData.value = res ?? []
          loading.value = false
        }
      } catch (err) {
        if (axios.isCancel(err)) {
          return
        }
        if (abortController === currentController) {
          console.error('[HistoricalData] Query failed:', err)
          loading.value = false
        }
      }
    }

    onBeforeUnmount(() => {
      if (abortController) {
        abortController.abort()
      }
    })

    // 初始化传感器
    watch(
      () => deviceStore.effectiveSensors,
      (sensors) => {
        if (sensors && sensors.length > 0 && filter.value.channelNum === null) {
          filter.value.channelNum = sensors[0]?.channelNum ?? null
          handleQuery()
        }
      },
      { immediate: true },
    )

    // 监听设备切换
    watch(
      () => deviceStore.selectedDevice?.deviceNum,
      (sn) => {
        if (sn) handleQuery()
      },
    )

    return () => {
      return (
        <div class="flex flex-col bg-slate-50">
          <div class="relative select-none">
            <div class="py-3">
              {/* 可视化图表卡片 - 真正左右通栏与标题美化 */}
              <div class="bg-white pt-4 pb-1 shadow-sm border-y border-slate-100 relative overflow-hidden">
                {/* 标题区 */}
                <div class="px-4 flex items-center justify-between mb-4">
                  <h3 class="text-[15px] font-medium text-slate-800 flex items-center gap-2">
                    <span class="w-1 h-3.5 bg-blue-500 rounded-full"></span>
                    <span class="text-blue-600 font-bold">
                      {currentSensor.value?.displayName || ''}
                      {currentSensor.value?.unit && `（${currentSensor.value.unit}）`}
                    </span>
                  </h3>
                  {historyData.value.length > 0 && (
                    <span class="text-xs text-slate-400">共 {historyData.value.length} 条数据</span>
                  )}
                </div>

                {/* 图表展示区 - 移除水平内边距让图表通栏 */}
                <div class="relative w-full">
                  {loading.value && (
                    <div class="absolute inset-0 flex flex-col items-center justify-center bg-white/70 z-10 backdrop-blur-[1px]">
                      <var-loading type="circle" size="small" color="#2563eb" />
                      <span class="text-xs text-blue-500 mt-2">正在加载数据...</span>
                    </div>
                  )}

                  {!loading.value && historyData.value.length === 0 ? (
                    <div class="h-[280px] flex flex-col items-center justify-center text-slate-400">
                      <div class="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                        <var-icon name="chart-line-variant" size="28" class="opacity-50" />
                      </div>
                      <span class="text-sm">暂无历史数据，请调整筛选条件</span>
                    </div>
                  ) : (
                    <SensorHistoryChart
                      data={historyData.value}
                      channelNum={filter.value.channelNum}
                      height="280px"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          <FilterBar
            modelValue={filter.value}
            onUpdate:modelValue={(val) => {
              filter.value = val
            }}
            onChange={handleQuery}
          />
        </div>
      )
    }
  },
})
