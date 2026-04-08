/**
 * 设备类型统计接口：GET /api/v1/auth/my/devices/type-stats。
 * 参数 siteCode 园区编码数组，为空则查询所有园区。
 */
import gatewayService from '@/http'

/** 单条统计 */
export interface IDeviceTypeStatItem {
  count: number
  deviceType: string
}

/** 请求参数 */
export interface IDeviceTypeStatsParams {
  /** 园区编码数组，不传或空数组则查询所有园区 */
  siteCode?: string[]
}

/** 获取设备类型统计（需登录；响应拦截器已解包为 data） */
export function getDeviceTypeStatsApi(
  params?: IDeviceTypeStatsParams,
): Promise<IDeviceTypeStatItem[]> {
  return gatewayService.get('/v1/auth/my/devices/type-stats', {
    params,
  }) as Promise<IDeviceTypeStatItem[]>
}
