/**
 * 地图右下操作 FAB：仅负责展开/收起主钮与布局；各子按钮逻辑在各自组件内。
 */
import ILucideEllipsisVertical from '~icons/lucide/ellipsis-vertical'
import ILucideX from '~icons/lucide/x'
import LocateToSiteButton from './LocateToSiteButton'
import MapDeviceSearchOpenButton from './MapDeviceSearchOpenButton'
import FenceAddButton from './FenceAddButton'
import FenceEditButton from './FenceEditButton'
import LocationEditButton from './LocationEditButton'
import { useMapContext } from '../context/mapPageContext'

const mainBtnClass = 'w-12! h-12! min-w-[48px]! bg-white! text-slate-800! border-none! shadow-lg'

export default defineComponent({
  name: 'MapActionFabGroup',
  setup() {
    const expanded = ref(false)
    const { pageMap, pageFenceEditor, pageLocationEditor } = useMapContext()
    const { editMode } = pageFenceEditor
    const { isEditing } = pageLocationEditor

    const toggleFab = () => {
      expanded.value = !expanded.value
    }

    // 监听模式变化，进入编辑时自动收起 FAB
    watch(
      () => [editMode.value, isEditing.value],
      ([fMode, lEditing]) => {
        if (fMode !== 'idle' || lEditing) {
          expanded.value = false
        }
      },
    )

    return () => (
      <>
        {pageMap.siteCoords.value && editMode.value === 'idle' && !isEditing.value ? (
          <div class="absolute right-4 bottom-8 z-20 flex flex-col-reverse items-end gap-3 pointer-events-auto transition-all duration-300">
            {/* 主按钮 */}
            <VarButton round class={mainBtnClass} onClick={toggleFab}>
              {expanded.value ? (
                <ILucideX class="w-6 h-6 text-slate-700" />
              ) : (
                <ILucideEllipsisVertical class="w-6 h-6 text-slate-700" />
              )}
            </VarButton>

            {/* 展开的菜单项 - 无文字，直接图标区分 */}
            {expanded.value && (
              <div class="flex flex-col-reverse items-end gap-3 pb-1 animate-in fade-in slide-in-from-bottom-4 duration-200">
                <LocateToSiteButton />
                <MapDeviceSearchOpenButton />
                <FenceEditButton />
                <FenceAddButton />
                <LocationEditButton />
              </div>
            )}
          </div>
        ) : null}
      </>
    )
  },
})
