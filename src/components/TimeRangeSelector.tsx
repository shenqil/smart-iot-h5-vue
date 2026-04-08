import { defineComponent, ref, type PropType } from 'vue'
import ILucideCalendar from '~icons/lucide/calendar'
import ILucideArrowRight from '~icons/lucide/arrow-right'

export default defineComponent({
  name: 'TimeRangeSelector',
  props: {
    startTime: {
      type: Number as PropType<number>,
      required: true,
    },
    endTime: {
      type: Number as PropType<number>,
      required: true,
    },
  },
  emits: ['update:startTime', 'update:endTime', 'change'],
  setup(props, { emit }) {
    const showPicker = ref(false)
    const pickerType = ref<'start' | 'end'>('start')
    const pickerTab = ref(0)

    const dateStr = ref('')
    const timeStr = ref('')

    const formatDisplay = (ts: number) => {
      const date = new Date(ts * 1000)
      const M = date.getMonth() + 1
      const D = date.getDate()
      const h = String(date.getHours()).padStart(2, '0')
      const m = String(date.getMinutes()).padStart(2, '0')
      return `${M}月${D}日 ${h}:${m}`
    }

    const openPicker = (type: 'start' | 'end') => {
      pickerType.value = type
      pickerTab.value = 0
      const ts = type === 'start' ? props.startTime : props.endTime
      const d = new Date(ts * 1000)

      dateStr.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      timeStr.value = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

      showPicker.value = true
    }

    const handleConfirm = () => {
      const ts = Math.floor(new Date(`${dateStr.value} ${timeStr.value}`).getTime() / 1000)

      if (pickerType.value === 'start') {
        emit('update:startTime', ts)
      } else {
        emit('update:endTime', ts)
      }

      emit('change', {
        startTime: pickerType.value === 'start' ? ts : props.startTime,
        endTime: pickerType.value === 'end' ? ts : props.endTime,
      })

      showPicker.value = false
    }

    return () => (
      <>
        {/* Trigger */}
        <div class="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden flex items-stretch h-[56px] w-full">
          <div
            class="flex-1 flex items-center gap-3 px-4 active:bg-slate-100 transition-colors"
            onClick={() => openPicker('start')}
          >
            <ILucideCalendar class="w-4 h-4 text-slate-400 shrink-0" />
            <div class="flex flex-col">
              <span class="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">开始时间</span>
              <span class="text-[11px] font-bold text-slate-700 leading-none">{formatDisplay(props.startTime)}</span>
            </div>
          </div>

          <div class="flex items-center justify-center px-1">
            <ILucideArrowRight class="w-3 h-3 text-slate-300" />
          </div>

          <div
            class="flex-1 flex items-center gap-3 px-4 active:bg-slate-100 transition-colors justify-end text-right"
            onClick={() => openPicker('end')}
          >
            <div class="flex flex-col">
              <span class="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">结束时间</span>
              <span class="text-[11px] font-bold text-slate-700 leading-none">{formatDisplay(props.endTime)}</span>
            </div>
            <ILucideCalendar class="w-4 h-4 text-slate-400 shrink-0" />
          </div>
        </div>

        {/* Popup */}
        <var-popup
          show={showPicker.value}
          onUpdate:show={(v: boolean) => {
            showPicker.value = v
          }}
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
                {pickerType.value === 'start' ? '选择开始时间' : '选择结束时间'}
              </h3>
              <div
                class="h-8 px-3 flex items-center justify-center rounded-full bg-blue-500 cursor-pointer active:bg-blue-600 transition-colors"
                onClick={handleConfirm}
              >
                <span class="text-xs font-bold text-white">完成</span>
              </div>
            </div>

            {/* Tabs + Picker */}
            <var-tabs
              v-model:active={pickerTab.value}
              color="transparent"
              active-color="#2563eb"
              inactive-color="#94a3b8"
              indicator-color="#2563eb"
              indicator-size="2px"
            >
              <var-tab>选择日期</var-tab>
              <var-tab>调整时间</var-tab>
            </var-tabs>

            <var-tabs-items v-model:active={pickerTab.value} class="mt-2 h-[430px]">
              <var-tab-item class="h-[430px]">
                <var-date-picker v-model={dateStr.value} />
              </var-tab-item>
              <var-tab-item class="h-[430px]">
                <var-time-picker v-model={timeStr.value} format="24hr" />
              </var-tab-item>
            </var-tabs-items>
          </div>
        </var-popup>
      </>
    )
  },
})
