import { watch, onUnmounted, watchEffect, type ShallowRef, toRaw } from 'vue'
import type { GeoJSONSource } from 'maplibre-gl'
import { useDeviceStore } from '@/stores/device'
import type { UseMapInstanceReturn } from './useMapInstance'
import type { FenceEditMode } from './useFenceEditor'

/**
 * 电子围栏只读图层管理
 * 职责：确保在非编辑模式下，已保存的电子围栏始终可见
 */
export function useFenceLayer(pageMap: UseMapInstanceReturn, editMode: ShallowRef<FenceEditMode>) {
  const deviceStore = useDeviceStore()
  const map = pageMap.map

  const SOURCE_ID = 'fence-readonly-source'
  const LAYER_FILL_ID = 'fence-readonly-fill'
  const LAYER_OUTLINE_ID = 'fence-readonly-outline'

  let rafId: number | null = null

  /**
   * 核心渲染逻辑 (带有 RAF 防抖)
   */
  const renderLayer = () => {
    if (rafId) cancelAnimationFrame(rafId)

    rafId = requestAnimationFrame(() => {
      const m = map.value
      if (!m || !m.getStyle()) return

      // 使用 toRaw 获取原始数据，并在需要时进行浅拷贝 FeatureCollection，
      // 比起全局 JSON 序列化性能更高。
      const fences = toRaw(deviceStore.geoFences || [])

      if (fences.length === 0) {
        const source = m.getSource(SOURCE_ID) as GeoJSONSource | undefined
        if (source) source.setData({ type: 'FeatureCollection', features: [] })
        return
      }

      const data: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: [...fences],
      }

      try {
        const source = m.getSource(SOURCE_ID) as GeoJSONSource | undefined
        if (source) {
          source.setData(data)
        } else {
          m.addSource(SOURCE_ID, { type: 'geojson', data })
          m.addLayer({
            id: LAYER_FILL_ID,
            type: 'fill',
            source: SOURCE_ID,
            paint: {
              'fill-color': '#10b981',
              'fill-opacity': 0.3,
            },
          })
          m.addLayer({
            id: LAYER_OUTLINE_ID,
            type: 'line',
            source: SOURCE_ID,
            paint: {
              'line-color': '#059669',
              'line-width': 2,
            },
          })
        }

        // 同步显隐状态
        const visibility = editMode.value === 'idle' ? 'visible' : 'none'
        if (m.getLayer(LAYER_FILL_ID)) m.setLayoutProperty(LAYER_FILL_ID, 'visibility', visibility)
        if (m.getLayer(LAYER_OUTLINE_ID))
          m.setLayoutProperty(LAYER_OUTLINE_ID, 'visibility', visibility)
      } catch (e) {
        console.error('[FenceLayer] Render error:', e)
      }
    })
  }

  // 1. 监听地图加载
  watch(
    () => pageMap.mapLoadedAt.value,
    (at) => {
      if (at) renderLayer()
    },
    { immediate: true },
  )

  // 2. 监听数据变化
  watch(
    () => deviceStore.geoFences,
    () => {
      renderLayer()
    },
    { immediate: true },
  )

  // 3. 监听模式变化
  watch(
    () => editMode.value,
    () => {
      renderLayer()
    },
  )

  // 4. 额外兜底：地图样式重载（如切换底图）时重新绘制
  watchEffect((onCleanup) => {
    const m = map.value
    if (!m) return

    const handler = () => {
      if (editMode.value === 'idle' && deviceStore.geoFences.length > 0) {
        renderLayer()
      }
    }

    m.on('styledata', handler)
    onCleanup(() => m.off('styledata', handler))
  })

  onUnmounted(() => {
    const m = map.value
    if (m) {
      try {
        if (m.getLayer(LAYER_FILL_ID)) m.removeLayer(LAYER_FILL_ID)
        if (m.getLayer(LAYER_OUTLINE_ID)) m.removeLayer(LAYER_OUTLINE_ID)
        if (m.getSource(SOURCE_ID)) m.removeSource(SOURCE_ID)
      } catch (e) {
        console.error('[FenceLayer] Cleanup error:', e)
      }
    }
  })
}
