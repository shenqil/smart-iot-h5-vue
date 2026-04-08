/**
 * GIS 地图页设备数量展示（设备数据由 GisPage useGisPageDevices + provide 注入）
 */
import { CountTo } from '@varlet/ui'
import ILucideLoader from '~icons/lucide/loader'
import { useMapContext } from '../context/mapPageContext'

export default defineComponent({
  name: 'DeviceCounter',
  setup() {
    const { pageDevices } = useMapContext()
    const { devices, loading } = pageDevices

    const prevDeviceCount = ref(0)
    watch(
      () => devices.value.length,
      (_len, oldLen) => {
        if (oldLen !== undefined) {
          prevDeviceCount.value = oldLen
        }
      },
    )

    return () => {
      if (devices.value.length === 0) return null

      return (
        <div class="absolute z-10 top-4 left-4">
          <div class="flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-md border border-white/50">
            {loading.value && <ILucideLoader class="w-3 h-3 text-blue-500 animate-spin" />}
            <CountTo
              from={prevDeviceCount.value}
              to={devices.value.length}
              duration={800}
              class="text-xs text-slate-700 font-bold inline"
            />
            <span class="text-xs text-slate-700 font-bold">台设备</span>
          </div>
        </div>
      )
    }
  },
})
