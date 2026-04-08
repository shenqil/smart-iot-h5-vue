/**
 * DeviceInfoCard — 设备信息吸顶卡片（纯内容组件）
 *
 * 设计：白底亮色系，顶部蓝紫渐变细条 + 渐变图标容器，与 AppBar 形成呼应但保持视觉区分。
 * 定位：Sticky 吸顶由父级 <VarSticky> 管理，本组件只负责内容渲染。
 */
import { useDeviceStore } from '@/stores/device'
import { getDeviceTypesAllApi, type IDeviceTypeItem } from '@/api/auth/deviceTypes'
import { formatTimestamp } from '@/utils/formatTime'
import ILucideCpu from '~icons/lucide/cpu'
import ILucideChevronRight from '~icons/lucide/chevron-right'
import ILucideArrowUpToLine from '~icons/lucide/arrow-up-to-line'
import ILucideRefreshCw from '~icons/lucide/refresh-cw'

export default defineComponent({
  name: 'DeviceInfoCard',
  props: {
    /** 设备数据上报时间戳（秒） */
    refreshTime: {
      type: Number as PropType<number | null>,
      default: null,
    },
    /** 接口请求完成时间戳（秒） */
    fetchedAt: {
      type: Number as PropType<number | null>,
      default: null,
    },
  },
  setup(props) {
    const router = useRouter()
    const deviceStore = useDeviceStore()

    const deviceTypes = ref<IDeviceTypeItem[]>([])
    const device = computed(() => deviceStore.selectedDevice)
    const isOnline = computed(() => device.value?.status === 'active')

    /** 从字典匹配设备类型名；未匹配时回退至 type 原始值 */
    const deviceTypeName = computed(() => {
      const type = device.value?.deviceType
      if (!type) return null
      return deviceTypes.value.find((t) => t.type === type)?.name ?? type
    })

    const formattedDataTime = computed(() => formatTimestamp(props.refreshTime))
    const formattedFetchTime = computed(() => formatTimestamp(props.fetchedAt))

    onMounted(async () => {
      try {
        deviceTypes.value = await getDeviceTypesAllApi()
      } catch (err) {
        console.error('[DeviceInfoCard] Fetch device types failed:', err)
      }
    })

    return () => (
      <div
        class={[
          'relative bg-white overflow-hidden select-none',
          'shadow-[0_2px_12px_rgba(0,0,0,0.07)]',
          device.value
            ? 'cursor-pointer transition-colors duration-100 active:bg-slate-50/60'
            : 'cursor-default',
        ]}
        onClick={() => device.value && router.push({ name: 'DeviceDetail' })}
      >
        {/* 顶部品牌渐变细条 */}
        <div class="absolute top-0 inset-x-0 h-[2.5px] bg-linear-to-r from-blue-500 via-indigo-500 to-blue-400" />

        {/* 右上角极淡蓝色光晕（增加层次感） */}
        <div class="absolute -top-16 -right-16 w-52 h-52 bg-blue-50 rounded-full blur-3xl opacity-70 pointer-events-none" />

        {/* 内容行 */}
        <div class="relative z-10 flex items-center gap-4 px-4 py-3.5">

          {/* 设备图标容器 + 在线状态徽章 */}
          <div class="relative shrink-0">
            {/* 图标：有设备时蓝紫渐变（带彩色阴影），无设备时素灰 */}
            <div
              class={[
                'w-12 h-12 rounded-2xl flex items-center justify-center',
                device.value
                  ? 'bg-linear-to-br from-blue-500 to-indigo-600 shadow-[0_4px_14px_rgba(99,102,241,0.38)]'
                  : 'bg-slate-100',
              ]}
            >
              <ILucideCpu class={['w-5 h-5', device.value ? 'text-white' : 'text-slate-300']} />
            </div>

            {/* 在线状态徽章：在线=翠绿光晕+ping，离线=浅灰 */}
            <div
              class={[
                'absolute -right-0.5 -bottom-0.5 w-3.5 h-3.5 rounded-full border-2 border-white',
                isOnline.value
                  ? 'bg-emerald-500 shadow-[0_0_7px_2px_rgba(16,185,129,0.50)]'
                  : 'bg-slate-300',
              ]}
            >
              {isOnline.value && (
                <div class="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-65" />
              )}
            </div>
          </div>

          {/* 文字信息区 */}
          <div class="flex-1 min-w-0">
            {device.value ? (
              <>
                {/* 第一行：设备名称 + 详情跳转 */}
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <h3 class="text-[15px] font-black text-slate-900 tracking-tight leading-tight truncate">
                    {device.value.name || '未命名设备'}
                  </h3>
                  <div class="shrink-0 flex items-center gap-0.5 px-2 py-[3px] rounded-full bg-slate-50 border border-slate-100">
                    <span class="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                      详情
                    </span>
                    <ILucideChevronRight class="w-2.5 h-2.5 text-slate-400" />
                  </div>
                </div>

                {/* 第二行：设备类型标签 + SN */}
                <div class="flex items-center gap-2 mb-1.5">
                  {deviceTypeName.value && (
                    <span class="text-[9px] font-black text-blue-600 bg-blue-50 border border-blue-100/80 px-1.5 py-[2px] rounded-md tracking-widest uppercase leading-none">
                      {deviceTypeName.value}
                    </span>
                  )}
                  <span class="text-[10px] text-slate-400 font-mono font-bold tracking-tight truncate">
                    SN · {device.value.deviceNum}
                  </span>
                </div>
              </>
            ) : (
              /* 无设备：引导用户切换 */
              <div class="mb-1.5">
                <p class="text-[15px] font-black text-slate-400 tracking-tight leading-tight mb-0.5">
                  未选择设备
                </p>
                <p class="text-[11px] text-slate-400 font-medium">请点击右上角 ⇄ 切换设备</p>
              </div>
            )}

            {/* 数据上报时间 & 刷新时间 */}
            <div class="flex items-center gap-2 text-[9px]">
              <div class="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-50">
                <ILucideArrowUpToLine class="w-2.5 h-2.5 text-blue-400 shrink-0" />
                <span class="font-mono text-slate-500">{formattedDataTime.value}</span>
              </div>
              <div class="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-50">
                <ILucideRefreshCw class="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                <span class="font-mono text-slate-500">{formattedFetchTime.value}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 底部渐变分割线 */}
        <div class="absolute bottom-0 inset-x-0 h-px bg-linear-to-r from-transparent via-slate-200 to-transparent" />
      </div>
    )
  },
})
