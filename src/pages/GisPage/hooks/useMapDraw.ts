import { onUnmounted, shallowRef, watch, type ShallowRef } from 'vue'
import maplibregl from 'maplibre-gl'
import type { Map as MaplibreMap } from 'maplibre-gl'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
import { enable as enableWaypoint } from 'mapbox-gl-draw-waypoint'
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css'

const FENCE_STYLES = [
  // 1. 多边形面
  {
    id: 'gl-draw-polygon-fill',
    type: 'fill',
    filter: ['==', '$type', 'Polygon'],
    paint: { 'fill-color': '#3b82f6', 'fill-opacity': 0.1 }
  },
  // 2. 多边形轮廓
  {
    id: 'gl-draw-polygon-stroke',
    type: 'line',
    filter: ['==', '$type', 'Polygon'],
    paint: { 'line-color': '#3b82f6', 'line-width': 2.5 }
  },
  // 3. 关键修复：顶点 (Vertex) 必须在 direct_select 下可见
  // 我们增加描边和半径，确保移动端清晰可见
  {
    id: 'gl-draw-polygon-and-line-vertex',
    type: 'circle',
    filter: ['all', ['==', 'meta', 'vertex'], ['==', '$type', 'Point']],
    paint: {
      'circle-radius': 9,
      'circle-color': '#fff',
      'circle-stroke-width': 3,
      'circle-stroke-color': '#3b82f6'
    }
  },
  // 4. 中点 (Midpoint)
  {
    id: 'gl-draw-polygon-and-line-midpoint',
    type: 'circle',
    filter: ['all', ['==', 'meta', 'midpoint'], ['==', '$type', 'Point']],
    paint: { 'circle-radius': 6, 'circle-color': '#3b82f6', 'circle-opacity': 0.5 }
  }
]

export function useMapDraw(map: ShallowRef<MaplibreMap | null>) {
  const draw = shallowRef<MapboxDraw | null>(null)

  const initDraw = (m: MaplibreMap) => {
    if (draw.value) return
    const modes = enableWaypoint(MapboxDraw.modes)
    const instance = new MapboxDraw({
      displayControlsDefault: false,
      userProperties: true,
      modes,
      styles: FENCE_STYLES,
      clickBuffer: 25,
      touchBuffer: 30
    })
    m.addControl(instance as unknown as maplibregl.IControl)
    draw.value = instance

    // 关键修复：增加“保险”逻辑，确保地图交互在绘制操作后能正确恢复
    // mapbox-gl-draw 在 direct_select 模式下拖拽顶点会禁用 dragPan，
    // 若 touchend/mouseup 被干扰导致丢失，dragPan 会永久锁定。
    const enableInteractions = () => {
      if (m.dragPan && !m.dragPan.isEnabled()) m.dragPan.enable()
      if (m.touchZoomRotate && !m.touchZoomRotate.isEnabled()) m.touchZoomRotate.enable()
    }

    m.on('draw.modechange', enableInteractions)
    m.on('draw.selectionchange', enableInteractions)
    m.on('draw.update', enableInteractions)
    m.on('mouseup', enableInteractions)
    m.on('touchend', enableInteractions)

    onUnmounted(() => {
      m.off('draw.modechange', enableInteractions)
      m.off('draw.selectionchange', enableInteractions)
      m.off('draw.update', enableInteractions)
      m.off('mouseup', enableInteractions)
      m.off('touchend', enableInteractions)
      if (map.value && draw.value) {
        map.value.removeControl(draw.value as unknown as maplibregl.IControl)
      }
    })
  }

  watch(() => map.value, (m) => {
    if (!m) return
    if (m.loaded()) initDraw(m)
    else m.once('load', () => initDraw(m))
  }, { immediate: true })

  return { draw }
}
