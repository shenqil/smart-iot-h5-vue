/**
 * 小程序菜单接口：GET /api/v1/auth/miniprogram-menus/all，无参数，返回菜单列表。
 */
import gatewayService from '@/http'

/** 菜单项 */
export interface IMiniprogramMenuItem {
  code: string
  createdAt: number
  id: number
  image: string
  properties: number[]
  sort: number
  status: number
  subTitle: string
  title: string
  updatedAt: number
}

/** 获取全部小程序菜单（需登录；响应拦截器已解包为 data） */
export function getMiniprogramMenusAllApi(): Promise<IMiniprogramMenuItem[]> {
  return gatewayService.get('/v1/auth/miniprogram-menus/all') as Promise<IMiniprogramMenuItem[]>
}
