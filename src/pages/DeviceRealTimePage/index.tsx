/**
 * DeviceRealTimePage — 设备实时数据页
 *
 * 被复用于 4 条路由：
 *  - DataAcquisition           数据采集
 *  - IntelligentControl        智能远程控制（isControlMode=true，隐藏传感器区块）
 *  - WaterFertilizerIntegration 水肥一体化
 *  - SeedlingConditionMonitoring 苗情监测
 *
 * 布局层级：
 *  CommonAppBar（GlobalLayout 提供，fixed，高度 var(--app-bar-height)）
 *  └─ VarSticky → DeviceInfoCard（贴顶吸附）
 *  └─ 主内容区
 *     ├─ 无设备：引导空状态
 *     ├─ 传感器区块（控制模式下隐藏）
 *     └─ 继电器控制区块
 */
import { useLayoutOffsets } from '@/hooks/useLayoutOffsets'
import { useDeviceRealTime } from '@/hooks/useDeviceRealTime'
import { useDeviceStore } from '@/stores/device'
import ILucideMonitorSmartphone from '~icons/lucide/monitor-smartphone'
import DeviceInfoCard from './components/DeviceInfoCard'
import RealTimeSensorData from './components/RealTimeSensorData'
import RemoteRelayControl from './components/RemoteRelayControl'

export default defineComponent({
  name: 'DeviceRealTimePage',
  setup() {
    const route = useRoute()
    const deviceStore = useDeviceStore()

    /** IntelligentControl 路由为控制模式：隐藏传感器区块，仅展示继电器 */
    const isControlMode = computed(() => route.name === 'IntelligentControl')

    /** 60s 轮询实时数据 */
    const { sensorsWithData, relaysWithData, realTimeData, loading, fetchedAt } = useDeviceRealTime(
      {
        polling: true,
        interval: 60000,
      },
    )

    /** 是否已选中设备 */
    const hasDevice = computed(() => !!deviceStore.selectedDevice)

    /** VarSticky 只认数字，需用解析后的 px 值 */
    const { topOffsetPx } = useLayoutOffsets()

    return () => (
      <div class="min-h-full bg-slate-50 pb-6">
        {/* ① 设备信息卡：Sticky 吸顶紧贴 AppBar 下方 */}
        <VarSticky offsetTop={topOffsetPx.value}>
          <DeviceInfoCard
            refreshTime={realTimeData.value?.timestamp ?? null}
            fetchedAt={fetchedAt.value}
          />
        </VarSticky>

        {/* ② 主内容区 */}
        <div class="px-4 pt-5 pb-2 flex flex-col gap-7">
          {!hasDevice.value ? (
            /* 无设备：引导用户通过右上角 ⇄ 切换 */
            <NoDeviceState />
          ) : (
            <>
              {/* 传感器区块（控制模式下不渲染） */}
              {!isControlMode.value && (
                <RealTimeSensorData sensors={sensorsWithData.value} loading={loading.value} />
              )}

              {/* 继电器控制区块 */}
              <RemoteRelayControl relays={relaysWithData.value} loading={loading.value} />
            </>
          )}
        </div>

        {/* ③ 回到顶部 */}
        <VarBackTop target="#layout-main" duration={300} bottom={30} right={20} />
      </div>
    )
  },
})

// ─── 页面级内联子组件 ─────────────────────────────────────────────────────────

/**
 * NoDeviceState — 无设备选中时的引导占位
 * 提示用户通过 CommonAppBar 右上角的 ⇄ 按钮切换设备
 */
const NoDeviceState = defineComponent({
  name: 'NoDeviceState',
  setup() {
    return () => (
      <div class="flex flex-col items-center justify-center py-24 gap-6">
        <div class="w-20 h-20 rounded-3xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
          <ILucideMonitorSmartphone class="w-9 h-9 text-slate-300" />
        </div>
        <div class="text-center space-y-1.5">
          <p class="text-base font-black text-slate-700">暂无设备</p>
          <p class="text-sm text-slate-400 font-medium">请点击右上角 ⇄ 切换设备</p>
        </div>
      </div>
    )
  },
})
