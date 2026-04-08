/**
 * GisPage 架构示例
 * 展示如何使用新架构扩展功能
 */

// ============================================
// 示例 1: 添加自定义地图控件
// ============================================

import { defineComponent } from 'vue'
import { useMapContext } from './context/mapPageContext'

export const CustomMapControl = defineComponent({
  name: 'CustomMapControl',
  setup() {
    const { pageMap, pageDevices } = useMapContext()

    const handleClick = () => {
      // 访问地图实例
      console.log('Map instance:', pageMap.map.value)
      // 访问设备列表
      console.log('Devices:', pageDevices.devices.value)
      // 飞向某个位置
      pageMap.flyTo([116.397, 39.909], 15)
    }

    return () => (
      <div class="absolute top-20 right-4 z-10">
        <button onClick={handleClick}>自定义控件</button>
      </div>
    )
  },
})

// 在 index.tsx 地图层 relative 容器内与 DeviceCounter 等并列挂载:
// <CustomMapControl />

// ============================================
// 示例 2: 设备位置编辑（已不在 Context 暴露 editMode；需自扩 useDeviceMarkers 开启 draggable）
// ============================================

export const DeviceLocationEditor = defineComponent({
  name: 'DeviceLocationEditor',
  setup() {
    return () => null
  },
})

// ============================================
// 示例 3: 电子围栏功能扩展
// ============================================

// 第一步: 扩展 Context (在 MapContext.tsx 中)
/*
export interface IGeofence {
  id: string
  name: string
  coordinates: [number, number][]
  radius?: number
  type: 'circle' | 'polygon'
}

export interface IMapContext {
  // ... 现有字段
  geofences: Ref<IGeofence[]>
  addGeofence: (geofence: IGeofence) => void
  removeGeofence: (id: string) => void
  updateGeofence: (id: string, geofence: Partial<IGeofence>) => void
}
*/

// 第二步: 创建围栏管理 Hook
/*
export function useGeofences(options: {
  map: Ref<maplibregl.Map | null>
}) {
  const geofences = ref<IGeofence[]>([])
  const sources = new Map<string, string>()
  const layers = new Map<string, string>()

  const addGeofence = (geofence: IGeofence) => {
    geofences.value.push(geofence)
    // 添加到地图
    if (options.map.value) {
      const sourceId = `geofence-${geofence.id}`
      const layerId = `geofence-layer-${geofence.id}`
      
      // 添加 source
      options.map.value.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: {
            type: geofence.type === 'circle' ? 'Point' : 'Polygon',
            coordinates: geofence.coordinates,
          },
        },
      })
      
      // 添加 layer
      options.map.value.addLayer({
        id: layerId,
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': '#088',
          'fill-opacity': 0.3,
        },
      })
      
      sources.set(geofence.id, sourceId)
      layers.set(geofence.id, layerId)
    }
  }

  const removeGeofence = (id: string) => {
    geofences.value = geofences.value.filter(g => g.id !== id)
    
    // 从地图移除
    if (options.map.value) {
      const layerId = layers.get(id)
      const sourceId = sources.get(id)
      
      if (layerId) options.map.value.removeLayer(layerId)
      if (sourceId) options.map.value.removeSource(sourceId)
      
      layers.delete(id)
      sources.delete(id)
    }
  }

  return {
    geofences,
    addGeofence,
    removeGeofence,
  }
}
*/

// 第三步: 创建围栏编辑器组件
/*
export const GeofenceEditor = defineComponent({
  name: 'GeofenceEditor',
  setup() {
    const { pageMap, geofences, addGeofence, removeGeofence } = useMapContext()
    const isDrawing = ref(false)

    const startDrawing = () => {
      isDrawing.value = true
      // 启用绘制模式
      // 使用 MapLibre Draw 或自定义绘制逻辑
    }

    const saveGeofence = (coordinates: [number, number][]) => {
      const geofence: IGeofence = {
        id: `geofence-${Date.now()}`,
        name: '新围栏',
        coordinates,
        type: 'polygon',
      }
      addGeofence(geofence)
      isDrawing.value = false
    }

    return () => (
      <div class="absolute top-32 left-4 z-10">
        <button onClick={startDrawing}>
          绘制围栏
        </button>
        <div class="geofence-list">
          {geofences.value.map(g => (
            <div key={g.id}>
              <span>{g.name}</span>
              <button onClick={() => removeGeofence(g.id)}>删除</button>
            </div>
          ))}
        </div>
      </div>
    )
  },
})
*/

