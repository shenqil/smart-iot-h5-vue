import { ref, type ShallowRef } from 'vue'
import type { Map as MaplibreMap } from 'maplibre-gl'
import type MapboxDraw from '@mapbox/mapbox-gl-draw'
import * as turf from '@turf/turf'
import { useDeviceStore } from '@/stores/device'

export type FenceEditMode = 'idle' | 'adding' | 'editing'

export function useFenceEditor(
  draw: ShallowRef<MapboxDraw | null>,
  map: ShallowRef<MaplibreMap | null>,
) {
  const deviceStore = useDeviceStore()
  const editMode = ref<FenceEditMode>('idle')
  const newFeatureId = ref<string | null>(null)

  const startAdding = () => {
    if (!draw.value) {
      console.warn('[FenceEditor] Draw instance not ready, cannot start adding.')
      return
    }
    console.log('[FenceEditor] Starting "Adding" mode.')
    editMode.value = 'adding'
    newFeatureId.value = null
    draw.value.deleteAll()
    const fences = JSON.parse(JSON.stringify(deviceStore.geoFences || []))
    if (fences.length > 0) {
      console.log(`[FenceEditor] Loading ${fences.length} existing fences for context.`)
      draw.value.add({
        type: 'FeatureCollection',
        features: fences,
      })
    }
    draw.value.changeMode('simple_select')
  }

  const startEditing = () => {
    if (!draw.value) {
      console.warn('[FenceEditor] Draw instance not ready, cannot start editing.')
      return
    }
    console.log('[FenceEditor] Starting "Editing" mode.')
    editMode.value = 'editing'
    newFeatureId.value = null
    draw.value.deleteAll()
    const fences = JSON.parse(JSON.stringify(deviceStore.geoFences || []))
    if (fences.length > 0) {
      console.log(`[FenceEditor] Loading ${fences.length} existing fences for editing.`)
      draw.value.add({
        type: 'FeatureCollection',
        features: fences,
      })
    }
    draw.value.changeMode('simple_select')
  }

  const exit = () => {
    console.log('[FenceEditor] Exiting edit mode, resetting state.')
    editMode.value = 'idle'
    newFeatureId.value = null
    if (draw.value) {
      draw.value.deleteAll()
      draw.value.changeMode('simple_select')
    }
  }

  const addPointAtCenter = () => {
    if (!draw.value || !map.value) {
      console.warn('[FenceEditor] Map or Draw instance not ready.')
      return
    }
    if (editMode.value !== 'adding') {
      console.warn('[FenceEditor] Not in "adding" mode, ignoring addPointAtCenter.')
      return
    }

    requestAnimationFrame(() => {
      if (!draw.value || !map.value) return

      const center = map.value.getCenter()
      const coords = [center.lng, center.lat]
      console.log(`[FenceEditor] Adding point at map center: [${coords}]`)

      let poly: GeoJSON.Feature<GeoJSON.Polygon> | undefined

      if (newFeatureId.value) {
        poly = draw.value.get(newFeatureId.value) as GeoJSON.Feature<GeoJSON.Polygon> | undefined
      }

      if (poly && poly.geometry.type === 'Polygon') {
        // Scenario: Updating an existing polygon by adding a vertex
        console.log('[FenceEditor] Updating existing polygon feature:', newFeatureId.value)
        const ring = poly.geometry.coordinates[0]
        if (!ring) return

        if (ring.length <= 2) {
          // Initial state or degenerate polygon
          ring.splice(1, 0, coords)
        } else {
          // Standard polygon: insert before the closing vertex
          ring.splice(ring.length - 1, 0, coords)
        }

        draw.value.add(poly)
        draw.value.changeMode('direct_select', { featureId: poly.id as string })
      } else {
        // Scenario: Creating a new polygon feature
        console.log('[FenceEditor] Creating new polygon feature.')
        const ids = draw.value.add({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [[coords, coords, coords, coords]], // Create a small initial polygon (closed)
          },
        })
        newFeatureId.value = ids[0] as string
        draw.value.changeMode('direct_select', { featureId: newFeatureId.value })
      }
    })
  }

  const checkValidity = () => {
    if (!draw.value) return
    const all = draw.value.getAll()
    const validFeatures = all.features.filter((f): f is GeoJSON.Feature => !!f)
    console.log(`[FenceEditor][Check] Total features to validate: ${validFeatures.length}`)

    validFeatures.forEach((feature, i) => {
      // 0. 预处理：自动清除重合的点位（如连续点击添加产生的冗余坐标）
      const f = turf.cleanCoords(feature) as GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>

      try {
        // 1. 基本 GeoJSON 格式校验
        if (!turf.booleanValid(f)) {
          console.error(
            `[FenceEditor][ValidationError] Index ${i} is GeoJSON invalid. Data:`,
            JSON.stringify(f),
          )
          // 尝试分析原因
          let coordsCount = 0
          if (f.geometry.type === 'Polygon') {
            coordsCount = f.geometry.coordinates[0]?.length || 0
          } else if (f.geometry.type === 'MultiPolygon') {
            coordsCount = f.geometry.coordinates[0]?.[0]?.length || 0
          }

          if (coordsCount > 0 && coordsCount < 4) {
            throw new Error(`第 ${i + 1} 个围栏有效节点不足（至少需要 3 个不同的点）`)
          }
          throw new Error(`第 ${i + 1} 个围栏形状无效，请检查点位是否重合`)
        }

        // 2. 自相交校验 (Kinks)
        const kinks = turf.kinks(f)
        if (kinks.features.length > 0) {
          console.error(
            `[FenceEditor][ValidationError] Index ${i} has self-intersections. Kinks detected:`,
            JSON.stringify(kinks),
          )
          throw new Error(`第 ${i + 1} 个围栏存在自相交`)
        }

        // 3. 面积校验 (防止退化为点或线)
        const area = turf.area(f)
        if (area <= 0) {
          console.error(
            `[FenceEditor][ValidationError] Index ${i} has zero or negative area (${area}). Data:`,
            JSON.stringify(f),
          )
          throw new Error(`第 ${i + 1} 个围栏面积不能为 0，请拖动节点扩大范围`)
        }

        console.log(`[FenceEditor][Check] Feature ${i} passed: area=${area.toFixed(2)}m²`)
      } catch (e: unknown) {
        if (e instanceof Error && e.message.includes('个围栏')) {
          throw e
        }
        console.error(`[FenceEditor][CriticalError] Internal error validating feature ${i}:`, e)
        const msg = e instanceof Error ? e.message : '未知错误'
        throw new Error(`第 ${i + 1} 个围栏校验失败: ${msg}`)
      }
    })
  }

  const save = async () => {
    if (!draw.value) return
    const allData = draw.value.getAll()
    console.log('[FenceEditor][Save] Current drawing state:', JSON.stringify(allData))

    try {
      checkValidity()
    } catch (e: unknown) {
      const error = e as Error
      console.error('[FenceEditor][Save] Aborted due to validation error:', error.message)
      // 在保存失败时，保留当前现场数据供排查
      throw error
    }

    if (allData.features.length === 0 && editMode.value === 'adding') {
      console.warn('[FenceEditor][Save] No features to save in adding mode.')
      throw new Error('未绘制围栏')
    }

    console.log(`[FenceEditor][Save] Simplifying ${allData.features.length} features.`)
    try {
      const simplified = turf.simplify(allData, { tolerance: 0.00001, highQuality: true })
      await deviceStore.updateGeoFences(simplified.features)
      console.log('[FenceEditor][Save] Successfully updated store.')
      exit()
    } catch (e: unknown) {
      console.error('[FenceEditor][Save] Failed to simplify or update store:', e)
      throw new Error('保存围栏数据失败，请重试')
    }
  }

  const clear = () => {
    console.log('[FenceEditor] Clearing all drawings.')
    draw.value?.deleteAll()
    newFeatureId.value = null
  }

  const removeSelected = () => {
    if (!draw.value) return
    const selectedIds = draw.value.getSelectedIds()

    if (selectedIds.length > 0) {
      console.log(`[FenceEditor] Removing selected features: ${selectedIds.join(', ')}`)
      draw.value.delete(selectedIds)
      // 如果删除的是正在添加的围栏，重置 ID
      if (newFeatureId.value && selectedIds.includes(newFeatureId.value)) {
        console.log('[FenceEditor] Current new feature was removed.')
        newFeatureId.value = null
      }
    } else if (newFeatureId.value) {
      // 如果没有显式选中，但有正在添加的围栏，则删除它
      console.log(
        '[FenceEditor] No selection, removing current new feature by default:',
        newFeatureId.value,
      )
      draw.value.delete(newFeatureId.value)
      newFeatureId.value = null
    }
  }

  return {
    editMode,
    startAdding,
    startEditing,
    addPointAtCenter,
    save,
    clear,
    removeSelected,
    exit,
  }
}
