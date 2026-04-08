/**
 * 当前用户接口：GET /api/v1/auth/users/current，返回 companies、info。
 */
import type { IUserInfo, ICompany } from '@/types/user'
import axios from 'axios'
import gatewayService from '@/http'

/** GET /api/v1/auth/users/current 返回的 data */
export interface ICurrentUserData {
  companies: ICompany[]
  info: IUserInfo
}

/** 获取当前用户信息（需登录；响应拦截器已解包为 data） */
export function getCurrentUserApi(): Promise<ICurrentUserData> {
  return gatewayService.get('/v1/auth/users/current') as Promise<ICurrentUserData>
}

/** 用户性别 */
export type UserGender = 'male' | 'female' | 'unknown'

/** 更新当前用户个人信息请求体 */
export interface UserProfileUpdateRequest {
  nickname?: string
  email?: string
  phone?: string
  gender?: UserGender
  age?: number
  birthday?: string
  description?: string
  avatar?: string
}

/** 更新当前用户密码请求体 */
export interface UserPasswordUpdateRequest {
  oldPassword: string
  newPassword: string
}

/** 更新当前用户个人信息（需登录） */
export function updateCurrentUserProfileApi(data: UserProfileUpdateRequest): Promise<void> {
  return gatewayService.put('/v1/auth/users/current/profile', data) as Promise<void>
}

/** 更新当前用户密码（需登录） */
export function updateCurrentUserPasswordApi(data: UserPasswordUpdateRequest): Promise<void> {
  return gatewayService.put('/v1/auth/users/current/password', data) as Promise<void>
}

/** OSS STS 临时凭证 */
export interface ISTSConfig {
  ossAccessKeyId: string
  host: string
  signature: string
  policy: string
  dir: string
}

/** 获取 OSS STS 配置（需登录） */
export function getSTSConfigApi(
  params: { subDir: string },
  config?: { signal?: AbortSignal },
): Promise<ISTSConfig> {
  return gatewayService.get('/v1/auth/oss/sts', {
    params,
    signal: config?.signal,
  }) as Promise<ISTSConfig>
}

/** 正在上传的文件状态 */
export interface IUploadingFile {
  name: string
  size: number
  progress: number
  abortController: AbortController
}

/** 单文件上传结果：[url, fileName, fileSize] */
export type UploadResult = [string, string, number]

/** 上传单个文件到 OSS（直传，不经后端） */
export async function uploadSingleFile(
  file: File,
  uploadingFile: IUploadingFile,
  stsConfig: ISTSConfig,
  onProgress?: (progress: number) => void,
): Promise<UploadResult> {
  const formData = new FormData()
  formData.append('name', uploadingFile.name)
  formData.append('policy', stsConfig.policy)
  formData.append('OSSAccessKeyId', stsConfig.ossAccessKeyId)
  formData.append('success_action_status', '200')
  formData.append('signature', stsConfig.signature)
  formData.append('key', stsConfig.dir + uploadingFile.name)
  formData.append('file', file)

  await axios.post(stsConfig.host, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    signal: uploadingFile.abortController.signal,
    onUploadProgress: (e) => {
      if (e.progress) {
        uploadingFile.progress = e.progress
        onProgress?.(e.progress)
      }
    },
  })

  return [
    `${stsConfig.host}/${stsConfig.dir}${uploadingFile.name}`,
    uploadingFile.name,
    uploadingFile.size,
  ]
}

/**
 * 上传文件到 OSS（合并接口）：先获取 STS 凭证，再直传。
 * 返回 [url, fileName, fileSize]。
 */
export async function uploadFileApi(
  file: File,
  subDir: string,
  options?: { signal?: AbortSignal; onProgress?: (progress: number) => void },
): Promise<UploadResult> {
  const abortController = new AbortController()

  if (options?.signal) {
    options.signal.addEventListener('abort', () => abortController.abort(), { once: true })
  }

  const stsConfig = await getSTSConfigApi({ subDir }, { signal: abortController.signal })

  const uploadingFile: IUploadingFile = {
    name: file.name,
    size: file.size,
    progress: 0,
    abortController,
  }

  return uploadSingleFile(file, uploadingFile, stsConfig, options?.onProgress)
}
