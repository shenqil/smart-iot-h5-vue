import ILucideChevronRight from '~icons/lucide/chevron-right'

export default defineComponent({
  name: 'FunctionItem',
  props: {
    icon: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      type: [Object, Function] as PropType<any>,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
  },
  emits: ['click'],
  setup(props, { emit }) {
    return () => {
      const Icon = props.icon
      return (
        <div
          class="flex items-center gap-3.5 px-4 py-3.5 cursor-pointer active:bg-slate-50 transition-colors"
          onClick={() => emit('click')}
        >
          <div class="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100/60 flex items-center justify-center shrink-0">
            <Icon class="w-[18px] h-[18px] text-slate-500" />
          </div>
          <div class="flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-800 leading-tight">{props.title}</h4>
            {props.description && (
              <p class="text-[10px] text-slate-400 mt-0.5 leading-none">{props.description}</p>
            )}
          </div>
          <ILucideChevronRight class="w-4 h-4 text-slate-300 shrink-0" />
        </div>
      )
    }
  },
})
