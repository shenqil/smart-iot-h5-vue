import { defineComponent, ref, watch, onBeforeUnmount, computed } from 'vue'
import axios from 'axios'
import { useDeviceStore } from '@/stores/device'
import { getDeviceSensorComparisonApi, type ISensorComparisonResult } from '@/api/auth/myDevices'
import ComparisonFilter, { type IComparisonFilterState } from './ComparisonFilter'
import ComparisonChart from './ComparisonChart'

export default defineComponent({
  name: 'DataComparison',
  setup() {
    const deviceStore = useDeviceStore()

    // --- 筛选参数状态 ---
    const filter = ref<IComparisonFilterState>({
      channelNum: null,
      type: 'day',
      timestamp: Date.now() - 24 * 3600 * 1000, // 默认昨天
    })

    // --- UI 控制状态 ---
    const loading = ref(false)
    const comparisonResult = ref<ISensorComparisonResult | null>(null)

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
      const { channelNum, type, timestamp } = filter.value

      if (!deviceSN || channelNum === null) return

      if (abortController) abortController.abort()
      abortController = new AbortController()
      const currentController = abortController

      loading.value = true
      try {
        const res = await getDeviceSensorComparisonApi(
          {
            deviceSN: String(deviceSN),
            type,
            timestamp,
            columns: [`S-${channelNum}`],
          },
          { signal: currentController.signal },
        )

        if (abortController === currentController) {
          comparisonResult.value = {
            ...res,
            currentData: res.currentData ?? [],
            compareData: res.compareData ?? [],
          }
          loading.value = false
        }
      } catch (err) {
        if (axios.isCancel(err)) return
        if (abortController === currentController) {
          console.error('[DataComparison] Query failed:', err)
          loading.value = false
        }
      }
    }

    onBeforeUnmount(() => abortController?.abort())

    // 监听筛选条件变化
    watch(
      () => [filter.value.type, filter.value.timestamp, filter.value.channelNum],
      () => handleQuery(),
    )

    // 监听设备切换
    watch(
      () => deviceStore.selectedDevice?.deviceNum,
      (sn) => sn && handleQuery(),
    )

    // 初始化：监听有效传感器并选中第一个
    watch(
      () => deviceStore.effectiveSensors,
      (sensors) => {
        if (sensors && sensors.length > 0 && filter.value.channelNum === null) {
          filter.value.channelNum = sensors[0]?.channelNum ?? null
          // handleQuery 会由上面的 filter watch 自动触发
        }
      },
      { immediate: true },
    )

    return () => (
      <div class="flex flex-col bg-slate-50">
        <div class="relative select-none">
          <div class="py-3">
            <div class="bg-white pt-4 pb-1 shadow-sm border-y border-slate-100 relative overflow-hidden">
              <div class="px-4 flex items-center justify-between">
                <h3 class="text-[15px] font-medium text-slate-800 flex items-center gap-2">
                  <span class="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
                  <span class="text-indigo-600 font-bold">
                    {currentSensor.value?.displayName || ''}
                    {currentSensor.value?.unit && `（${currentSensor.value.unit}）`}
                  </span>
                </h3>
                {comparisonResult.value && (
                  <span class="text-xs text-slate-400">
                    {filter.value.type === 'day' ? '日环比' : '月环比'}
                  </span>
                )}
              </div>

              <div class="relative w-full">
                {loading.value && (
                  <div class="absolute inset-0 flex flex-col items-center justify-center bg-white/70 z-10 backdrop-blur-[1px]">
                    <var-loading type="circle" size="small" color="#6366f1" />
                    <span class="text-xs text-indigo-500 mt-2">正在对比数据...</span>
                  </div>
                )}

                {!loading.value &&
                (!comparisonResult.value ||
                  ((comparisonResult.value.currentData?.length ?? 0) === 0 &&
                    (comparisonResult.value.compareData?.length ?? 0) === 0)) ? (
                  <div class="h-[280px] flex flex-col items-center justify-center text-slate-400">
                    <div class="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                      <var-icon name="chart-areaspline" size="28" class="opacity-50" />
                    </div>
                    <span class="text-sm">暂无对比数据</span>
                  </div>
                ) : (
                  <div class="pl-1 pr-2">
                    <ComparisonChart
                      currentData={comparisonResult.value?.currentData || []}
                      compareData={comparisonResult.value?.compareData || []}
                      type={filter.value.type}
                      timestamp={filter.value.timestamp}
                      channelNum={filter.value.channelNum}
                      height="280px"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 底部筛选栏组件 */}
        <ComparisonFilter
          modelValue={filter.value}
          onUpdate:modelValue={(val) => {
            filter.value = val
          }}
          onChange={handleQuery}
        />
      </div>
    )
  },
})
