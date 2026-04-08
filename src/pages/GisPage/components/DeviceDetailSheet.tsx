import {
  getDeviceRealTimeApi,
  relaySwitchApi,
  type IMyDeviceRecord,
  type IDeviceRealTimeData,
  type ISensorWithData,
  type IRelayWithData,
} from '@/api/auth/myDevices'
import { useAuthStore } from '@/stores/auth'
import { formatTimestamp } from '@/utils/formatTime'
import { getDeviceTypeIcon, isDeviceOnline } from '@/utils/deviceIcon'
import { Snackbar } from '@varlet/ui'
import ILucideZap from '~icons/lucide/zap'
import ILucideZapOff from '~icons/lucide/zap-off'
import ILucideClock from '~icons/lucide/clock'
import ILucideArrowUpToLine from '~icons/lucide/arrow-up-to-line'
import SpinRefreshButton from '@/components/SpinRefreshButton'

export default defineComponent({
  name: 'DeviceDetailSheet',
  props: { device: { type: Object as PropType<IMyDeviceRecord>, required: true } },
  emits: ['close'],
  setup(props, { emit }) {
    const authStore = useAuthStore()
    const Icon = getDeviceTypeIcon(props.device.deviceType)
    const realTimeData = ref<IDeviceRealTimeData | null>(null)
    const loading = ref(false)
    const fetchedAt = ref<number | null>(null)

    const sensors = computed(() => props.device.sensors?.filter((s) => !!s.standardId) ?? [])
    const relays = computed(() => props.device.relays?.filter((r) => !!r.standardId) ?? [])

    const sensorsWithData = computed<ISensorWithData[]>(() => {
      const d = realTimeData.value?.sensor_data ?? {}
      return sensors.value.map((s) => ({ ...s, currentValue: d[`S-${s.channelNum}`] ?? null }))
    })
    const relaysWithData = computed<IRelayWithData[]>(() => {
      const d = realTimeData.value?.relay_data ?? {}
      return relays.value.map((r) => ({
        ...r,
        currentValue: d[String(r.channelNum)]?.value ?? null,
        timestamp: d[String(r.channelNum)]?.timestamp ?? null,
      }))
    })

    const fetchRealTime = async () => {
      loading.value = true
      try {
        realTimeData.value = await getDeviceRealTimeApi(String(props.device.deviceNum))
        fetchedAt.value = Math.floor(Date.now() / 1000)
      } catch (e) {
        console.error('[DeviceDetailSheet]', e)
      } finally {
        loading.value = false
      }
    }

    watch(
      () => props.device.deviceNum,
      () => fetchRealTime(),
      { immediate: true },
    )

    return () => (
      <div class="bg-white rounded-t-3xl max-h-[70vh] flex flex-col">
        <div class="flex justify-center pt-3 pb-1">
          <div class="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        {/* Header */}
        <div class="px-5 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)] mb-2">
          <div class="flex items-start justify-between gap-3">
            <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
              <Icon class="w-4 h-4 text-slate-600" />
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="text-base font-black text-slate-900 truncate leading-tight">
                {props.device.name || props.device.description || '未知设备'}
              </h3>
              <div class="flex items-center gap-2 mt-1.5">
                <span class="text-[10px] text-slate-400 font-mono">
                  SN: {props.device.deviceNum}
                </span>
                <span
                  class={[
                    'inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full',
                    isDeviceOnline(props.device)
                      ? 'text-emerald-600 bg-emerald-50'
                      : 'text-slate-400 bg-slate-100',
                  ]}
                >
                  <span
                    class={[
                      'w-1.5 h-1.5 rounded-full',
                      isDeviceOnline(props.device) ? 'bg-emerald-500' : 'bg-slate-300',
                    ]}
                  />
                  {isDeviceOnline(props.device) ? '在线' : '离线'}
                </span>
              </div>
            </div>
            <SpinRefreshButton onRefresh={fetchRealTime} />
          </div>

          {realTimeData.value && (
            <div class="mt-3 flex items-stretch gap-2 text-[9px]">
              <div class="flex-1 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50">
                <ILucideArrowUpToLine class="w-3 h-3 text-blue-400 shrink-0" />
                <span class="font-mono text-slate-600 truncate">
                  {formatTimestamp(realTimeData.value.timestamp)}
                </span>
              </div>
              <div class="flex-1 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50">
                <ILucideRefreshCw class="w-3 h-3 text-emerald-400 shrink-0" />
                <span class="font-mono text-slate-600 truncate">
                  {formatTimestamp(fetchedAt.value)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div class="flex-1 overflow-y-auto px-5 pb-6">
          {loading.value && !realTimeData.value ? (
            <div class="flex justify-center py-12">
              <VarLoading type="wave" size="large" />
            </div>
          ) : (
            <div class="space-y-5">
              {sensorsWithData.value.length > 0 && (
                <section>
                  <SectionTitle title="传感器数据" color="bg-blue-500" />
                  <div class="grid grid-cols-3 gap-2.5">
                    {sensorsWithData.value.map((s) => (
                      <SensorCard key={s.channelNum} sensor={s} />
                    ))}
                  </div>
                </section>
              )}
              {relaysWithData.value.length > 0 && (
                <section>
                  <SectionTitle title="继电器控制" color="bg-amber-500" />
                  <div class="bg-slate-50/80 rounded-2xl overflow-hidden border border-slate-100/50">
                    {relaysWithData.value.map((r, i) => (
                      <div key={r.channelNum}>
                        <RelayItem relay={r} deviceNum={props.device.deviceNum} />
                        {i < relaysWithData.value.length - 1 && (
                          <div class="h-px bg-slate-100 mx-4" />
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {sensorsWithData.value.length === 0 &&
                relaysWithData.value.length === 0 &&
                !loading.value && (
                  <div class="py-12 text-center">
                    <VarResult type="empty" description="暂无传感器或继电器配置" class="p-0!" />
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
    )
  },
})

// ─── 局部子组件 ─────────────────────────────────────────────────────────────

const SectionTitle = defineComponent({
  props: {
    title: { type: String, required: true },
    color: { type: String, default: 'bg-blue-500' },
  },
  setup: (p) => () => (
    <div class="flex items-center gap-2.5 mb-3">
      <div class={['w-1 h-3.5 rounded-full shrink-0', p.color]} />
      <h4 class="text-xs font-black text-slate-700">{p.title}</h4>
    </div>
  ),
})

const SensorCard = defineComponent({
  props: { sensor: { type: Object as PropType<ISensorWithData>, required: true } },
  setup(props) {
    const name = computed(() => props.sensor.displayName || props.sensor.standardName || '未知')
    const value = computed(() =>
      props.sensor.currentValue !== null ? String(props.sensor.currentValue) : '--',
    )
    const ok = computed(() => props.sensor.currentValue !== null)

    return () => (
      <div
        class={[
          'flex flex-col items-center justify-between h-[88px] rounded-xl px-2 pt-3 pb-2',
          'bg-linear-to-b from-white to-slate-50/80 border border-slate-100/80',
          'shadow-[0_1px_2px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.05)]',
        ]}
      >
        {props.sensor.url ? (
          <img
            src={props.sensor.url}
            class={['w-5 h-5 object-contain shrink-0', ok.value ? 'opacity-70' : 'opacity-25']}
            referrerpolicy="no-referrer"
          />
        ) : (
          <div
            class={['w-2 h-2 rounded-full shrink-0', ok.value ? 'bg-slate-400' : 'bg-slate-200']}
          />
        )}
        <span
          class={[
            'text-lg font-black font-mono tabular-nums leading-none',
            ok.value ? 'text-slate-800' : 'text-slate-300',
          ]}
        >
          {value.value}
        </span>
        <p class="text-[8px] text-slate-400 w-full text-center truncate leading-none">
          {name.value}
          {ok.value && props.sensor.unit && (
            <span class="font-semibold ml-0.5">{props.sensor.unit}</span>
          )}
        </p>
      </div>
    )
  },
})

const RelayItem = defineComponent({
  props: {
    relay: { type: Object as PropType<IRelayWithData>, required: true },
    deviceNum: { type: Number, required: true },
  },
  setup(props) {
    const authStore = useAuthStore()
    const val = ref(props.relay.currentValue)
    const ts = ref(props.relay.timestamp)
    const toggling = ref(false)

    watch(
      () => props.relay.currentValue,
      (v) => {
        val.value = v
      },
    )
    watch(
      () => props.relay.timestamp,
      (v) => {
        ts.value = v
      },
    )

    const isOn = computed(() => val.value === 1)
    const name = computed(() => props.relay.displayName || props.relay.standardName || '未知')

    const toggle = async (v: boolean) => {
      toggling.value = true
      try {
        await relaySwitchApi({
          deviceSN: String(props.deviceNum),
          relayIndex: props.relay.channelNum - 1,
          isOpen: v,
          operator: authStore.userInfo?.nickname || authStore.userInfo?.username || 'Unknown',
        })
        val.value = v ? 1 : 0
        ts.value = Math.floor(Date.now() / 1000)
        Snackbar.success(`${v ? '开启' : '关闭'}成功`)
      } catch {
        Snackbar.error('操作失败，请重试')
      } finally {
        toggling.value = false
      }
    }

    return () => (
      <div class="flex items-center gap-3 px-4 py-3">
        <div
          class={[
            'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300',
            isOn.value
              ? 'bg-emerald-50 border border-emerald-100/60'
              : 'bg-white border border-slate-100',
          ]}
        >
          {props.relay.url ? (
            <img
              src={props.relay.url}
              class={[
                'w-5 h-5 object-contain transition-all duration-300',
                isOn.value ? '' : 'grayscale opacity-40',
              ]}
              referrerpolicy="no-referrer"
            />
          ) : isOn.value ? (
            <ILucideZap class="w-4 h-4 text-emerald-500" />
          ) : (
            <ILucideZapOff class="w-4 h-4 text-slate-300" />
          )}
        </div>
        <div class="flex-1 min-w-0">
          <h5
            class={[
              'text-sm font-bold leading-tight truncate transition-colors',
              isOn.value ? 'text-slate-900' : 'text-slate-500',
            ]}
          >
            {name.value}
          </h5>
          <p class="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
            Ch · {props.relay.channelNum}
          </p>
        </div>
        <div class="flex flex-col items-end gap-1.5">
          <VarSwitch
            modelValue={isOn.value}
            size="15"
            color="var(--color-success)"
            closeColor="var(--color-info)"
            loading={toggling.value}
            onChange={toggle}
          />
          {ts.value && (
            <div class="flex items-center gap-1 text-[8px] text-slate-300 font-mono whitespace-nowrap">
              <ILucideClock class="w-2 h-2 shrink-0" />
              <span>{formatTimestamp(ts.value)}</span>
            </div>
          )}
        </div>
      </div>
    )
  },
})
