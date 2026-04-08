/**
 * 旋转刷新按钮
 * 点击后图标固定旋转 duration 毫秒，旋转期间不可再次点击。
 */
import ILucideRefreshCw from '~icons/lucide/refresh-cw'

/** 旋转固定时长（ms） */
const DEFAULT_DURATION = 3000

export default defineComponent({
  name: 'SpinRefreshButton',
  props: {
    duration: { type: Number, default: DEFAULT_DURATION },
    size: { type: String, default: 'w-8 h-8' },
    iconSize: { type: String, default: 'w-3.5 h-3.5' },
  },
  emits: ['refresh'],
  setup(props, { emit }) {
    const spinning = ref(false)
    let timer: ReturnType<typeof setTimeout> | null = null

    const handleClick = () => {
      if (spinning.value) return
      spinning.value = true
      emit('refresh')
      timer = setTimeout(() => { spinning.value = false }, props.duration)
    }

    onUnmounted(() => { if (timer) clearTimeout(timer) })

    return () => (
      <div
        class={[
          'flex items-center justify-center rounded-xl bg-slate-50 transition-colors',
          props.size,
          spinning.value ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer active:bg-slate-100',
        ]}
        onClick={handleClick}
      >
        <ILucideRefreshCw class={[props.iconSize, spinning.value ? 'text-blue-500 animate-spin' : 'text-blue-400']} />
      </div>
    )
  },
})
