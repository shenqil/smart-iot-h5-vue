/**
 * 我的设备接口：GET /api/v1/auth/my/devices
 */
import type { AxiosRequestConfig } from 'axios'
import { z } from 'zod'
import gatewayService from '@/http'
import type { IListData } from '@/http'

// --- Zod 模型定义 ---

/** 传感器 Schema (容错处理) */
export const sensorSchema = z.object({
  channelNum: z.number(),
  displayName: z.string(),
  unit: z.string().default(''),
  url: z.string().optional(),
  standardId: z.number().optional(),
  standardName: z.string().optional(),
  resolution: z.number().default(0.01),
  // 容错处理：currentValue 可能是 null, string, 或不存在
  currentValue: z.coerce.number().nullable().default(0),
})

/** 继电器数据 Schema */
export const relayDataSchema = z.object({
  value: z.coerce.number().default(0),
  timestamp: z.number().nullable().default(0),
})

/** 实时数据响应 Schema */
export const deviceRealTimeSchema = z.object({
  sensor_data: z.record(z.string(), z.coerce.number().nullable().default(0)),
  relay_data: z.record(z.string(), relayDataSchema),
  timestamp: z.number(),
})

/** 设备位置 Schema */
export const deviceLocationSchema = z.object({
  latitude: z.number().default(0),
  longitude: z.number().default(0),
})

/** 萤石云播放所需配置 */
export const cameraConfigSchema = z.object({
  appKey: z.string().optional(),
  secret: z.string().optional(),
  serialNumber: z.string().optional(),
  channelNumber: z.union([z.string(), z.number()]).optional(),
  /** 云台/设备子类型等，供控制面板区分 */
  type: z.string().optional(),
})

/** 继电器通道 Schema（与传感器字段风格一致） */
export const relaySchema = z.object({
  channelNum: z.number(),
  displayName: z.string().optional(),
  standardId: z.number().optional(),
  standardName: z.string().optional(),
  url: z.string().optional(),
})

/** 设备记录 Schema */
export const deviceRecordSchema = z.object({
  id: z.number(),
  deviceNum: z.coerce.number(),
  name: z.string().default('未命名设备'),
  description: z.string().default(''),
  deviceType: z.string(),
  location: deviceLocationSchema.optional(),
  /** 接口可能返回 online，与 active 均表示在线 */
  status: z.enum(['active', 'inactive', 'online']).default('inactive'),
  sensors: z.array(sensorSchema).default([]),
  relays: z.array(relaySchema).default([]),
  coverImage: z.string().default(''),
  macAddress: z.string().optional(),
  simCard: z.string().optional(),
  address: z.coerce.number().optional(),
  readInterval: z.number().optional(),
  cameraConfig: cameraConfigSchema.optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

/** 设备列表分页响应 Schema */
export const deviceListSchema = z.object({
  totalCount: z.number().default(0),
  records: z.array(deviceRecordSchema).default([]),
})

// --- 类型导出 (基于 Zod 推导) ---

export type IDeviceSensor = z.infer<typeof sensorSchema>
export type IDeviceRelay = z.infer<typeof relaySchema>
export type IDeviceLocation = z.infer<typeof deviceLocationSchema>
export type IDeviceCameraConfig = z.infer<typeof cameraConfigSchema>
export type IMyDeviceRecord = z.infer<typeof deviceRecordSchema>
export type IDeviceRealTimeData = z.infer<typeof deviceRealTimeSchema>
export type IRelayData = z.infer<typeof relayDataSchema>
/** 有效传感器 + 实时接口映射后的 currentValue */
export type ISensorWithData = IDeviceSensor
/** 有效继电器 + 实时接口映射后的 value / timestamp */
export type IRelayWithData = IDeviceRelay & {
  currentValue: number | null
  timestamp: number | null
}

// --- API 接口 (使用 validatedGet) ---

/** 请求参数接口 */
export interface IMyDevicesParams {
  siteCode?: string[]
  deviceType?: string[]
  deviceName?: string
  q?: string
  pageNumber: number
  pageSize: number
}

/** 获取我的设备列表 (带契约校验) */
export function getMyDevicesApi(
  params: IMyDevicesParams,
  config?: AxiosRequestConfig,
): Promise<IListData<IMyDeviceRecord>> {
  return gatewayService.validatedGet('/v1/auth/my/devices', deviceListSchema, {
    params,
    ...config,
  }) as Promise<IListData<IMyDeviceRecord>>
}

/** 获取设备实时数据 (带契约校验) */
export function getDeviceRealTimeApi(deviceSN: string): Promise<IDeviceRealTimeData> {
  return gatewayService.validatedGet(`/v1/auth/my/device/${deviceSN}/realtime`, deviceRealTimeSchema)
}

/** 继电器控制请求 */
export interface IRelaySwitchRequest {
  deviceSN: string
  relayIndex: number
  isOpen: boolean
  operator: string
}

/** 切换继电器状态 */
export function relaySwitchApi(data: IRelaySwitchRequest): Promise<void> {
  return gatewayService.post('/v1/auth/my/device/relay/switch', data)
}

/** 更新设备地理位置 */
export function updateDeviceLocationApi(id: number, location: IDeviceLocation): Promise<void> {
  return gatewayService.put(`/v1/auth/devices/${id}/location`, { location })
}

// ... 历史数据接口建议后续也按此模式重构

/** 传感器历史数据请求参数 */
export interface ISensorHistoryParams {
  /** 设备序列号 */
  deviceSN: string
  /** 开始时间(秒级时间戳) */
  startTime?: number
  /** 结束时间(秒级时间戳) */
  endTime?: number
  /** 需要查询的传感器列名(可选，如 ["S-1", "S-2"]) */
  columns?: string[]
  /** 时间间隔(分钟) */
  interval?: number
  /** 页码 */
  pageNumber?: number
  /** 每页条数 */
  pageSize?: number
}

/** 传感器历史数据记录 (S-1 到 S-16 为动态列) */
export interface ISensorHistoryRecord extends Record<string, number | string> {
  /** 纳秒级时间戳 */
  bin_time: number
  /** 设备序列号 */
  device_sn: string
  /** 秒级时间戳 */
  time_s: number
}

/** 获取设备传感器历史数据 (需登录) */
export function getDeviceSensorHistoryApi(
  params: ISensorHistoryParams,
  config?: AxiosRequestConfig,
): Promise<ISensorHistoryRecord[]> {
  return gatewayService.get('/v1/auth/my/device/sensors/history', {
    params,
    ...config,
  })
}

/** 传感器对比请求参数 */
export interface ISensorComparisonParams {
  /** 设备序列号 */
  deviceSN: string
  /** 对比类型: day/month */
  type: 'day' | 'month'
  /** 基准时间戳(毫秒级) */
  timestamp: number
  /** 需要对比的传感器列名(如 ["S-1"]) */
  columns: string[]
}

/** 传感器对比结果 */
export interface ISensorComparisonResult {
  /** 当前周期数据 */
  currentData: ISensorHistoryRecord[]
  /** 对比周期数据 */
  compareData: ISensorHistoryRecord[]
}

/** 获取设备传感器对比数据 (需登录) */
export function getDeviceSensorComparisonApi(
  params: ISensorComparisonParams,
  config?: AxiosRequestConfig,
): Promise<ISensorComparisonResult> {
  return gatewayService.get('/v1/auth/my/device/sensors/comparison', {
    params,
    ...config,
  })
}
