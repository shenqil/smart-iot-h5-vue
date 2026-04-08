/**
 * 登录接口：POST /api/v1/public/login，请求体 username/password，返回 accessToken、companies、info。
 */
import type { AxiosRequestConfig } from "axios"
import gatewayService from "@/http"
import type { IUserInfo, ICompany } from "@/types/user"

/** 登录请求体：POST /api/v1/public/login */
export interface ILoginParams {
  username: string
  password: string
}

/** 登录成功后的 data */
export interface ILoginData {
  accessToken: string
  companies: ICompany[]
  info: IUserInfo
}

/** 登录接口：公开接口，无需 token（响应拦截器已解包为 data） */
export function loginApi(
  data: ILoginParams,
  config?: AxiosRequestConfig<ILoginParams>,
): Promise<ILoginData> {
  return gatewayService.post('/v1/public/login', data, config) as Promise<ILoginData>
}
