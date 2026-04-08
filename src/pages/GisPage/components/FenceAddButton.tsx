/**
 * 新增电子围栏按钮：比例微调平衡版
 */
import ILucidePentagon from '~icons/lucide/pentagon'
import ILucidePlus from '~icons/lucide/plus'
import { useMapContext } from '../context/mapPageContext'

const actionBtnClass = 'w-11! h-11! min-w-[44px]! bg-white! text-slate-700! border-none! shadow-lg'

export default defineComponent({
  name: 'FenceAddButton',
  setup() {
    const { pageFenceEditor } = useMapContext()

    const onClick = () => {
      pageFenceEditor.startAdding()
    }

    return () => (
      <VarButton round class={actionBtnClass} aria-label="新增电子围栏" onClick={onClick}>
        <div class="relative w-8 h-8 flex items-center justify-center">
          {/* 背景围栏：30px */}
          <ILucidePentagon class="w-[30px] h-[30px] text-blue-100" />
          {/* 中心操作：微调至 3.5 */}
          <ILucidePlus class="absolute w-3.5 h-3.5 text-blue-600 stroke-[4.5]" />
        </div>
      </VarButton>
    )
  },
})
