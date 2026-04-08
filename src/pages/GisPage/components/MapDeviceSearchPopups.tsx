/**
 * 设备详情底部弹层：有选中设备时展示；关闭时 setSelectedDevice(null)
 */
import { computed, defineComponent } from 'vue'
import { isCamera } from '@/utils/deviceIcon'
import CameraDetailSheet from './CameraDetailSheet'
import DeviceDetailSheet from './DeviceDetailSheet'
import { useMapContext } from '../context/mapPageContext'

export default defineComponent({
  name: 'MapDeviceSearchPopups',
  setup() {
    const { pageDevices } = useMapContext()

    const selected = computed(() => pageDevices.selectedDevice.value)
    const show = computed(() => !!selected.value)

    const clearSelection = () => {
      pageDevices.setSelectedDevice(null)
    }

    const onUpdateShow = (v: boolean) => {
      if (!v) clearSelection()
    }

    return () => {
      const device = selected.value
      return (
        <VarPopup
          show={show.value}
          onUpdate:show={onUpdateShow}
          position="bottom"
          class="gis-popup"
        >
          {device &&
            (isCamera(device) ? (
              <CameraDetailSheet device={device} onClose={clearSelection} />
            ) : (
              <DeviceDetailSheet device={device} onClose={clearSelection} />
            ))}
        </VarPopup>
      )
    }
  },
})
