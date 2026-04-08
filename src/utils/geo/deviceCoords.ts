/**
 * 设备 / 地图用经纬度校验与解析（WGS84）
 */
import type { IMyDeviceRecord } from '@/api/auth/myDevices'

/** 纬度合法范围（度） */
export const LATITUDE_MIN = -90
export const LATITUDE_MAX = 90

/** 经度合法范围（度） */
export const LONGITUDE_MIN = -180
export const LONGITUDE_MAX = 180

/**
 * 将接口/表单等处的值解析为有限数字；无法解析则为 `null`。
 * 兼容运行时以字符串下发的 JSON。
 */
export function parseLatLngComponent(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }
  if (typeof value === 'string') {
    const t = value.trim()
    if (t === '') return null
    const n = Number(t)
    return Number.isFinite(n) ? n : null
  }
  return null
}

/** 纬度是否在 [-90, 90] 内且为有限数 */
export function isValidLatitude(lat: number): boolean {
  return Number.isFinite(lat) && lat >= LATITUDE_MIN && lat <= LATITUDE_MAX
}

/** 经度是否在 [-180, 180] 内且为有限数 */
export function isValidLongitude(lng: number): boolean {
  return Number.isFinite(lng) && lng >= LONGITUDE_MIN && lng <= LONGITUDE_MAX
}

/** 已解析的纬经度对是否可用于设备点位（含范围与 (0,0) 占位排除） */
function isValidParsedLatLngPair(la: number, ln: number): boolean {
  if (!isValidLatitude(la) || !isValidLongitude(ln)) return false
  if (la === 0 && ln === 0) return false
  return true
}

/**
 * 合法则返回 MapLibre / GeoJSON 顺序 `[lng, lat]`，否则 `null`。
 * 可用于园区中心、设备等任意纬经度字段。
 */
export function getLngLatTupleOrNull(lat: unknown, lng: unknown): [number, number] | null {
  const la = parseLatLngComponent(lat)
  const ln = parseLatLngComponent(lng)
  if (la === null || ln === null || !isValidParsedLatLngPair(la, ln)) return null
  return [ln, la]
}

/**
 * 判断一对经纬度是否可作为设备位置使用：
 * - 能解析为有限数
 * - 纬度、经度均在 WGS84 合法范围内
 * - `(0, 0)` 视为无效占位（与历史逻辑一致，避免「空坐标」落在几内亚湾）
 */
export function isValidDeviceLatLng(lat?: unknown, lng?: unknown): boolean {
  return getLngLatTupleOrNull(lat, lng) !== null
}

/** 设备 `location` 合法则 `[lng, lat]`，否则 `null`（不向园区中心回退） */
export function getDeviceLngLatOrNull(d: IMyDeviceRecord): [number, number] | null {
  const loc = d.location
  if (!loc) return null
  return getLngLatTupleOrNull(loc.latitude, loc.longitude)
}
