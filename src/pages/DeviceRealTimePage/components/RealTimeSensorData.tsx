import { type ISensorWithData } from '@/api/auth/myDevices'
import SensorItemCard from './SensorItemCard'

const SensorSkeleton = defineComponent({
  name: 'SensorSkeleton',
  setup() {
    return () => (
      <div class="grid grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} class="h-[88px] rounded-xl bg-slate-200/70 animate-pulse" />
        ))}
      </div>
    )
  },
})

export default defineComponent({
  name: 'RealTimeSensorData',
  props: {
    sensors: {
      type: Array as PropType<ISensorWithData[]>,
      required: true,
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const showSkeleton = computed(() => props.loading && props.sensors.length === 0)

    return () => (
      <section>
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-1 h-3.5 bg-blue-500 rounded-full shrink-0" />
            <div>
              <h2 class="text-xs font-black text-slate-700 leading-none">实时环境监测</h2>
              <span class="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 block">
                Environment Metrics
              </span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-100/60 rounded-lg">
            <div
              class={['w-1.5 h-1.5 bg-emerald-500 rounded-full', !props.loading && 'animate-pulse']}
            />
            <span class="text-[9px] text-emerald-600 font-black uppercase tracking-wider">
              Live
            </span>
          </div>
        </div>

        {showSkeleton.value ? (
          <SensorSkeleton />
        ) : props.sensors.length > 0 ? (
          <div class="grid grid-cols-3 gap-3">
            {props.sensors.map((sensor) => (
              <SensorItemCard key={sensor.standardId} sensor={sensor} />
            ))}
          </div>
        ) : (
          <div class="bg-white rounded-xl shadow-sm py-12 flex flex-col items-center">
            <VarResult type="empty" description="暂无传感器配置" class="p-0!" />
          </div>
        )}
      </section>
    )
  },
})
