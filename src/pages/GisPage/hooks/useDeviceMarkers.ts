/**
 * 设备标记：按 `pageDevices.devices` 在 `pageMap` 上同步 Marker（仅展示）
 * 坐标：优先设备经纬度；无效则用 `pageMap.siteCoords`；二者皆无效则不展示。
 * 点击标记 → `setSelectedDevice`；数据变化时先清空标记并作废上一次排队的重建，仅最新一次在微任务里重新绘制。
 */
import maplibregl, { type Marker as MaplibreMarker } from 'maplibre-gl'
import { onUnmounted, shallowRef, watch } from 'vue'
import type { IMyDeviceRecord } from '@/api/auth/myDevices'
import { createMarkerEl } from '@/utils/deviceIcon'
import { getDeviceLngLatOrNull } from '@/utils/geo/deviceCoords'
import type { UseGisPageDevicesReturn } from './useGisPageDevices'
import type { UseMapInstanceReturn } from './useMapInstance'
import type { useLocationEditor } from './useLocationEditor'

export function useDeviceMarkers(
  pageMap: UseMapInstanceReturn,
  pageDevices: UseGisPageDevicesReturn,
  pageLocationEditor: ReturnType<typeof useLocationEditor>,
): void {
  const map = pageMap.map
  const devices = pageDevices.devices
  const { isEditing, updateDeviceCoords } = pageLocationEditor

  const markersMap = new Map<string, MaplibreMarker>()

  const resolveMarkerLngLat = (device: IMyDeviceRecord): [number, number] | null => {
    const fromDevice = getDeviceLngLatOrNull(device)
    if (fromDevice) return fromDevice
    return pageMap.siteCoords.value
  }

  const createMarker = (device: IMyDeviceRecord) => {
    const coords = resolveMarkerLngLat(device)
    if (!coords || !map.value) return null

    const el = createMarkerEl(device)
    el.addEventListener('pointerup', (e) => {
      if (isEditing.value) return
      e.stopPropagation()
      pageDevices.setSelectedDevice(device)
    })

    const marker = new maplibregl.Marker({
      element: el,
      draggable: isEditing.value,
    })
      .setLngLat(coords)
      .addTo(map.value)

    if (isEditing.value) {
      el.querySelector('.gis-map-marker__icon')?.classList.add('device-marker-draggable')
    }

    marker.on('dragend', () => {
      const { lng, lat } = marker.getLngLat()
      updateDeviceCoords(device.deviceNum, lng, lat)
    })

    return marker
  }

  const syncMarkers = () => {
    if (!map.value) return

    const currentDevices = devices.value
    const currentDeviceIds = new Set(currentDevices.map((d) => String(d.id)))

    // 1. 删除已移除设备的 Marker
    for (const [id, marker] of markersMap.entries()) {
      if (!currentDeviceIds.has(id)) {
        marker.remove()
        markersMap.delete(id)
      }
    }

    // 2. 更新或新建 Marker
    for (const device of currentDevices) {
      const id = String(device.id)
      const coords = resolveMarkerLngLat(device)
      if (!coords) {
        markersMap.get(id)?.remove()
        markersMap.delete(id)
        continue
      }

      let marker = markersMap.get(id) ?? null
      if (marker) {
        // 如果位置没变，且不是在拖拽中，则不需要 setLngLat (避免闪烁)
        const oldPos = marker.getLngLat()
        if (Math.abs(oldPos.lng - coords[0]) > 1e-7 || Math.abs(oldPos.lat - coords[1]) > 1e-7) {
          marker.setLngLat(coords)
        }
      } else {
        marker = createMarker(device)
        if (marker) markersMap.set(id, marker)
      }
    }
  }

  watch(pageMap.mapLoadedAt, (at) => {
    if (at != null) syncMarkers()
  })

  watch(devices, syncMarkers, { deep: true })

  // 监听编辑状态，动态切换 Marker 的可拖拽性
  watch(isEditing, (val) => {
    markersMap.forEach((marker) => {
      marker.setDraggable(val)
      const el = marker.getElement()
      const icon = el.querySelector('.gis-map-marker__icon')
      if (val) {
        icon?.classList.add('device-marker-draggable')
      } else {
        icon?.classList.remove('device-marker-draggable')
      }
    })
  })

  onUnmounted(() => {
    markersMap.forEach((m) => m.remove())
    markersMap.clear()
  })
}