// ============================================
// 示例 4: 设备聚合功能
// ============================================

/*
import Supercluster from 'supercluster'

export function useDeviceClusters(options: {
  devices: Ref<IMyDeviceRecord[]>
  getDeviceCoords: (device: IMyDeviceRecord) => [number, number] | null
}) {
  const cluster = new Supercluster({
    radius: 60,
    maxZoom: 16,
  })

  const updateClusters = () => {
    const points = options.devices.value
      .map(device => {
        const coords = options.getDeviceCoords(device)
        if (!coords) return null
        return {
          type: 'Feature',
          properties: { device },
          geometry: {
            type: 'Point',
            coordinates: coords,
          },
        }
      })
      .filter(Boolean)

    cluster.load(points)
  }

  watch(() => options.devices.value, updateClusters, { immediate: true })

  return {
    cluster,
    updateClusters,
  }
}
*/

// ============================================
// 示例 5: 热力图功能
// ============================================

/*
export function useHeatmap(options: {
  map: Ref<maplibregl.Map | null>
  devices: Ref<IMyDeviceRecord[]>
  getDeviceCoords: (device: IMyDeviceRecord) => [number, number] | null
}) {
  const showHeatmap = ref(false)
  const heatmapLayerId = 'device-heatmap'

  const addHeatmapLayer = () => {
    if (!options.map.value) return

    const points = options.devices.value
      .map(device => {
        const coords = options.getDeviceCoords(device)
        if (!coords) return null
        return {
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: coords,
          },
          properties: {
            intensity: 1,
          },
        }
      })
      .filter(Boolean)

    options.map.value.addSource('device-heatmap-source', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: points,
      },
    })

    options.map.value.addLayer({
      id: heatmapLayerId,
      type: 'heatmap',
      source: 'device-heatmap-source',
      paint: {
        'heatmap-weight': ['get', 'intensity'],
        'heatmap-intensity': 1,
        'heatmap-radius': 30,
        'heatmap-opacity': 0.7,
      },
    })
  }

  const removeHeatmapLayer = () => {
    if (!options.map.value) return
    if (options.map.value.getLayer(heatmapLayerId)) {
      options.map.value.removeLayer(heatmapLayerId)
    }
    if (options.map.value.getSource('device-heatmap-source')) {
      options.map.value.removeSource('device-heatmap-source')
    }
  }

  watch(showHeatmap, (show) => {
    if (show) {
      addHeatmapLayer()
    } else {
      removeHeatmapLayer()
    }
  })

  return {
    showHeatmap,
    addHeatmapLayer,
    removeHeatmapLayer,
  }
}
*/

// ============================================
// 完整使用示例
// ============================================

/*
// 在 index.tsx 中集成所有功能

export default defineComponent({
  name: 'GisPage',
  setup() {
    // ... 现有代码（含 pageMap / pageDevices，或由 useMapInstance + useGisPageDevices 提供）

    // 添加围栏功能
    const geofences = ref<IGeofence[]>([])
    const { addGeofence, removeGeofence } = useGeofences({ map: pageMap.map })

    // 添加热力图功能
    const { showHeatmap } = useHeatmap({
      map: pageMap.map,
      devices: pageDevices.devices,
      getDeviceCoords: getDeviceLngLatOrNull,
    })

    // 扩展 Context（用 satisfies IMapContext 的普通对象，勿用 computed<IMapContext>，避免 Marker 类型解包问题）
    const mapContext = {
      // ... 现有字段
      geofences,
      addGeofence,
      removeGeofence,
      showHeatmap,
    } satisfies IMapContext

    provide(MapContextKey, mapContext)

    return () => (
      <div class="flex flex-1 min-h-0 w-full flex-col relative">
        <div ref="map" class="min-h-0 w-full flex-1" />
        <DeviceCounter />
        <DeviceLocationEditor />
        <GeofenceEditor />
        <button onClick={() => showHeatmap.value = !showHeatmap.value}>切换热力图</button>
      </div>
    )
  },
})
*/
