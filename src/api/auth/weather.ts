/**
 * 天气接口：GET /api/v1/auth/weather，参数 lat、lon，返回省市区及天气信息。
 */
import gatewayService from '@/http'

/** 天气详情 */
export interface IWeatherInfos {
  humidity: number
  temperature: number
  weather: string
  wind_direction: string
  wind_power: string
}

/** GET /api/v1/auth/weather 返回的 data */
export interface IWeatherData {
  city: string
  district: string
  infos: IWeatherInfos
  province: string
  update_time: string
}

/** 请求参数 */
export interface IWeatherParams {
  lat: number
  lon: number
}

/** 获取天气（需登录；响应拦截器已解包为 data） */
export function getWeatherApi(params: IWeatherParams): Promise<IWeatherData> {
  return gatewayService.get('/v1/auth/weather', { params }) as Promise<IWeatherData>
}
