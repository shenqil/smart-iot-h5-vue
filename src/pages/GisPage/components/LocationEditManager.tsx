/**
 * 设备位置编辑管理器 - 简约液态玻璃版
 */
import { defineComponent, Transition } from 'vue'
import { LoadingBar, Ripple, Snackbar } from '@varlet/ui'
import ILucideCheck from '~icons/lucide/check'
import ILucideX from '~icons/lucide/x'
import { useMapContext } from '../context/mapPageContext'

export default defineComponent({
  name: 'LocationEditManager',
  directives: { Ripple },
  setup() {
    const { pageLocationEditor } = useMapContext()
    const { isEditing, isSaving, cancelEditing, saveEditing } = pageLocationEditor

    const handleSave = async () => {
      LoadingBar.start()
      try {
        await saveEditing()
        Snackbar.success('位置更新成功')
        LoadingBar.finish()
      } catch (err: unknown) {
        Snackbar.error(err instanceof Error ? err.message : '保存失败')
        LoadingBar.error()
      }
    }

    return () => (
      <Transition name="var-slide-bottom">
        {isEditing.value ? (
          <div class="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 w-fit pointer-events-auto">
            <div class="bg-white/15 backdrop-blur-3xl p-2 rounded-[28px] border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex items-center gap-4 ring-1 ring-inset ring-white/10">
              {/* 退出/取消按钮 */}
              <VarButton
                v-ripple
                round={false}
                class="w-12 h-12 rounded-2xl bg-red-500/10! text-red-500! border-none! transition-all active:scale-90"
                onClick={cancelEditing}
              >
                <ILucideX class="w-5 h-5 stroke-[2.5]" />
              </VarButton>

              {/* 确认保存按钮 */}
              <VarButton
                v-ripple
                round={false}
                class="w-12 h-12 rounded-2xl shadow-lg border border-white/30 transition-all active:scale-90"
                color="#3b82f6"
                loading={isSaving.value}
                onClick={handleSave}
              >
                <ILucideCheck class="w-6 h-6 stroke-[3] text-white" />
              </VarButton>
            </div>
          </div>
        ) : null}
      </Transition>
    )
  },
})
