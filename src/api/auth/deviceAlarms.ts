/**
 * 设备告警接口：
 * - GET /api/v1/auth/device-alarms 告警列表查询（支持分页与多条件筛选）
 * - POST /api/v1/auth/device-alarms/batch-process 批量处理告警
 */
import gatewayService from '@/http'
import type { IListData } from '@/http'

/** 告警记录 */
export interface IDeviceAlarmRecord {
  id: number
  /** 告警级别：1-紧急 2-重要 3-警告 4-信息 */
  alarmLevel: number
  /** 告警类型 */
  alarmType: string
  /** 告警子类型 */
  alarmSubType: string
  /** 企业 ID */
  enterpriseId: string
  /** 设备 ID */
  deviceId: string
  /** 设备名称 */
  deviceName: string
  /** 告警描述 */
  description: string
  /** 当前值 */
  value: string
  /** 阈值 */
  threshold: string
  /** 是否已处理：0-未处理 1-已处理 */
  isProcessed: number
  /** 处理人 ID，可为空 */
  processedBy?: number
  /** 处理人姓名 */
  processorName: string
  /** 处理备注 */
  processRemark: string
  /** 处理时间（时间戳或后端定义的时间格式，可为空） */
  processedAt?: number
  /** 创建时间（时间戳） */
  createdAt: number
}

/** 告警搜索请求参数（与后端 DeviceAlarmSearchRequest 对应） */
export interface IDeviceAlarmSearchParams {
  /** 模糊搜索：设备名称、设备ID */
  q?: string
  /** 企业 ID */
  enterpriseId?: string
  /** 设备 ID */
  deviceId?: string
  /** 园区编码 */
  siteCode?: string
  /** 告警类型 */
  alarmType?: string
  /** 告警级别：1-紧急 2-重要 3-警告 4-信息 */
  alarmLevel?: 1 | 2 | 3 | 4
  /** 是否已处理：0-未处理 1-已处理 */
  isProcessed?: 0 | 1
  /** 处理人 ID */
  processedBy?: number
  /** 开始时间（创建时间，时间戳） */
  startTime?: number
  /** 结束时间（创建时间，时间戳） */
  endTime?: number
  /** 分页页码 */
  pageNumber: number
  /** 每页条数 */
  pageSize: number
}

/** 获取设备告警列表（需登录；响应拦截器已解包为 data） */
export function getDeviceAlarmsApi(
  params: IDeviceAlarmSearchParams,
): Promise<IListData<IDeviceAlarmRecord>> {
  return gatewayService.get('/v1/auth/device-alarms', {
    params,
  }) as Promise<IListData<IDeviceAlarmRecord>>
}

/** 批量处理告警请求体（与后端 DeviceAlarmBatchProcessRequest 对应） */
export interface IDeviceAlarmBatchProcessRequest {
  /** 告警 ID 列表，为空或不传时一键处理所有 */
  ids?: number[]
  /** 处理人姓名 */
  processorName: string
  /** 处理备注 */
  processRemark?: string
}

/** 批量处理告警响应体 */
export interface IDeviceAlarmBatchProcessResponse {
  processedCount: number
}

/** 批量处理告警（需登录） */
export function batchProcessDeviceAlarmsApi(
  data: IDeviceAlarmBatchProcessRequest,
): Promise<IDeviceAlarmBatchProcessResponse> {
  return gatewayService.post(
    '/v1/auth/device-alarms/batch-process',
    data,
  ) as Promise<IDeviceAlarmBatchProcessResponse>
}

