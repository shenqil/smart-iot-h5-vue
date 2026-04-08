/**
 * 地图实例管理 Hook
 * 负责地图的初始化、销毁和生命周期管理；当前选中园区的中心坐标 `siteCoords` 也在此计算并随园区变化 flyTo。
 */
import maplibregl from 'maplibre-gl'
import type { Map as MaplibreMap } from 'maplibre-gl'
import type { ComputedRef, Ref, ShallowRef } from 'vue'
import { computed, nextTick, onUnmounted, shallowRef, unref, watch } from 'vue'
import { useDeviceStore } from '@/stores/device'
import { getLngLatTupleOrNull } from '@/utils/geo/deviceCoords'
import 'maplibre-gl/dist/maplibre-gl.css'

/** 与 useTemplateRef / template ref 对齐 */
export type MapContainerRef = Readonly<ShallowRef<HTMLDivElement | null>>

/** 天地图 API Key */
const TDT_KEY = (import.meta.env.VITE_TDT_KEY as string)

/** 天地图瓦片 URL 生成 */
const tdtTile = (layer: string) =>
  `https://t0.tianditu.gov.cn/${layer}_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${TDT_KEY}`

export interface IUseMapInstanceOptions {
  /** 地图容器 ref */
  mapRef: MapContainerRef | Ref<HTMLDivElement | null | undefined>
  /** 有园区中心时的初始/默认缩放 */
  initialZoom?: number
  /** 地图加载完成回调 */
  onLoad?: () => void
}

/** `useMapInstance` 返回值，经 Context 的 `pageMap` 注入子组件 */
export interface UseMapInstanceReturn {
  map: ShallowRef<MaplibreMap | null>
  mapRef: MapContainerRef | Ref<HTMLDivElement | null | undefined>
  /** 当前选中园区中心 [lng, lat]，无有效园区时为 null */
  siteCoords: ComputedRef<[number, number] | null>
  /**
   * 地图 `load` 完成时的毫秒时间戳（`Date.now()`）；未加载或已销毁为 `null`
   */
  mapLoadedAt: Ref<number | null>
  flyTo: (center: [number, number], zoom?: number) => void
}

export function useMapInstance(options: IUseMapInstanceOptions): UseMapInstanceReturn {
  const { mapRef, initialZoom = 15, onLoad } = options
  const deviceStore = useDeviceStore()
  const map = shallowRef<MaplibreMap | null>(null)
  const mapLoadedAt = shallowRef<number | null>(null)

  const siteCoords = computed((): [number, number] | null => {
    const s = deviceStore.selectedSite
    if (!s) return null
    return getLngLatTupleOrNull(s.latitude, s.longitude)
  })

  /**
   * 初始化地图实例
   */
  const initMap = async () => {
    if (!mapRef.value || map.value) return

    await nextTick()

    const center = siteCoords.value ?? [116.397, 39.909]
    const zoom = siteCoords.value ? initialZoom : 4

    map.value = new maplibregl.Map({
      container: mapRef.value,
      center,
      zoom,
      attributionControl: false,
      style: {
        version: 8,
        sources: {
          'tdt-img': { type: 'raster', tiles: [tdtTile('img')], tileSize: 256 },
          'tdt-cia': { type: 'raster', tiles: [tdtTile('cia')], tileSize: 256 },
        },
        layers: [
          { id: 'tdt-img', type: 'raster', source: 'tdt-img' },
          { id: 'tdt-cia', type: 'raster', source: 'tdt-cia' },
        ],
      },
    })

    map.value.once('load', () => {
      mapLoadedAt.value = Date.now()
      onLoad?.()
    })
  }

  /**
   * 地图飞向指定坐标
   */
  const flyTo = (center: [number, number], zoom = 16) => {
    map.value?.flyTo({
      center,
      zoom,
      speed: 1.5,
      curve: 1,
      essential: true,
    })
  }

  /**
   * 销毁地图实例
   */
  const destroyMap = () => {
    map.value?.remove()
    map.value = null
    mapLoadedAt.value = null
  }

  watch(siteCoords, (coords) => {
    if (coords && map.value) {
      flyTo(coords)
    }
  })

  /** 容器就绪后自动初始化（替代页面内 onActivated 里手动 initMap） */
  watch(
    () => unref(mapRef),
    () => {
      void initMap()
    },
    { flush: 'post' },
  )

  onUnmounted(() => {
    destroyMap()
  })

  return {
    map,
    mapRef,
    siteCoords,
    mapLoadedAt,
    flyTo,
  }
}
