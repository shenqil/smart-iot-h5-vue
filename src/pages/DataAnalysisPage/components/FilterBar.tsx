import { defineComponent, type PropType } from 'vue'
import SensorSelector from '@/components/SensorSelector'
import IntervalSelector from '@/components/IntervalSelector'
import TimeRangeSelector from '@/components/TimeRangeSelector'

export interface IFilterState {
  channelNum: number | null
  interval: number
  startTime: number
  endTime: number
}

export default defineComponent({
  name: 'FilterBar',
  props: {
    modelValue: {
      type: Object as PropType<IFilterState>,
      required: true
    }
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const handleUpdate = (patch: Partial<IFilterState>) => {
      const next = { ...props.modelValue, ...patch }
      emit('update:modelValue', next)
      emit('change', next)
    }

    return () => (
      <div class="bg-white/95 backdrop-blur-xl border-t border-slate-100 p-4 pb-8 space-y-3 shadow-[0_-8px_30px_rgba(0,0,0,0.05)] z-20 flex-shrink-0">
        <div class="flex flex-col gap-3">
          {/* 第一行：监控对象 + 采样频率 */}
          <div class="flex items-center gap-3">
            <SensorSelector 
              modelValue={props.modelValue.channelNum}
              onUpdate:modelValue={(val) => handleUpdate({ channelNum: val })}
            />
            <IntervalSelector 
              modelValue={props.modelValue.interval}
              onUpdate:modelValue={(val) => handleUpdate({ interval: val })}
            />
          </div>

          {/* 第二行：合并的时间范围选择 */}
          <TimeRangeSelector 
            startTime={props.modelValue.startTime}
            endTime={props.modelValue.endTime}
            onUpdate:startTime={(t) => handleUpdate({ startTime: t })}
            onUpdate:endTime={(t) => handleUpdate({ endTime: t })}
          />
        </div>
      </div>
    )
  }
})
