import { ref, toRaw, triggerRef } from 'vue'
import { updateDeviceLocationApi, type IDeviceLocation, type IMyDeviceRecord } from '@/api/auth/myDevices'
import type { UseGisPageDevicesReturn } from './useGisPageDevices'
import type { UseMapInstanceReturn } from './useMapInstance'

export function useLocationEditor(
  pageDevices: UseGisPageDevicesReturn,
  pageMap: UseMapInstanceReturn
) {
  const isEditing = ref(false)
  const isSaving = ref(false)
  
  // 记录原始位置，用于取消时还原
  const originalLocations = new Map<number, IDeviceLocation | undefined>()

  const startEditing = () => {
    isEditing.value = true
    originalLocations.clear()
    pageDevices.devices.value.forEach(d => {
      // 深度拷贝 location
      originalLocations.set(d.deviceNum, d.location ? { ...toRaw(d.location) } : undefined)
    })
  }

  const cancelEditing = () => {
    // 还原所有设备位置
    pageDevices.devices.value.forEach(d => {
      if (originalLocations.has(d.deviceNum)) {
        d.location = originalLocations.get(d.deviceNum)
      }
    })
    triggerRef(pageDevices.devices)
    isEditing.value = false
    originalLocations.clear()
    
    // 关键修复：确保地图交互恢复
    const m = pageMap.map.value
    if (m && m.dragPan) m.dragPan.enable()
  }

  const saveEditing = async () => {
    isSaving.value = true
    try {
      const changedDevices: IMyDeviceRecord[] = []
      
      pageDevices.devices.value.forEach(d => {
        const original = originalLocations.get(d.deviceNum)
        const current = d.location
        
        // 比较是否发生变化
        const hasChanged = 
          (!original && current) || 
          (original && !current) ||
          (original && current && (original.latitude !== current.latitude || original.longitude !== current.longitude))
          
        if (hasChanged && current) {
          changedDevices.push(toRaw(d))
        }
      })

      // 并行调用 API 更新
      await Promise.all(changedDevices.map(d => 
        updateDeviceLocationApi(d.id, d.location!)
      ))

      isEditing.value = false
      originalLocations.clear()

      // 关键修复：确保地图交互恢复
      const m = pageMap.map.value
      if (m && m.dragPan) m.dragPan.enable()
    } finally {
      isSaving.value = false
    }
  }

  /**
   * 被 Marker 拖拽事件调用，更新内存中的经纬度
   */
  const updateDeviceCoords = (deviceNum: number, lng: number, lat: number) => {
    const device = pageDevices.devices.value.find(d => d.deviceNum === deviceNum)
    if (device) {
      device.location = { longitude: lng, latitude: lat }
      // 此处不 triggerRef(pageDevices.devices) 以免引起整个 Marker 列表重绘导致拖拽闪烁
      // Marker 自身位置由 Marker.setLngLat 在事件处理函数中直接更新
    }
  }

  return {
    isEditing,
    isSaving,
    startEditing,
    cancelEditing,
    saveEditing,
    updateDeviceCoords
  }
}
