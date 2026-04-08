/**
 * HTTP 网关：基于 axios 的请求/响应拦截、统一错误提示与 ignoreErr 控制；
 * 约定 code=0 为成功并解包 data，导出 createGatewayService 与默认 gatewayService。
 */
import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'
import { Snackbar } from '@varlet/ui'
import { z } from 'zod'
import { getToken, getCurrentCompanyId } from '../utils/token'

/** 列表分页结构：totalCount 总数，records 当前页数据 */
export interface IListData<T> {
  totalCount: number
  records: T[]
}

/** 后端统一响应结构：code=0 成功，data 为泛型业务数据 */
export interface IApiResponse<T> {
  code: number
  data: T
  message: string
}

/** 网关实例初始化参数：baseURL、超时时间 */
type GatewayOptions = {
  baseURL: string
  timeout: number
}

/** 扩展 Axios 实例以支持校验 */
export interface ValidatedAxiosInstance extends AxiosInstance {
  validatedGet<T>(url: string, schema: z.ZodSchema<T>, config?: AxiosRequestConfig): Promise<T>
  validatedPost<T>(
    url: string,
    schema: z.ZodSchema<T>,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T>
  validatedPut<T>(
    url: string,
    schema: z.ZodSchema<T>,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T>
  validatedDelete<T>(url: string, schema: z.ZodSchema<T>, config?: AxiosRequestConfig): Promise<T>
}

/** 是否需要对本次请求做全局错误 Toast（请求头无 ignoreErr 则需要） */
function shouldToastError(config?: Pick<AxiosRequestConfig, 'headers'>): boolean {
  const headers = config?.headers
  if (!headers) return true

  if (headers instanceof AxiosHeaders) {
    const hasIgnoreErr =
      headers.get('ignoreErr') !== undefined || headers.get('ignoreerr') !== undefined
    return !hasIgnoreErr
  }

  const plainHeaders = headers as Record<string, unknown>
  const hasIgnoreErr = 'ignoreErr' in plainHeaders || 'ignoreerr' in plainHeaders
  return !hasIgnoreErr
}

/** 使用 Varlet Snackbar 展示错误文案，空则显示「未知错误」 */
function showError(message?: string): void {
  const text = message?.trim() || '未知错误'
  Snackbar({
    content: text,
    type: 'error',
  })
}

/** 根据错误类型返回用户可读的提示文案（超时、断网、4xx/5xx 等） */
function resolveAxiosErrorMessage(error: AxiosError<IApiResponse<unknown>>): string {
  const serverMessage = error.response?.data?.message?.trim()
  if (serverMessage) return serverMessage

  if (error.code === 'ECONNABORTED' || error.message.toLowerCase().includes('timeout')) {
    return '请求超时，请稍后重试'
  }

  if (error.code === 'ERR_NETWORK') {
    return '网络异常，请检查网络连接'
  }

  const status = error.response?.status
  if (status === 401) return '登录已过期，请重新登录'
  if (status === 403) return '暂无权限访问该资源'
  if (status === 404) return '请求地址不存在'
  if (status !== undefined && status >= 500) return '服务开小差了，请稍后重试'

  return error.message || '未知错误'
}

/** 创建网关实例：挂载请求 token、响应解包与错误提示拦截器，返回 axios 实例 */
function createGatewayService(options: GatewayOptions): ValidatedAxiosInstance {
  const client = axios.create({
    baseURL: options.baseURL,
    timeout: options.timeout,
    paramsSerializer: {
      indexes: null, // 序列化数组时不添加索引或中括号，即 siteCode=1&siteCode=2
    },
  }) as ValidatedAxiosInstance

  // 请求拦截：自动附带 token、当前企业 id（X-Company-ID，来自 smart_iot_current_company_id）
  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const headers = new AxiosHeaders(config.headers)
    const token = getToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    const companyId = getCurrentCompanyId()
    if (companyId != null) {
      headers.set('X-Company-ID', String(companyId))
    }
    config.headers = headers
    return config
  })

  client.interceptors.response.use(
    (response: AxiosResponse<IApiResponse<unknown>>) => {
      const result = response.data
      // 约定 code=0 视为成功，直接返回业务 data
      if (result.code === 0 || result.code === 200) {
        return result.data as never
      }

      if (shouldToastError(response.config)) {
        showError(result.message)
      }
      return Promise.reject(result)
    },
    (error: AxiosError<IApiResponse<unknown>>) => {
      // 如果是手动取消请求，则不弹出任何错误提示
      if (axios.isCancel(error)) {
        return Promise.reject(error)
      }

      // 网络层错误分场景提示：超时、断网、状态码等
      const message = resolveAxiosErrorMessage(error)
      if (shouldToastError(error.config)) {
        showError(message)
      }
      return Promise.reject(error)
    },
  )

  /** 封装带校验的 GET */
  client.validatedGet = async function <T>(
    url: string,
    schema: z.ZodSchema<T>,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const data = await this.get(url, config)
    const result = schema.safeParse(data)
    if (!result.success) {
      console.warn(`[API Schema Warning] GET ${url}:`, result.error.format())
      return data as T
    }
    return result.data
  }

  /** 封装带校验的 POST */
  client.validatedPost = async function <T>(
    url: string,
    schema: z.ZodSchema<T>,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const resData = await this.post(url, data, config)
    const result = schema.safeParse(resData)
    if (!result.success) {
      console.warn(`[API Schema Warning] POST ${url}:`, result.error.format())
      return resData as T
    }
    return result.data
  }

  /** 封装带校验的 PUT */
  client.validatedPut = async function <T>(
    url: string,
    schema: z.ZodSchema<T>,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const resData = await this.put(url, data, config)
    const result = schema.safeParse(resData)
    if (!result.success) {
      console.warn(`[API Schema Warning] PUT ${url}:`, result.error.format())
      return resData as T
    }
    return result.data
  }

  /** 封装带校验的 DELETE */
  client.validatedDelete = async function <T>(
    url: string,
    schema: z.ZodSchema<T>,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const resData = await this.delete(url, config)
    const result = schema.safeParse(resData)
    if (!result.success) {
      console.warn(`[API Schema Warning] DELETE ${url}:`, result.error.format())
      return resData as T
    }
    return result.data
  }

  return client
}

/** 默认网关实例：baseURL 来自环境变量，默认 /api（走 Vite 代理），超时 10s */
export const gatewayService = createGatewayService({
  baseURL: (import.meta.env.VITE_API_BASE_URL as string) || '/api',
  timeout: 10000,
})

export default gatewayService
