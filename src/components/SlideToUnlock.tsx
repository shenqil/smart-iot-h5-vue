import { defineComponent, ref, onMounted, onUnmounted, computed, type PropType, watch } from 'vue'
import { Loading } from '@varlet/ui'
import ILucideUnlock from '~icons/lucide/unlock'
import ILucideChevronsRight from '~icons/lucide/chevrons-right'

export interface SlideToUnlockInstance {
  reset: () => void
}

/**
 * SlideToUnlock (架构师优化版)
 * 优化点：
 * 1. 使用 ResizeObserver 实现更精准的响应式测量。
 * 2. 移除 window 全局事件监听，完全依赖 Pointer Capture 机制，性能更优。
 * 3. 进度条宽度计算动态化，不再硬编码滑块尺寸。
 * 4. 样式逻辑抽离，代码更具可读性。
 */
export default defineComponent({
  name: 'SlideToUnlock',
  props: {
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    text: { type: String, default: '右滑解锁登录' },
    successText: { type: String, default: '松手登录' },
    hintText: { type: String, default: '请先填写账号与密码' },
    onUnlock: { type: Function as PropType<() => void> }
  },
  emits: ['unlock', 'reset'],
  setup(props, { emit, expose }) {
    const isUnlocked = ref(false)
    const isDragging = ref(false)
    const x = ref(0)
    const maxDrag = ref(0)
    const thumbWidth = ref(40) // 动态测量滑块宽度

    const containerRef = ref<HTMLDivElement | null>(null)
    const thumbRef = ref<HTMLDivElement | null>(null)
    let resizeObserver: ResizeObserver | null = null

    // --- 核心物理测量 ---
    const updateMetrics = () => {
      if (!containerRef.value || !thumbRef.value) return
      const cWidth = containerRef.value.clientWidth
      const tWidth = thumbRef.value.offsetWidth
      thumbWidth.value = tWidth
      // 减去 padding (p-1 即 4px * 2)
      maxDrag.value = Math.max(0, cWidth - tWidth - 8)
      if (isUnlocked.value) x.value = maxDrag.value
    }

    // --- 指针交互 (完全基于 Pointer Capture) ---
    let startClientX = 0
    let startX = 0

    const onPointerDown = (e: PointerEvent) => {
      if (props.disabled || props.loading || isUnlocked.value) return
      isDragging.value = true
      startClientX = e.clientX
      startX = x.value
      // 捕获指针，后续 move 和 up 事件都会直接在该元素上触发
      thumbRef.value?.setPointerCapture(e.pointerId)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.value) return
      const delta = e.clientX - startClientX
      x.value = Math.max(0, Math.min(maxDrag.value, startX + delta))
    }

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging.value) return
      isDragging.value = false
      thumbRef.value?.releasePointerCapture(e.pointerId)

      if (x.value >= maxDrag.value * 0.85) {
        isUnlocked.value = true
        x.value = maxDrag.value
        emit('unlock')
        props.onUnlock?.()
      } else {
        x.value = 0
      }
    }

    // --- 对外接口 ---
    const reset = () => {
      isUnlocked.value = false
      isDragging.value = false
      x.value = 0
      emit('reset')
    }

    expose({ reset })

    // --- 监听状态同步位移 ---
    watch(() => isUnlocked.value, (val) => {
      if (val) x.value = maxDrag.value
    })

    // --- 生命周期 ---
    onMounted(() => {
      updateMetrics()
      resizeObserver = new ResizeObserver(updateMetrics)
      if (containerRef.value) resizeObserver.observe(containerRef.value)
    })
    
    onUnmounted(() => {
      resizeObserver?.disconnect()
    })

    // --- 样式计算 ---
    const containerClasses = computed(() => {
      const base = 'relative w-full h-12 rounded-full border p-1 overflow-hidden transition-all duration-500 '
      if (props.loading) return base + 'bg-emerald-50 border-emerald-100 shadow-inner'
      if (isUnlocked.value) return base + 'bg-emerald-500 border-emerald-500'
      if (props.disabled) return base + 'bg-slate-50 border-slate-100'
      return base + 'bg-blue-50 border-blue-100'
    })

    const thumbStyle = computed(() => ({
      transform: `translateX(${x.value}px)`,
      transition: isDragging.value ? 'none' : 'transform 0.3s cubic-bezier(0.34, 1.2, 0.64, 1)'
    }))

    const progressStyle = computed(() => ({
      width: `${x.value + thumbWidth.value}px`,
      opacity: (props.loading || props.disabled || isUnlocked.value) ? 0 : 1,
      transition: isDragging.value ? 'none' : 'all 0.3s ease'
    }))

    return () => (
      <div 
        class="w-full max-w-md mx-auto select-none touch-none"
        role="slider"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={isUnlocked.value ? 100 : Math.round((x.value / maxDrag.value) * 100)}
      >
        <div ref={containerRef} class={containerClasses.value}>
          
          {/* 1. 进度跟随层 */}
          <div 
            class="absolute left-1 top-1 bottom-1 bg-blue-500/15 rounded-full"
            style={progressStyle.value}
          />

          {/* 2. 文本与加载状态层 */}
          <div class="absolute inset-0 flex items-center justify-center z-0">
            {props.loading ? (
              <div class="flex items-center justify-center gap-2 animate-pulse">
                <Loading type="circle" size="mini" color="#10b981" />
                <span class="text-xs font-black text-emerald-600 tracking-widest">
                  正在验证登录...
                </span>
              </div>
            ) : (
              <span class={[
                'text-xs font-black tracking-widest transition-colors duration-300',
                isUnlocked.value ? 'text-white' : props.disabled ? 'text-slate-400' : 'text-blue-600/50'
              ]}>
                {isUnlocked.value ? props.successText : (props.disabled ? props.hintText : props.text)}
              </span>
            )}
          </div>

          {/* 3. 悬浮滑块 */}
          <div
            ref={thumbRef}
            class={[
              'absolute left-1 top-1 bottom-1 w-10 rounded-full flex items-center justify-center shadow-sm z-10 transition-all',
              isUnlocked.value ? 'bg-white text-emerald-500' : 'bg-blue-600 text-white cursor-grab active:cursor-grabbing',
              props.loading ? 'opacity-0 scale-75 pointer-events-none' : 'opacity-100 scale-100'
            ]}
            style={thumbStyle.value}
            onPointerdown={onPointerDown}
            onPointermove={onPointerMove}
            onPointerup={onPointerUp}
            onPointercancel={onPointerUp}
          >
            {isUnlocked.value ? <ILucideUnlock class="w-5 h-5" /> : <ILucideChevronsRight class="w-5 h-5" />}
          </div>

        </div>
      </div>
    )
  }
})
