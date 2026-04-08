import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import md5 from 'md5'
import type { ICompany, IUserInfo } from '@/types/user'
import type { ILoginParams } from '@/api/public/login'
import {
  clearCurrentCompanyId,
  clearToken,
  getCurrentCompanyId,
  setCurrentCompanyId as persistCurrentCompanyId,
  setToken,
} from '@/utils/token'
import { loginApi } from '@/api/public/login'
import { getCurrentUserApi } from '@/api/auth/currentUser'
import { getUni, isMiniProgram } from '@/utils/env'

/** 认证模块状态：用户信息、企业列表、当前企业 id 与登录请求状态 */
export interface IAuthState {
  userInfo: IUserInfo | null
  companies: ICompany[]
  currentCompanyId: number | null
  loginStatus: 'idle' | 'pending' | 'fulfilled' | 'rejected'
}

/** 从缓存或列表第一个解析当前企业 id，并持久化到 localStorage */
function resolveCurrentCompanyId(companies: ICompany[]): number | null {
  const cached = getCurrentCompanyId()
  const inList = cached !== null && companies.some((c) => c.id === cached)
  const id = inList ? cached : (companies[0]?.id ?? null)
  if (id !== null) persistCurrentCompanyId(id)
  return id
}

/** Vue 3 Composition 风格的 Pinia store */
export const useAuthStore = defineStore('auth', () => {
  // state
  const userInfo = ref<IUserInfo | null>(null)
  const companies = ref<ICompany[]>([])
  const currentCompanyId = ref<number | null>(null)
  const loginStatus = ref<IAuthState['loginStatus']>('idle')

  // getters
  const isLoggingIn = computed(() => loginStatus.value === 'pending')
  const isAuthed = computed(() => Boolean(userInfo.value && currentCompanyId.value))

  // actions
  const handleLoginSuccess = (payload: {
    accessToken?: string
    info: IUserInfo
    companies: ICompany[]
  }) => {
    if (payload.accessToken) {
      setToken(payload.accessToken)
    }
    userInfo.value = payload.info
    companies.value = payload.companies
    currentCompanyId.value = resolveCurrentCompanyId(payload.companies)
  }

  /** 登录：密码 md5 后调 loginApi，成功则写入 token 与 state */
  const login = async (params: ILoginParams) => {
    if (loginStatus.value === 'pending') return
    loginStatus.value = 'pending'
    try {
      const hashedPassword = md5(params.password.trim())
      const payload = await loginApi({
        username: params.username.trim(),
        password: hashedPassword,
      })
      handleLoginSuccess(payload)
      loginStatus.value = 'fulfilled'
    } catch (error) {
      loginStatus.value = 'rejected'
      console.error('[AuthStore] Login failed:', error)
    }
  }

  /** 获取/同步当前用户信息：用于路由守卫或页面初始化 */
  const fetchUserInfo = async () => {
    try {
      const data = await getCurrentUserApi()
      handleLoginSuccess({
        info: data.info,
        companies: data.companies,
      })
      return data
    } catch (error) {
      console.error('[AuthStore] FetchUserInfo failed:', error)
      logout() // 获取用户信息失败（如 token 失效），强制登出
    }
  }

  /** 刷新/拉取当前用户：更新企业与用户信息，并解析当前企业 */
  const setUserData = (payload: { companies: ICompany[]; info: IUserInfo }) => {
    companies.value = payload.companies
    userInfo.value = payload.info
    currentCompanyId.value = resolveCurrentCompanyId(payload.companies)
  }

  /** 切换当前企业并持久化到 localStorage */
  const setCurrentCompany = (companyId: number) => {
    currentCompanyId.value = companyId
    persistCurrentCompanyId(companyId)
  }

  /** 退出登录：清 token、清企业缓存、重置 state */
  const logout = () => {
    // 1. 如果是小程序环境，向小程序发送 logout 动作
    if (isMiniProgram()) {
      const uni = getUni()
      if (uni?.postMessage) {
        uni.postMessage({ data: { action: 'logout' } })
      }
    }

    // 2. 清理本地状态
    clearToken()
    clearCurrentCompanyId()
    userInfo.value = null
    companies.value = []
    currentCompanyId.value = null
    loginStatus.value = 'idle'
  }

  return {
    // state
    userInfo,
    companies,
    currentCompanyId,
    loginStatus,
    // getters
    isLoggingIn,
    isAuthed,
    // actions
    handleLoginSuccess,
    login,
    fetchUserInfo,
    setUserData,
    setCurrentCompany,
    logout,
  }
})
