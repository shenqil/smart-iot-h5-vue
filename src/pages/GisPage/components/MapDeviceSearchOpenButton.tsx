/**
 * 设备搜索：打开弹层、选中设备后飞向地图并打开详情（逻辑内聚在本组件）
 */
import type { IMyDeviceRecord } from '@/api/auth/myDevices'
import ILucideSearch from '~icons/lucide/search'
import DeviceSearchSheet from './DeviceSearchSheet'
import { getDeviceLngLatOrNull } from '@/utils/geo/deviceCoords'
import { useMapContext } from '../context/mapPageContext'

const actionBtnClass =
  'w-11! h-11! min-w-[44px]! bg-white! text-slate-700! border-none! shadow-lg'

export default defineComponent({
  name: 'MapDeviceSearchOpenButton',
  setup() {
    const showSearch = ref(false)
    const { pageMap, pageDevices } = useMapContext()

    const openSearch = () => {
      showSearch.value = true
    }

    const closeSearch = () => {
      showSearch.value = false
    }

    const onSelectDevice = (device: IMyDeviceRecord) => {
      closeSearch()
      pageDevices.setSelectedDevice(device)
      const coords = getDeviceLngLatOrNull(device)
      if (coords) {
        pageMap.flyTo(coords)
      }
    }

    return () => (
      <>
        <VarButton round class={actionBtnClass} aria-label="搜索设备" onClick={openSearch}>
          <ILucideSearch class="w-5 h-5" />
        </VarButton>

        <VarPopup v-model:show={showSearch.value} position="bottom" class="gis-popup">
          {showSearch.value && (
            <DeviceSearchSheet onClose={closeSearch} onSelect={onSelectDevice} />
          )}
        </VarPopup>
      </>
    )
  },
})
