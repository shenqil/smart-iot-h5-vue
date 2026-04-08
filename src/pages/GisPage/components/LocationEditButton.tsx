/**
 * 设备位置编辑启动按钮
 */
import { defineComponent } from 'vue'
import ILucideMapPin from '~icons/lucide/map-pin'
import ILucidePointer from '~icons/lucide/pointer'
import { useMapContext } from '../context/mapPageContext'

const actionBtnClass = 'w-11! h-11! min-w-[44px]! bg-white! text-slate-700! border-none! shadow-lg'

export default defineComponent({
  name: 'LocationEditButton',
  setup() {
    const { pageLocationEditor } = useMapContext()

    const onClick = () => {
      pageLocationEditor.startEditing()
    }

    return () => (
      <VarButton round class={actionBtnClass} aria-label="编辑设备位置" onClick={onClick}>
        <div class="relative w-8 h-8 flex items-center justify-center">
          <ILucideMapPin class="w-[30px] h-[30px] text-blue-100" />
          <ILucidePointer class="absolute w-3.5 h-3.5 text-blue-500 stroke-[4.5]" />
        </div>
      </VarButton>
    )
  },
})
