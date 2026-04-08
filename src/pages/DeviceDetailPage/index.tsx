import { defineComponent, computed, onMounted, ref } from 'vue'
import { useLayoutOffsets } from '@/hooks/useLayoutOffsets'
import { useDeviceStore } from '@/stores/device'
import { getDeviceTypesAllApi, type IDeviceTypeItem } from '@/api/auth/deviceTypes'
import { Cell, Sticky, ImagePreview, Chip } from '@varlet/ui'
import ILucideCpu from '~icons/lucide/cpu'
import ILucideFingerprint from '~icons/lucide/fingerprint'
import ILucideActivity from '~icons/lucide/activity'
import ILucideCalendar from '~icons/lucide/calendar'
import ILucideWifi from '~icons/lucide/wifi'
import ILucideSmartphone from '~icons/lucide/smartphone'
import ILucideClock from '~icons/lucide/clock'
import ILucideHash from '~icons/lucide/hash'
import ILucideLayers from '~icons/lucide/layers'
import ILucideZap from '~icons/lucide/zap'
import ILucideInfo from '~icons/lucide/info'

export default defineComponent({
  name: 'DeviceDetailPage',
  setup() {
    const deviceStore = useDeviceStore()
    const { topOffsetPx } = useLayoutOffsets()
    const device = computed(() => deviceStore.selectedDevice)
    const deviceTypes = ref<IDeviceTypeItem[]>([])

    const deviceTypeName = computed(() => {
      const type = device.value?.deviceType
      if (!type) return '--'
      const match = deviceTypes.value.find((t) => t.type === type)
      return match ? match.name : type
    })

    const formatDate = (ts?: number) => {
      if (!ts) return '--'
      const timestamp = ts < 10000000000 ? ts * 1000 : ts
      return new Date(timestamp).toLocaleString('zh-CN')
    }

    const handlePreview = (url?: string) => {
      if (!url) return
      ImagePreview(url)
    }

    onMounted(async () => {
      try {
        deviceTypes.value = await getDeviceTypesAllApi()
      } catch (err) {
        console.error('[DeviceDetailPage] Fetch device types failed:', err)
      }
    })

    return () => (
      <div class="min-h-full bg-slate-50 pb-6">
        {!device.value ? (
          <div class="p-10 text-center text-slate-400">未选择设备</div>
        ) : (
          <>
            {/* 1. 设备视觉卡片 - 沉浸式设计 */}
            <Sticky offset-top={topOffsetPx.value}>
              <div class="bg-white px-6 py-6 flex items-center gap-5 border-b border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.03)] relative overflow-hidden">
                {/* 装饰背景 */}
                <div class="absolute right-0 top-0 w-48 h-full bg-gradient-to-l from-blue-50/20 to-transparent"></div>
                <div
                  class="absolute -right-4 -bottom-4 w-24 h-24 opacity-[0.03] text-blue-600"
                  style="transform: rotate(-15deg)"
                >
                  <ILucideCpu class="w-full h-full" />
                </div>

                {/* 设备图标/封面 */}
                <div
                  class="relative flex-shrink-0"
                  onClick={() => handlePreview(device.value?.coverImage)}
                >
                  <div class="p-1 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner active:scale-95 transition-transform overflow-hidden w-[72px] h-[72px] flex items-center justify-center">
                    {device.value?.coverImage ? (
                      <img
                        src={device.value.coverImage}
                        class="w-full h-full object-cover rounded-xl border border-white"
                      />
                    ) : (
                      <ILucideCpu class="w-10 h-10 text-slate-300" />
                    )}
                  </div>
                </div>

                {/* 核心描述 */}
                <div class="flex-1 min-w-0 flex flex-col justify-center">
                  <div class="flex items-center gap-2 mb-1.5">
                    <h1 class="text-xl font-black text-slate-900 tracking-tight truncate">
                      {device.value.name || '未知终端'}
                    </h1>
                    <div
                      class={[
                        'w-2 h-2 rounded-full',
                        device.value.status === 'active'
                          ? 'bg-emerald-500 animate-pulse'
                          : 'bg-slate-300',
                      ]}
                    />
                  </div>

                  <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <div class="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <ILucideHash class="w-3 h-3" />
                      SN: {device.value.deviceNum}
                    </div>
                    <Chip
                      size="mini"
                      type={device.value.status === 'active' ? 'success' : 'default'}
                      class="px-1.5 font-black text-[9px] uppercase tracking-tighter"
                    >
                      {device.value.status === 'active' ? 'Online' : 'Offline'}
                    </Chip>
                  </div>
                </div>
              </div>
            </Sticky>

            {/* 2. 信息区块 */}
            <div class="p-4 space-y-4">
              {/* 基本规格 */}
              <div class="bg-white rounded-[24px] overflow-hidden shadow-sm border border-slate-100">
                <div class="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
                  <span class="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                    <ILucideInfo class="w-3.5 h-3.5" />
                    Device Specification
                  </span>
                </div>
                <Cell
                  title="设备类型"
                  description={deviceTypeName.value}
                  v-slots={{ icon: () => <ILucideLayers class="w-4 h-4 mr-3 text-indigo-500" /> }}
                />
                <Cell
                  title="MAC 地址"
                  description={device.value.macAddress || '--'}
                  v-slots={{ icon: () => <ILucideWifi class="w-4 h-4 mr-3 text-blue-500" /> }}
                />
                <Cell
                  title="SIM 卡号"
                  description={device.value.simCard || '--'}
                  v-slots={{
                    icon: () => <ILucideSmartphone class="w-4 h-4 mr-3 text-slate-400" />,
                  }}
                />
                <Cell
                  title="Modbus 地址"
                  description={String(device.value.address)}
                  v-slots={{
                    icon: () => <ILucideFingerprint class="w-4 h-4 mr-3 text-slate-400" />,
                  }}
                />
              </div>

              {/* 运行参数 */}
              <div class="bg-white rounded-[24px] overflow-hidden shadow-sm border border-slate-100">
                <div class="px-5 py-4 border-b border-slate-50">
                  <span class="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                    <ILucideActivity class="w-3.5 h-3.5" />
                    Runtime Parameters
                  </span>
                </div>
                <Cell
                  title="数据上报间隔"
                  description={`${device.value.readInterval || 0} 分钟`}
                  v-slots={{ icon: () => <ILucideClock class="w-4 h-4 mr-3 text-emerald-500" /> }}
                />
                <Cell
                  title="有效传感器"
                  description={`${deviceStore.effectiveSensors.length} 个`}
                  v-slots={{ icon: () => <ILucideZap class="w-4 h-4 mr-3 text-amber-500" /> }}
                />
                <Cell
                  title="有效控制通道"
                  description={`${deviceStore.effectiveRelays.length} 个`}
                  v-slots={{ icon: () => <ILucideActivity class="w-4 h-4 mr-3 text-blue-500" /> }}
                />
              </div>

              {/* 周期管理 */}
              <div class="bg-white rounded-[24px] overflow-hidden shadow-sm border border-slate-100">
                <div class="px-5 py-4 border-b border-slate-50">
                  <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <ILucideCalendar class="w-3.5 h-3.5" />
                    Lifecycle Management
                  </span>
                </div>
                <Cell
                  title="激活日期"
                  description={formatDate(device.value.createdAt)}
                  v-slots={{ icon: () => <ILucideCalendar class="w-4 h-4 mr-3 text-slate-400" /> }}
                />
                <Cell
                  title="最后通讯"
                  description={formatDate(device.value.updatedAt)}
                  v-slots={{ icon: () => <ILucideClock class="w-4 h-4 mr-3 text-slate-400" /> }}
                />
              </div>

              {/* 设备描述 */}
              {device.value.description && (
                <div class="bg-white rounded-[24px] p-6 shadow-sm border border-slate-100 relative overflow-hidden">
                  <div class="absolute right-0 top-0 w-1 h-full bg-blue-100 opacity-50"></div>
                  <h3 class="text-sm font-black text-slate-800 mb-3 flex items-center gap-2">
                    <span class="w-1.5 h-3.5 bg-blue-600 rounded-full"></span>
                    终端备注
                  </h3>
                  <p class="text-sm text-slate-500 leading-relaxed font-medium">
                    {device.value.description}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    )
  },
})
