import ILucideSearch from '~icons/lucide/search'
import ILucideSlidersHorizontal from '~icons/lucide/sliders-horizontal'
import ILucideX from '~icons/lucide/x'

export default defineComponent({
  name: 'AlarmSearchBar',
  props: {
    modelValue: {
      type: String,
      default: '',
    },
    hasFilter: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue', 'filter', 'clear'],
  setup(props, { emit }) {
    const onInput = (e: Event) =>
      emit('update:modelValue', (e.target as HTMLInputElement).value)

    const onClear = () => {
      emit('update:modelValue', '')
      emit('clear')
    }

    return () => (
      <div class="flex items-center gap-2 px-4 pt-1.5 pb-3">
        <div class="flex-1 flex items-center gap-2 bg-slate-50 rounded-xl px-3 h-9 border border-slate-100/60">
          <ILucideSearch class="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            value={props.modelValue}
            onInput={onInput}
            placeholder="搜索设备名称或设备ID..."
            class="flex-1 min-w-0 bg-transparent text-[13px] text-slate-700 placeholder-slate-400 outline-none"
          />
          {props.modelValue && (
            <button
              class="shrink-0 p-0.5 text-slate-400 active:scale-90 transition-transform"
              onClick={onClear}
            >
              <ILucideX class="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <VarBadge dot type="danger" hidden={!props.hasFilter}>
          <div
            class={[
              'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer',
              'transition-all active:scale-90 border',
              props.hasFilter
                ? 'bg-blue-500 border-blue-500 text-white'
                : 'bg-slate-50 border-slate-100/60 text-slate-500',
            ]}
            onClick={() => emit('filter')}
          >
            <ILucideSlidersHorizontal class="w-4 h-4" />
          </div>
        </VarBadge>
      </div>
    )
  },
})
