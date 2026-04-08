import gatewayService from '@/http'
import { withSingletonPromise } from '@/utils/promise'

/** 设备类型项 */
export interface IDeviceTypeItem {
  createdAt: number
  description: string
  icon: string
  name: string
  schema: number[]
  type: string
  updatedAt: number
}

/** 获取全部设备类型（内部原始请求） */
function _getDeviceTypesAllApi(): Promise<IDeviceTypeItem[]> {
  return gatewayService.get('/v1/auth/device-types/all') as Promise<IDeviceTypeItem[]>
}

/** 
 * 获取全部设备类型（增强版单例执行）
 * 1. 结果缓存：数据一旦获取终身缓存（当前会话）
 * 2. 请求合并：并发调用时，仅发起一次真实网络请求
 */
export const getDeviceTypesAllApi = withSingletonPromise(_getDeviceTypesAllApi)
