import { defineComponent, ref, computed, type PropType } from 'vue'
import { useDeviceStore } from '@/stores/device'
import ILucideZap from '~icons/lucide/zap'
import ILucideChevronDown from '~icons/lucide/chevron-down'
import ILucideX from '~icons/lucide/x'
import ILucideCheck from '~icons/lucide/check'
import ILucideChevronRight from '~icons/lucide/chevron-right'

export default defineComponent({
  name: 'SensorSelector',
  props: {
    modelValue: {
      type: Number as PropType<number | null>,
      default: null,
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const deviceStore = useDeviceStore()
    const showPopup = ref(false)

    const currentSensor = computed(() => {
      if (props.modelValue === null) return null
      return deviceStore.effectiveSensors.find((s) => s.channelNum === props.modelValue) || null
    })

    const handleSelect = (channelNum: number) => {
      emit('update:modelValue', channelNum)
      emit('change', channelNum)
      showPopup.value = false
    }

    return () => (
      <>
        {/* Trigger */}
        <div
          class="flex items-center justify-between bg-blue-50/50 rounded-2xl px-4 py-3 active:scale-[0.97] transition-all border border-blue-100/50 flex-1 min-w-0"
          onClick={() => {
            showPopup.value = true
          }}
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-7 h-7 rounded-lg flex items-center justify-center shadow-md shadow-blue-100 shrink-0 overflow-hidden">
              {currentSensor.value?.url ? (
                <img src={currentSensor.value.url} class="w-full h-full object-contain p-1" />
              ) : (
                <ILucideZap class="w-3.5 h-3.5 text-white" />
              )}
            </div>
            <div class="flex flex-col min-w-0">
              <span class="text-[8px] font-black text-blue-500 uppercase tracking-tighter mb-0.5">
                传感器
              </span>
              <span class="text-xs font-black text-slate-800 leading-tight truncate">
                {currentSensor.value?.displayName || '未选择'}
              </span>
            </div>
          </div>
          <ILucideChevronDown class="w-3.5 h-3.5 text-blue-300 shrink-0" />
        </div>

        {/* Popup */}
        <var-popup
          show={showPopup.value}
          onUpdate:show={(v: boolean) => {
            showPopup.value = v
          }}
          position="bottom"
        >
          <div class="bg-white rounded-t-3xl max-h-[50vh] flex flex-col">
            {/* Drag handle */}
            <div class="flex justify-center pt-3 pb-1">
              <div class="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            {/* Header */}
            <div class="px-5 pb-3 flex items-center justify-between">
              <h3 class="text-base font-black text-slate-900">选择传感器</h3>
              <div
                class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 cursor-pointer active:bg-slate-200 transition-colors"
                onClick={() => {
                  showPopup.value = false
                }}
              >
                <ILucideX class="w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Sensor list */}
            <div class="flex-1 overflow-y-auto pb-6">
              {deviceStore.effectiveSensors.length === 0 ? (
                <div class="py-12 text-center">
                  <VarResult type="empty" description="暂无传感器" class="p-0!" />
                </div>
              ) : (
                deviceStore.effectiveSensors.map((s) => {
                  const selected = props.modelValue === s.channelNum
                  return (
                    <div
                      key={s.channelNum}
                      class={[
                        'flex items-center gap-3 py-3.5 border-b border-slate-50 px-5 cursor-pointer transition-colors',
                        selected ? 'bg-blue-50/50' : 'active:bg-slate-50',
                      ]}
                      onClick={() => handleSelect(s.channelNum)}
                    >
                      <div class="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden">
                        {s.url ? (
                          <img
                            src={s.url}
                            class="w-full h-full object-contain p-1"
                            referrerpolicy="no-referrer"
                          />
                        ) : (
                          <div class="w-2 h-2 rounded-full bg-slate-300" />
                        )}
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class={['text-sm font-bold truncate', selected ? 'text-blue-600' : 'text-slate-800']}>
                          {s.displayName || s.standardName}
                        </p>
                        <p class="text-[10px] text-slate-400 mt-0.5">
                          Ch · {s.channelNum}
                          {s.unit && <span class="ml-1">· {s.unit}</span>}
                        </p>
                      </div>
                      {selected ? (
                        <ILucideCheck class="w-4 h-4 text-blue-500 shrink-0" />
                      ) : (
                        <ILucideChevronRight class="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </var-popup>
      </>
    )
  },
})
