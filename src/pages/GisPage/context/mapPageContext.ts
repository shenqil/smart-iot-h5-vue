/**
 * 地图页 provide/inject（由 GisPage setup 中 provide，勿单独使用 Provider 组件）
 */
import { inject, type InjectionKey } from 'vue'
import type { UseGisPageDevicesReturn } from '../hooks/useGisPageDevices'
import type { UseMapInstanceReturn } from '../hooks/useMapInstance'
import type { useFenceEditor } from '../hooks/useFenceEditor'
import type { useLocationEditor } from '../hooks/useLocationEditor'

export interface IMapContext {
  /**
   * 地图实例域：`map` / `mapRef` / `siteCoords` / `mapLoadedAt` / `flyTo`（初始化与销毁在 hook 内部完成）。
   */
  pageMap: UseMapInstanceReturn
  /**
   * 设备域：列表、选中、`setSelectedDevice` / `setSelectedDeviceBySN`。
   */
  pageDevices: UseGisPageDevicesReturn
  /**
   * 电子围栏编辑域
   */
  pageFenceEditor: ReturnType<typeof useFenceEditor>
  /**
   * 设备位置编辑域
   */
  pageLocationEditor: ReturnType<typeof useLocationEditor>
}

export const MapContextKey: InjectionKey<IMapContext> = Symbol('GisMapPageContext')

export function useMapContext(): IMapContext {
  const ctx = inject(MapContextKey)
  if (!ctx) {
    throw new Error('useMapContext must be used within GisPage')
  }
  return ctx
}
