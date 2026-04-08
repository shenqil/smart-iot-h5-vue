import { type ISensorWithData } from '@/api/auth/myDevices'

export default defineComponent({
  name: 'SensorItemCard',
  props: {
    sensor: {
      type: Object as PropType<ISensorWithData>,
      required: true,
    },
  },
  setup(props) {
    const displayName = computed(
      () => props.sensor.displayName || props.sensor.standardName || '未知',
    )
    const displayValue = computed(() =>
      props.sensor.currentValue !== null ? String(props.sensor.currentValue) : '--',
    )
    const hasData = computed(() => props.sensor.currentValue !== null)

    return () => (
      <div
        class={[
          'flex flex-col items-center justify-between h-[88px] rounded-xl px-2 pt-3 pb-2',
          'bg-linear-to-b from-white to-slate-50/80',
          'border border-slate-100/80',
          'shadow-[0_1px_2px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.05)]',
        ]}
      >
        {props.sensor.url ? (
          <img
            src={props.sensor.url}
            class={['w-5 h-5 object-contain shrink-0', hasData.value ? 'opacity-70' : 'opacity-25']}
            referrerpolicy="no-referrer"
          />
        ) : (
          <div class={['w-2 h-2 rounded-full shrink-0', hasData.value ? 'bg-slate-400' : 'bg-slate-200']} />
        )}
        <span
          class={[
            'text-lg font-black font-mono tabular-nums leading-none',
            hasData.value ? 'text-slate-800' : 'text-slate-300',
          ]}
        >
          {displayValue.value}
        </span>
        <p class="text-[8px] text-slate-400 w-full text-center truncate leading-none">
          {displayName.value}
          {hasData.value && props.sensor.unit && (
            <span class="font-semibold ml-0.5">{props.sensor.unit}</span>
          )}
        </p>
      </div>
    )
  },
})
