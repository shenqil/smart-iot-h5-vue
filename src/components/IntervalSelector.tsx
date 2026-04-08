import { defineComponent, ref, computed, type PropType } from 'vue'
import ILucideClock from '~icons/lucide/clock'
import ILucideChevronDown from '~icons/lucide/chevron-down'
import ILucideX from '~icons/lucide/x'
import ILucideCheck from '~icons/lucide/check'

const intervalOptions = [
  { name: '1分钟', value: 1 },
  { name: '15分钟', value: 15 },
  { name: '30分钟', value: 30 },
  { name: '1小时', value: 60 },
  { name: '1天', value: 1440 },
]

export default defineComponent({
  name: 'IntervalSelector',
  props: {
    modelValue: {
      type: Number as PropType<number>,
      required: true,
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const showPopup = ref(false)

    const intervalLabel = computed(() => {
      return intervalOptions.find((opt) => opt.value === props.modelValue)?.name || '间隔'
    })

    const handleSelect = (val: number) => {
      emit('update:modelValue', val)
      emit('change', val)
      showPopup.value = false
    }

    return () => (
      <>
        {/* Trigger */}
        <div
          class="flex items-center justify-between bg-slate-50 rounded-2xl px-4 py-3 active:scale-[0.97] transition-all border border-slate-100 flex-1"
          onClick={() => {
            showPopup.value = true
          }}
        >
          <div class="flex items-center gap-2.5">
            <div class="w-7 h-7 bg-white rounded-lg flex items-center justify-center shrink-0 border border-slate-100 shadow-sm">
              <ILucideClock class="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div class="flex flex-col">
              <span class="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">
                数据间隔
              </span>
              <span class="text-xs font-black text-slate-800 leading-tight">
                {intervalLabel.value}
              </span>
            </div>
          </div>
          <ILucideChevronDown class="w-3.5 h-3.5 text-slate-300 shrink-0" />
        </div>

        {/* Popup */}
        <var-popup
          show={showPopup.value}
          onUpdate:show={(v: boolean) => {
            showPopup.value = v
          }}
          position="bottom"
        >
          <div class="bg-white rounded-t-3xl flex flex-col">
            {/* Drag handle */}
            <div class="flex justify-center pt-3 pb-1">
              <div class="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            {/* Header */}
            <div class="px-5 pb-3 flex items-center justify-between">
              <h3 class="text-base font-black text-slate-900">选择数据间隔</h3>
              <div
                class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 cursor-pointer active:bg-slate-200 transition-colors"
                onClick={() => {
                  showPopup.value = false
                }}
              >
                <ILucideX class="w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Options list */}
            <div class="pb-6">
              {intervalOptions.map((opt) => {
                const selected = props.modelValue === opt.value
                return (
                  <div
                    key={opt.value}
                    class={[
                      'flex items-center gap-3 py-3.5 border-b border-slate-50 px-5 cursor-pointer transition-colors',
                      selected ? 'bg-blue-50/50' : 'active:bg-slate-50',
                    ]}
                    onClick={() => handleSelect(opt.value)}
                  >
                    <div class="flex-1">
                      <p class={['text-sm font-bold', selected ? 'text-blue-600' : 'text-slate-800']}>
                        {opt.name}
                      </p>
                    </div>
                    {selected && <ILucideCheck class="w-4 h-4 text-blue-500 shrink-0" />}
                  </div>
                )
              })}
            </div>
          </div>
        </var-popup>
      </>
    )
  },
})
