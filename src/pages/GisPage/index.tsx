/**
 * GIS 地图架构核心控制层
 *
 * 职责：
 * 1. 挂载地图宿主 DOM (ref="map")。
 * 2. 调度地图生命周期 (useMapInstance)。
 * 3. 建立业务上下文供子组件消费 (MapContextKey)。
 * 4. 隔离移动端触摸干扰 (gis-map-container)。
 */
import {
  computed,
  defineComponent,
  provide,
  useTemplateRef,
  onMounted,
  onUnmounted,
  onActivated,
  onDeactivated,
} from 'vue'

// 业务组件
import DeviceCounter from './components/DeviceCounter'
import FenceManager from './components/FenceManager'
import LocationEditManager from './components/LocationEditManager'
import MapActionFabGroup from './components/MapActionFabGroup'
import MapDeviceSearchPopups from './components/MapDeviceSearchPopups'

// 业务 Hooks
import { useDeviceMarkers } from './hooks/useDeviceMarkers'
import { useFenceLayer } from './hooks/useFenceLayer'
import { useMapDraw } from './hooks/useMapDraw'
import { useFenceEditor } from './hooks/useFenceEditor'
import { useLocationEditor } from './hooks/useLocationEditor'
import { useGisPageDevices } from './hooks/useGisPageDevices'
import { useMapInstance } from './hooks/useMapInstance'
import { MapContextKey, type IMapContext } from './context/mapPageContext'

import './GisPage.scss'

export default defineComponent({
  name: 'GisPage',
  setup() {
    const mapRef = useTemplateRef<HTMLDivElement>('map')

    // 1. 初始化数据层与地图实例
    const pageDevices = useGisPageDevices()
    const pageMap = useMapInstance({ mapRef })

    // 2. 插件化业务逻辑集成
    const { draw } = useMapDraw(pageMap.map)
    const pageFenceEditor = useFenceEditor(draw, pageMap.map)
    const pageLocationEditor = useLocationEditor(pageDevices, pageMap)

    // 3. 业务逻辑副作用挂载
    useDeviceMarkers(pageMap, pageDevices, pageLocationEditor)
    useFenceLayer(pageMap, pageFenceEditor.editMode)

    // 4. 建立并注入上下文供子组件消费
    const mapContext: IMapContext = {
      pageMap,
      pageDevices,
      pageFenceEditor,
      pageLocationEditor,
    }
    provide(MapContextKey, mapContext)

    // 5. 生命周期与环境适配
    const lockScroll = () => {
      document.body.style.overflow = 'hidden'
      document.body.style.touchAction = 'none'
    }
    const unlockScroll = () => {
      document.body.style.overflow = ''
      document.body.style.touchAction = ''
    }

    onMounted(() => {
      lockScroll()
      // 关键修复：显式告知浏览器此区域交互由 JS 接管，防止介入干预
      if (mapRef.value) {
        mapRef.value.addEventListener('touchstart', (e) => {
          // 如果正在编辑围栏或移动设备位置，强制阻止默认行为以确保拖拽不被干扰
          const isInteracting = pageFenceEditor.editMode.value !== 'idle' || pageLocationEditor.isEditing.value
          if (isInteracting) {
            if (e.cancelable) e.preventDefault()
          }
        }, { passive: false })
      }
    })

    onActivated(lockScroll)
    onDeactivated(unlockScroll)
    onUnmounted(unlockScroll)

    // 6. 衍生状态
    const noSite = computed(() => pageMap.siteCoords.value == null)

    return () => (
      <main class="flex-1 h-full w-full min-h-0 relative flex flex-col bg-slate-50 overflow-hidden gis-map">
        {/* 状态层：无园区数据时的加载遮罩 */}
        {noSite.value && (
          <div class="absolute inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-white/95 pointer-events-auto backdrop-blur-sm">
            <VarLoading type="wave" size="large" color="#3b82f6" />
            <span class="text-sm text-slate-500 font-medium">正在检索园区空间数据...</span>
          </div>
        )}

        {/* 核心层：地图与 HUD */}
        <section class="flex flex-1 min-h-0 w-full flex-col relative gis-map-container">
          {/* 地图渲染容器 */}
          <div
            ref="map"
            class="min-h-0 w-full flex-1 touch-none"
            role="application"
            aria-label="GIS交互地图"
          />

          {/* HUD 组件 (Heads-Up Display) */}
          <DeviceCounter />
          <FenceManager />
          <LocationEditManager />
          <MapActionFabGroup />
        </section>

        {/* 交互层：全局弹出层 */}
        <MapDeviceSearchPopups />
      </main>
    )
  },
})
