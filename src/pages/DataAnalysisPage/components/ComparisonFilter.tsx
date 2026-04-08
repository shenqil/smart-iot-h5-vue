import { defineComponent, computed, ref, watch, type PropType } from 'vue'
import SensorSelector from '@/components/SensorSelector'
import ILucideCalendar from '~icons/lucide/calendar'
import ILucideChevronDown from '~icons/lucide/chevron-down'

export interface IComparisonFilterState {
  channelNum: number | null
  type: 'day' | 'month'
  timestamp: number
}

export default defineComponent({
  name: 'ComparisonFilter',
  props: {
    modelValue: {
      type: Object as PropType<IComparisonFilterState>,
      required: true,
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const showDatePicker = ref(false)
    const dateStr = ref('')

    // 辅助：将时间戳转为本地 yyyy-mm-dd 或 yyyy-mm 字符串
    const getLocalDateStr = (ts: number, type: 'day' | 'month') => {
      const d = new Date(ts)
      const Y = d.getFullYear()
      const M = String(d.getMonth() + 1).padStart(2, '0')
      if (type === 'month') return `${Y}-${M}`
      const D = String(d.getDate()).padStart(2, '0')
      return `${Y}-${M}-${D}`
    }

    // 同步外部状态到内部选择器（监听时间戳或对比类型变化）
    watch(
      () => [props.modelValue.timestamp, props.modelValue.type],
      () => {
        dateStr.value = getLocalDateStr(props.modelValue.timestamp, props.modelValue.type)
      },
      { immediate: true },
    )

    const handleUpdate = (patch: Partial<IComparisonFilterState>) => {
      const next = { ...props.modelValue, ...patch }

      // 切换维度时自动重置默认时间
      if (patch.type && patch.type !== props.modelValue.type) {
        const now = new Date()
        if (patch.type === 'day') {
          // 切换到日：默认昨天
          now.setDate(now.getDate() - 1)
        } else {
          // 切换到月：默认上个月
          now.setMonth(now.getMonth() - 1)
          now.setDate(1) // 确保是月初
        }
        next.timestamp = now.getTime()
      }

      emit('update:modelValue', next)
      emit('change', next)
    }

    const formattedDate = computed(() => {
      const d = new Date(props.modelValue.timestamp)
      const Y = d.getFullYear()
      const M = d.getMonth() + 1
      if (props.modelValue.type === 'month') return `${Y}年${M}月`
      const D = d.getDate()
      return `${Y}年${M}月${D}日`
    })

    const onDateConfirm = (date: string) => {
      const d = new Date(date)
      // 如果是月份选择，确保时间戳指向该月1号
      if (props.modelValue.type === 'month') {
        d.setDate(1)
      }
      handleUpdate({ timestamp: d.getTime() })
      showDatePicker.value = false
    }

    return () => (
      <div class="bg-white/95 backdrop-blur-xl border-t border-slate-100 p-4 pb-8 space-y-3 shadow-[0_-8px_30px_rgba(0,0,0,0.05)] z-20 shrink-0">
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <SensorSelector
              modelValue={props.modelValue.channelNum}
              onUpdate:modelValue={(val) => handleUpdate({ channelNum: val })}
            />

            {/* 对比维度切换 */}
            <div class="flex bg-slate-100 p-1 rounded-2xl h-[52px] w-[100px] shrink-0">
              {(['day', 'month'] as const).map((t) => (
                <button
                  key={t}
                  class={[
                    'flex-1 rounded-xl text-xs font-bold transition-all duration-300',
                    props.modelValue.type === t
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-500 active:opacity-70',
                  ]}
                  onClick={() => handleUpdate({ type: t })}
                >
                  {t === 'day' ? '日' : '月'}
                </button>
              ))}
            </div>
          </div>

          {/* 基准日期/月份选择器入口 */}
          <div
            class="bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3 px-4 h-[56px] active:bg-slate-100 transition-all cursor-pointer group"
            onClick={() => (showDatePicker.value = true)}
          >
            <div class="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-indigo-500 group-active:scale-95 transition-transform">
              <ILucideCalendar class="w-4 h-4" />
            </div>
            <div class="flex flex-col flex-1">
              <span class="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">
                {props.modelValue.type === 'day' ? '基准对比日期' : '基准对比月份'}
              </span>
              <span class="text-sm font-bold text-slate-700 leading-none">
                {formattedDate.value}
              </span>
            </div>
            <ILucideChevronDown class="w-3.5 h-3.5 text-slate-300" />
          </div>
        </div>

        <var-popup
          show={showDatePicker.value}
          onUpdate:show={(v: boolean) => (showDatePicker.value = v)}
          position="bottom"
        >
          <div class="bg-white rounded-t-3xl flex flex-col pb-6">
            {/* Drag handle */}
            <div class="flex justify-center pt-3 pb-1">
              <div class="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            {/* Header */}
            <div class="px-5 pb-3 flex items-center justify-between">
              <h3 class="text-base font-black text-slate-900">
                {props.modelValue.type === 'day' ? '选择基准日期' : '选择基准月份'}
              </h3>
              <div
                class="h-8 px-3 flex items-center justify-center rounded-full bg-blue-500 cursor-pointer active:bg-blue-600 transition-colors"
                onClick={() => onDateConfirm(dateStr.value)}
              >
                <span class="text-xs font-bold text-white">完成</span>
              </div>
            </div>

            <var-date-picker
              v-model={dateStr.value}
              type={props.modelValue.type === 'day' ? 'date' : 'month'}
            />
          </div>
        </var-popup>
      </div>
    )
  },
})
