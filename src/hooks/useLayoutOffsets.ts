import { ref, onMounted, onUnmounted } from 'vue'

/** 从 #layout-main 的 computed style 读取 margin，与 GlobalLayout 的 pt/pb 一一对应 */
function readPx(): number {
  if (typeof document === 'undefined') return 0
  const main = document.getElementById('layout-main')
  if (!main) return 0
  return parseFloat(getComputedStyle(main).marginTop) || 0
}

const topOffsetPx = ref(0)
let refCount = 0

function update() {
  topOffsetPx.value = readPx()
}

/**
 * 返回顶部偏移量 px（供 VarSticky offsetTop 使用）。
 * 来源：GlobalLayout 的 main.marginTop（= pt = var(--app-bar-offset) 或 var(--safe-top)）。
 * resize 时更新（横竖屏切换时 safe-area 变化）。
 */
export function useLayoutOffsets() {
  onMounted(() => {
    if (refCount === 0) {
      update()
      window.addEventListener('resize', update, { passive: true })
    }
    refCount++
  })
  onUnmounted(() => {
    refCount--
    if (refCount === 0) {
      window.removeEventListener('resize', update)
    }
  })
  return { topOffsetPx }
}
