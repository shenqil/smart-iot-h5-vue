import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { isAuthed, getCurrentCompanyId } from '@/utils/token'
import { useAuthStore } from '@/stores/auth'
import { LoadingBar } from '@varlet/ui'
import GlobalLayout from '@/layouts/GlobalLayout'

const routes: RouteRecordRaw[] = [
  {
    path: '/mp-entry',
    name: 'MiniProgramEntry',
    component: () => import('../pages/MiniProgramEntryPage'),
    meta: { requiresAuth: false, showTabBar: false, showAppBar: false },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/LoginPage'),
    meta: { requiresAuth: false, showTabBar: false, showAppBar: false },
  },
  {
    path: '/no-permission',
    name: 'NoPermission',
    component: () => import('../pages/NoPermissionPage'),
    meta: { requiresAuth: true, showTabBar: false, showAppBar: false },
  },
  {
    path: '/',
    component: GlobalLayout,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('../pages/HomePage'),
        meta: { requiresAuth: true, showTabBar: true, showAppBar: false, title: '智能物联网' },
      },
      {
        path: 'gis',
        name: 'Gis',
        component: () => import('../pages/GisPage'),
        meta: { requiresAuth: true, showTabBar: true, showAppBar: false, title: 'GIS 地图' },
      },
      {
        path: 'ai',
        name: 'Ai',
        component: () => import('../pages/AiPage'),
        meta: { requiresAuth: true, showTabBar: true, showAppBar: false, title: 'AI 助手' },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('../pages/ProfilePage'),
        meta: { requiresAuth: true, showTabBar: true, showAppBar: false, title: '个人中心' },
      },
      {
        path: 'user-info',
        name: 'UserInfo',
        component: () => import('../pages/UserInfoPage'),
        meta: { requiresAuth: true, showTabBar: false, showAppBar: true, title: '账户信息' },
      },
      {
        path: 'company-info',
        name: 'CompanyInfo',
        component: () => import('../pages/CompanyInfoPage'),
        meta: { requiresAuth: true, showTabBar: false, showAppBar: true, title: '企业信息' },
      },
      {
        path: 'change-password',
        name: 'ChangePassword',
        component: () => import('../pages/ChangePasswordPage'),
        meta: { requiresAuth: true, showTabBar: false, showAppBar: true, title: '修改密码' },
      },
      {
        path: 'edit-profile',
        name: 'EditProfile',
        component: () => import('../pages/EditProfilePage'),
        meta: { requiresAuth: true, showTabBar: false, showAppBar: true, title: '编辑资料' },
      },
      {
        path: 'site-info',
        name: 'SiteInfo',
        component: () => import('../pages/SiteInfoPage'),
        meta: { requiresAuth: true, showTabBar: false, showAppBar: true, title: '站点详情' },
      },
      // --- 数据采集相关路由 ---
      {
        path: 'data-acquisition',
        name: 'DataAcquisition',
        component: () => import('../pages/DeviceRealTimePage'),
        meta: {
          requiresAuth: true,
          showTabBar: false,
          showAppBar: true,
          title: '数据采集',
          menuTypes: ['2_101', '2_102', '1_100', '2_103', '2_104'],
        },
      },
      {
        path: 'intelligent-control',
        name: 'IntelligentControl',
        component: () => import('../pages/DeviceRealTimePage'),
        meta: {
          requiresAuth: true,
          showTabBar: false,
          showAppBar: true,
          title: '智能远程控制',
          menuTypes: ['1_107', '1_106'],
        },
      },
      {
        path: 'water-fertilizer',
        name: 'WaterFertilizerIntegration',
        component: () => import('../pages/DeviceRealTimePage'),
        meta: {
          requiresAuth: true,
          showTabBar: false,
          showAppBar: true,
          title: '水肥一体化',
          menuTypes: ['1_105'],
        },
      },
      {
        path: 'seedling-monitoring',
        name: 'SeedlingConditionMonitoring',
        component: () => import('../pages/VideoSurveillancePage'),
        meta: {
          requiresAuth: true,
          showTabBar: false,
          showAppBar: true,
          title: '苗情监测',
          menuTypes: ['3_109'],
        },
      },
      {
        path: 'video-surveillance',
        name: 'VideoSurveillance',
        component: () => import('../pages/VideoSurveillancePage'),
        meta: {
          requiresAuth: true,
          showTabBar: false,
          showAppBar: true,
          title: '视频监控',
          menuTypes: ['3_108'],
        },
      },
      {
        path: 'data-analysis',
        name: 'DataAnalysis',
        component: () => import('../pages/DataAnalysisPage'),
        meta: {
          requiresAuth: true,
          showTabBar: false,
          showAppBar: true,
          title: '数据分析',
          menuTypes: ['2_101', '2_102', '1_100', '2_103', '2_104', '1_105'],
        },
      },
      {
        path: 'early-warning',
        name: 'EarlyWarningCenter',
        component: () => import('../pages/EarlyWarningPage'),
        meta: {
          requiresAuth: true,
          showTabBar: false,
          showAppBar: true,
          title: '预警中心',
        },
      },
      {
        path: 'device-detail',
        name: 'DeviceDetail',
        component: () => import('../pages/DeviceDetailPage'),
        meta: {
          requiresAuth: true,
          showTabBar: false,
          showAppBar: true,
          title: '设备详情',
        },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to) => {
  const authed = isAuthed()
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authed) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (authed && !authStore.userInfo) {
    LoadingBar.start()
    await authStore.fetchUserInfo()
    if (!authStore.userInfo) {
      LoadingBar.error()
      return '/login'
    }
    LoadingBar.finish()
  }

  const companyId = getCurrentCompanyId()
  if (authed && companyId === null && to.path !== '/no-permission' && to.path !== '/login') {
    return '/no-permission'
  }

  if (to.path === '/login' && authed && companyId !== null) {
    return '/'
  }

  return true
})

export default router
