/**
 * 园区相关接口
 */
import gatewayService from '@/http'
import type { IListData } from '@/http'

/** 园区 Properties 中的电子围栏 */
export type IGeoFence = GeoJSON.Feature

/** 园区 Properties 结构 */
export interface ISiteProperties {
  geo_fences?: IGeoFence[]
  [key: string]: unknown
}

/** 园区记录 */
export interface IMySiteRecord {
  siteId: number
  address: string
  city: string
  code: string
  coverImage: string
  createdAt: number
  description: string
  district: string
  images: string[]
  latitude: number
  longitude: number
  name: string
  postalCode: string
  properties: ISiteProperties | null
  province: string
  title: string
  type: string
  updatedAt: number
}

/** 园区更新请求 */
export interface ISiteUpdateRequest {
  name?: string
  title?: string
  description?: string
  address?: string
  province?: string
  city?: string
  district?: string
  postalCode?: string
  longitude?: number
  latitude?: number
  type?: string
  status?: 'active' | 'inactive' | 'under_construction'
  coverImage?: string
  images?: string[]
  properties?: ISiteProperties
}

/** 列表请求参数 */
export interface IMySitesParams {
  siteName?: string
  siteCode?: string
  pageNumber: number
  pageSize: number
}

/** 获取我的园区列表 */
export function getMySitesApi(params: IMySitesParams): Promise<IListData<IMySiteRecord>> {
  return gatewayService.get('/v1/auth/my/sites', {
    params,
  }) as Promise<IListData<IMySiteRecord>>
}

/** 更新园区信息 */
export function updateSiteApi(id: number, data: ISiteUpdateRequest): Promise<void> {
  return gatewayService.put(`/v1/auth/sites/${id}`, data) as Promise<void>
}

/** 仅更新园区 Properties */
export function updateSitePropertiesApi(
  id: number,
  properties: ISiteProperties,
): Promise<void> {
  return updateSiteApi(id, { properties })
}
