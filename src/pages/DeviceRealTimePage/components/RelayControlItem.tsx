import { relaySwitchApi, type IRelayWithData } from '@/api/auth/myDevices'
import { useAuthStore } from '@/stores/auth'
import { useDeviceStore } from '@/stores/device'
import { formatTimestamp } from '@/utils/formatTime'
import { Snackbar } from '@varlet/ui'
import ILucideClock from '~icons/lucide/clock'
import ILucideZap from '~icons/lucide/zap'
import ILucideZapOff from '~icons/lucide/zap-off'

export default defineComponent({
  name: 'RelayControlItem',
  props: {
    relay: {
      type: Object as PropType<IRelayWithData>,
      required: true,
    },
  },
  setup(props) {
    const authStore = useAuthStore()
    const deviceStore = useDeviceStore()

    const localValue = ref(props.relay.currentValue)
    const localTimestamp = ref(props.relay.timestamp)
    const toggling = ref(false)

    watch(
      () => props.relay.currentValue,
      (v) => { localValue.value = v },
    )
    watch(
      () => props.relay.timestamp,
      (v) => { localTimestamp.value = v },
    )

    const isOpen = computed(() => localValue.value === 1)
    const displayName = computed(() => props.relay.displayName ?? props.relay.standardName ?? '未知')
    const formattedTime = computed(() => formatTimestamp(localTimestamp.value))

    const handleToggle = async (value: boolean) => {
      const deviceSN = deviceStore.selectedDevice?.deviceNum
      if (!deviceSN) return

      toggling.value = true
      try {
        await relaySwitchApi({
          deviceSN: String(deviceSN),
          relayIndex: props.relay.channelNum - 1,
          isOpen: value,
          operator: authStore.userInfo?.nickname || authStore.userInfo?.username || 'Unknown',
        })
        localValue.value = value ? 1 : 0
        localTimestamp.value = Math.floor(Date.now() / 1000)
        Snackbar.success(`${value ? '开启' : '关闭'}成功`)
      } catch (err) {
        console.error('[RelayControlItem] Switch failed:', err)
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
            isOpen.value
              ? 'bg-emerald-50 border border-emerald-100/60'
              : 'bg-white border border-slate-100',
          ]}
        >
          {props.relay.url ? (
            <img
              src={props.relay.url}
              class={[
                'w-5 h-5 object-contain transition-all duration-300',
                isOpen.value ? '' : 'grayscale opacity-40',
              ]}
              referrerpolicy="no-referrer"
            />
          ) : isOpen.value ? (
            <ILucideZap class="w-4 h-4 text-emerald-500" />
          ) : (
            <ILucideZapOff class="w-4 h-4 text-slate-300" />
          )}
        </div>
        <div class="flex-1 min-w-0">
          <h4
            class={[
              'text-sm font-bold leading-tight truncate transition-colors',
              isOpen.value ? 'text-slate-900' : 'text-slate-500',
            ]}
          >
            {displayName.value}
          </h4>
          <p class="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
            Ch · {props.relay.channelNum}
          </p>
        </div>
        <div class="flex flex-col items-end gap-1.5">
          <VarSwitch
            modelValue={isOpen.value}
            size="15"
            color="var(--color-success)"
            closeColor="var(--color-info)"
            loading={toggling.value}
            onChange={handleToggle}
          />
          {localTimestamp.value && (
            <div class="flex items-center gap-1 text-[8px] text-slate-300 font-mono whitespace-nowrap">
              <ILucideClock class="w-2 h-2 shrink-0" />
              <span>{formattedTime.value}</span>
            </div>
          )}
        </div>
      </div>
    )
  },
})
