/**
 * 定位到园区中心（逻辑内聚在本组件）
 */
import ILucideLocateFixed from '~icons/lucide/locate-fixed'
import { useMapContext } from '../context/mapPageContext'

const actionBtnClass =
  'w-11! h-11! min-w-[44px]! bg-white! text-slate-700! border-none! shadow-lg'

export default defineComponent({
  name: 'LocateToSiteButton',
  setup() {
    const { pageMap } = useMapContext()

    const onClick = () => {
      if (pageMap.siteCoords.value) {
        pageMap.flyTo(pageMap.siteCoords.value)
      }
    }

    return () => (
      <VarButton
        round
        class={`${actionBtnClass} text-blue-600!`}
        aria-label="定位到园区"
        onClick={onClick}
      >
        <ILucideLocateFixed class="w-5 h-5" />
      </VarButton>
    )
  },
})
