import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  getMySitesApi,
  updateSitePropertiesApi,
  type IMySiteRecord,
  type ISiteProperties,
  type IGeoFence,
} from '@/api/auth/mySites'
import { getWeatherApi, type IWeatherData } from '@/api/auth/weather'
import { getCachedSiteCode, setCachedSiteCode } from '@/utils/deviceCache'
import { type IMyDeviceRecord } from '@/api/auth/myDevices'

export type LoadingStatus = 'idle' | 'pending' | 'fulfilled' | 'rejected'

/**
 * 设备状态管理 Store
 * 职责：负责园区、设备、天气的状态维护与异步加载
 */
export const useDeviceStore = defineStore('device', () => {
  // --- State ---
  const selectedSite = ref<IMySiteRecord | null>(null)
  const selectedDevice = ref<IMyDeviceRecord | null>(null)
  const deviceLoading = ref(false)
  const weatherData = ref<IWeatherData | null>(null)
  const status = ref<LoadingStatus>('idle')

  // --- Getters ---

  /** 有效传感器列表：过滤掉没有 standardId 的配置 */
  const effectiveSensors = computed(() => {
    return selectedDevice.value?.sensors?.filter((s) => !!s.standardId) ?? []
  })

  /** 有效继电器列表：过滤掉没有 standardId 的配置 */
  const effectiveRelays = computed(() => {
    return selectedDevice.value?.relays?.filter((r) => !!r.standardId) ?? []
  })

  /** 摄像头配置 */
  const cameraConfig = computed(() => {
    return selectedDevice.value?.cameraConfig ?? null
  })

  /** 当前园区 Properties */
  const siteProperties = computed<ISiteProperties | null>(() => {
    return selectedSite.value?.properties ?? null
  })

  /** 当前园区电子围栏 */
  const geoFences = computed<IGeoFence[]>(() => {
    return siteProperties.value?.geo_fences ?? []
  })

  // --- Private Helpers ---

  /** 坐标有效性检查 */
  function isValidCoord(lat?: number, lon?: number): boolean {
    return (
      typeof lat === 'number' &&
      typeof lon === 'number' &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    )
  }

  /** 获取天气数据 */
  async function fetchWeather(site: IMySiteRecord): Promise<IWeatherData | null> {
    if (!isValidCoord(site.latitude, site.longitude)) return null
    try {
      return await getWeatherApi({ lat: site.latitude, lon: site.longitude })
    } catch (e) {
      console.warn('[DeviceStore] Weather fetch failed:', e)
      return null
    }
  }

  /** 解析园区：缓存优先 -> 列表首个兜底 */
  async function resolveSite(cid: number): Promise<IMySiteRecord | null> {
    const cachedCode = getCachedSiteCode(cid)
    if (cachedCode) {
      const res = await getMySitesApi({ siteCode: cachedCode, pageNumber: 1, pageSize: 1 })
      if (res.records?.[0]?.code === cachedCode) return res.records[0]
    }
    const res = await getMySitesApi({ pageNumber: 1, pageSize: 1 })
    return res.records?.[0] ?? null
  }

  // --- Actions ---

  /**
   * 初始化设备上下文
   * @param cid 企业 ID
   */
  async function initContext(cid: number) {
    status.value = 'pending'
    try {
      // 1. 解析园区
      const site = await resolveSite(cid)
      selectedSite.value = site

      if (!site) {
        selectedDevice.value = null
        weatherData.value = null
        status.value = 'fulfilled'
        return
      }

      setCachedSiteCode(cid, site.code)

      // 2. 解析天气，设备设为空
      const weather = await fetchWeather(site)

      selectedDevice.value = null
      weatherData.value = weather

      status.value = 'fulfilled'
    } catch (err) {
      status.value = 'rejected'
      console.error('[DeviceStore] initContext failed:', err)
    }
  }

  /**
   * 切换园区
   * @param cid 企业 ID
   * @param site 目标园区
   */
  async function changeSite(cid: number, site: IMySiteRecord | null) {
    selectedSite.value = site
    setCachedSiteCode(cid, site?.code ?? null)

    // 立即重置关联数据
    selectedDevice.value = null
    weatherData.value = null

    if (!site) return

    status.value = 'pending'
    try {
      const weather = await fetchWeather(site)
      selectedDevice.value = null
      weatherData.value = weather
      status.value = 'fulfilled'
    } catch (err) {
      status.value = 'rejected'
      console.error('[DeviceStore] changeSite failed:', err)
    }
  }

  /**
   * 切换设备
   * @param device 目标设备
   */
  function changeDevice(device: IMyDeviceRecord | null) {
    selectedDevice.value = device
  }

  /**
   * 更新当前园区的电子围栏
   * @param fences 新的电子围栏数据
   */
  async function updateGeoFences(fences: IGeoFence[]) {
    const site = selectedSite.value
    if (!site) throw new Error('未选择园区')

    const merged: ISiteProperties = {
      ...site.properties,
      geo_fences: fences,
    }

    await updateSitePropertiesApi(site.siteId, merged)
    selectedSite.value = { ...site, properties: merged }
  }

  /**
   * 清理上下文
   */
  function clearContext() {
    selectedSite.value = null
    selectedDevice.value = null
    weatherData.value = null
    status.value = 'idle'
  }

  return {
    selectedSite,
    selectedDevice,
    deviceLoading,
    weatherData,
    status,
    effectiveSensors,
    effectiveRelays,
    cameraConfig,
    siteProperties,
    geoFences,
    initContext,
    changeSite,
    changeDevice,
    updateGeoFences,
    clearContext,
  }
})
