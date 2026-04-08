/**
 * 电子围栏管理器 - 简约液态玻璃紧凑版 (Compact Minimalist Liquid Glass)
 */
import { computed, defineComponent, Transition, ref } from 'vue'
import { LoadingBar, Ripple, Snackbar } from '@varlet/ui'
import ILucideTrash2 from '~icons/lucide/trash-2'
import ILucideCheck from '~icons/lucide/check'
import ILucideEraser from '~icons/lucide/eraser'
import ILucideMapPin from '~icons/lucide/map-pin'
import ILucideX from '~icons/lucide/x'
import ILucideNavigation from '~icons/lucide/navigation'
import { useMapContext } from '../context/mapPageContext'

export default defineComponent({
  name: 'FenceManager',
  directives: { Ripple },
  setup() {
    const { pageFenceEditor, pageMap } = useMapContext()
    const { editMode, addPointAtCenter, save, clear, removeSelected, exit } = pageFenceEditor

    const isSaving = ref(false)

    const handleSave = async () => {
      isSaving.value = true
      LoadingBar.start()
      try {
        await save()
        Snackbar.success('同步成功')
        LoadingBar.finish()
      } catch (err: unknown) {
        Snackbar.error(err instanceof Error ? err.message : '保存失败')
        LoadingBar.error()
      } finally {
        isSaving.value = false
      }
    }

    const handleLocate = () => {
      if (pageMap.siteCoords.value) {
        pageMap.flyTo(pageMap.siteCoords.value)
      }
    }

    const theme = computed(() => ({
      color: editMode.value === 'adding' ? '#3b82f6' : '#f59e0b',
    }))

    return () => (
      <div class="fence-manager-hud pointer-events-none absolute inset-0 overflow-hidden select-none">
        {/* 1. 顶部微光指示 */}
        <Transition name="var-fade">
          {editMode.value !== 'idle' ? (
            <div class="absolute top-10 left-1/2 -translate-x-1/2 z-20">
              <div class="flex items-center gap-2 bg-black/5 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                <div
                  class="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.value.color }}
                />
                <span class="text-[8px] font-bold text-slate-600 tracking-[0.2em] uppercase">
                  {editMode.value === 'adding' ? 'Modeling' : 'Refining'}
                </span>
              </div>
            </div>
          ) : null}
        </Transition>

        {/* 2. 极致精简准心 - 终极版精密红色准心 (重构中心对齐版) */}
        <Transition name="var-fade">
          {editMode.value === 'adding' ? (
            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-10 h-10 pointer-events-none flex items-center justify-center">
              {/* 十字基准线 - 极细半透明红 */}
              <div class="absolute w-full h-px bg-red-500/20" />
              <div class="absolute h-full w-px bg-red-500/20" />

              {/* 四段精密瞄准线 - 确保数学中心对称 */}
              <div class="absolute left-0 w-3 h-px bg-red-500 shadow-[0_0_1px_white]" />
              <div class="absolute right-0 w-3 h-px bg-red-500 shadow-[0_0_1px_white]" />
              <div class="absolute top-0 w-px h-3 bg-red-500 shadow-[0_0_1px_white]" />
              <div class="absolute bottom-0 w-px h-3 bg-red-500 shadow-[0_0_1px_white]" />

              {/* 中心精密锚点 */}
              <div class="relative w-1.5 h-1.5 flex items-center justify-center">
                {/* 呼吸扩散环 */}
                <div class="absolute inset-0 rounded-full bg-red-500/40 animate-ping" />
                {/* 核心红点 */}
                <div class="w-1 h-1 rounded-full bg-red-600 ring-1 ring-white shadow-[0_0_4px_rgba(220,38,38,0.8)]" />
              </div>
            </div>
          ) : null}
        </Transition>

        {/* 3. 紧凑型 Liquid Dock 控制台 */}
        <Transition name="var-slide-bottom">
          {editMode.value !== 'idle' ? (
            <div class="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 w-fit pointer-events-auto">
              <div class="bg-white/15 backdrop-blur-3xl p-1.5 rounded-2xl border border-white/20 shadow-[0_15px_40px_rgba(0,0,0,0.08)] flex items-center gap-1.5 ring-1 ring-inset ring-white/10">
                {/* 退出按钮：明显化处理 */}
                <VarButton
                  v-ripple
                  round={false}
                  class="w-10 h-10 rounded-xl bg-red-500/10! text-red-500! border-none! transition-all active:scale-95"
                  onClick={exit}
                >
                  <ILucideX class="w-4.5 h-4.5 stroke-[2]" />
                </VarButton>

                <div class="w-[1px] h-5 bg-black/5 mx-0.5" />

                {/* 工具组：尺寸缩小 */}
                <div class="flex items-center gap-1">
                  <VarButton
                    v-ripple
                    round={false}
                    class="w-9 h-9 rounded-xl bg-transparent! text-orange-500/70! border-none! transition-all active:scale-95"
                    onClick={removeSelected}
                  >
                    <ILucideTrash2 class="w-4.5 h-4.5 stroke-[1.5]" />
                  </VarButton>
                  <VarButton
                    v-ripple
                    round={false}
                    class="w-9 h-9 rounded-xl bg-transparent! text-red-500/70! border-none! transition-all active:scale-95"
                    onClick={clear}
                  >
                    <ILucideEraser class="w-4.5 h-4.5 stroke-[1.5]" />
                  </VarButton>
                </div>

                <div class="w-[1px] h-8 bg-black/5 mx-1" />

                {/* 核心动作组：高度压缩版 */}
                <div class="flex items-center gap-1.5 pr-0.5">
                  {editMode.value === 'adding' ? (
                    <VarButton
                      v-ripple
                      round={false}
                      class="w-11 h-11 rounded-2xl shadow-md border border-white/30 transition-all active:scale-90"
                      color="#3b82f6"
                      onClick={addPointAtCenter}
                    >
                      <ILucideMapPin class="w-6 h-6 stroke-[2.5] text-white" />
                    </VarButton>
                  ) : (
                    <div
                      v-ripple
                      class="w-11 h-11 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center cursor-pointer"
                      onClick={handleLocate}
                    >
                      <ILucideNavigation class="w-5 h-5 text-orange-500 rotate-45 animate-pulse" />
                    </div>
                  )}

                  <VarButton
                    v-ripple
                    round={false}
                    class="w-11 h-11 rounded-2xl shadow-md border border-white/30 transition-all active:scale-90"
                    color="#10b981"
                    loading={isSaving.value}
                    onClick={handleSave}
                  >
                    <ILucideCheck class="w-6 h-6 stroke-[3] text-white" />
                  </VarButton>
                </div>
              </div>
            </div>
          ) : null}
        </Transition>
      </div>
    )
  },
})
