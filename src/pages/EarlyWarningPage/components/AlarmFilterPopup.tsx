import type { AlarmLevel } from '../config'
import { LEVEL_CONFIG, getLevelConf } from '../config'
import ILucideX from '~icons/lucide/x'
import ILucideCheck from '~icons/lucide/check'

export default defineComponent({
  name: 'AlarmFilterPopup',
  props: {
    show: {
      type: Boolean,
      required: true,
    },
    level: {
      type: Number as PropType<AlarmLevel | undefined>,
      default: undefined,
    },
  },
  emits: ['update:show', 'apply', 'reset'],
  setup(props, { emit }) {
    const pendingLevel = ref<AlarmLevel | undefined>(props.level)

    watch(
      () => props.show,
      (open) => {
        if (open) pendingLevel.value = props.level
      },
    )

    const close = () => emit('update:show', false)
    const applyFilter = () => {
      emit('apply', pendingLevel.value)
      close()
    }
    const resetFilter = () => {
      pendingLevel.value = undefined
      emit('reset')
      close()
    }

    return () => (
      <VarPopup
        show={props.show}
        onUpdate:show={(v: boolean) => emit('update:show', v)}
        position="bottom"
      >
        <div class="bg-white rounded-t-3xl flex flex-col pb-6">
          {/* Drag handle */}
          <div class="flex justify-center pt-3 pb-1">
            <div class="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          {/* Header */}
          <div class="px-5 pb-3 flex items-center justify-between">
            <div>
              <h3 class="text-base font-black text-slate-900">筛选告警</h3>
              <p class="text-[10px] text-slate-400 mt-0.5">按告警级别过滤列表</p>
            </div>
            <div
              class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 cursor-pointer active:bg-slate-200 transition-colors"
              onClick={close}
            >
              <ILucideX class="w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* 级别标签 */}
          <div class="px-5">
            <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3">
              告警级别
            </p>

            <div class="flex flex-col gap-1 mb-5">
              {(Object.keys(LEVEL_CONFIG) as unknown as AlarmLevel[]).map((level) => {
                const lc = getLevelConf(level)
                const Icon = lc.Icon
                const isSelected = pendingLevel.value === level

                return (
                  <div
                    key={level}
                    class={[
                      'flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-colors',
                      isSelected ? 'bg-blue-50/50' : 'active:bg-slate-50',
                    ]}
                    onClick={() =>
                      (pendingLevel.value = isSelected ? undefined : level)
                    }
                  >
                    <div
                      class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
                      style={{
                        background: lc.containerBg,
                        borderColor: `color-mix(in srgb, ${lc.varColor} 25%, transparent)`,
                      }}
                    >
                      <Icon class="w-4 h-4" style={{ color: lc.onContainerText }} />
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class={['text-sm font-bold', isSelected ? 'text-blue-600' : 'text-slate-800']}>
                        {lc.label}
                      </p>
                    </div>
                    {isSelected && <ILucideCheck class="w-4 h-4 text-blue-500 shrink-0" />}
                  </div>
                )
              })}
            </div>

            {/* 操作按钮 */}
            <div class="flex gap-3">
              <div
                class="flex-1 flex items-center justify-center py-3 rounded-xl border border-slate-200 bg-white cursor-pointer active:bg-slate-50 transition-colors"
                onClick={resetFilter}
              >
                <span class="text-sm font-bold text-slate-600">重置</span>
              </div>
              <div
                class="flex-1 flex items-center justify-center py-3 rounded-xl bg-blue-500 cursor-pointer active:bg-blue-600 transition-colors"
                onClick={applyFilter}
              >
                <span class="text-sm font-bold text-white">应用筛选</span>
              </div>
            </div>
          </div>
        </div>
      </VarPopup>
    )
  },
})
