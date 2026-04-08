import { defineComponent } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import ILucideShieldAlert from '~icons/lucide/shield-alert'

export default defineComponent({
  name: 'NoPermissionPage',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()

    const handleLogout = () => {
      // 调用 authStore 中的统一 logout 方法
      authStore.logout()
      router.replace('/login')
    }

    return () => (
      <div class="min-h-dvh bg-gray-50 flex flex-col items-center justify-center px-6 text-center">
        <div class="bg-white p-8 rounded-3xl shadow-sm max-w-sm w-full">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 text-orange-500 mb-6">
            <ILucideShieldAlert class="w-8 h-8" />
          </div>
          
          <h1 class="text-xl font-bold text-gray-900 mb-2">暂无企业访问权限</h1>
          <p class="text-gray-500 text-sm mb-8 leading-relaxed">
            您的账号尚未关联任何有效企业，或当前选中的企业权限已过期。请联系系统管理员进行授权。
          </p>
          
          <div class="space-y-3">
            <button 
              onClick={() => window.location.reload()}
              class="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
            >
              刷新重试
            </button>
            <button 
              onClick={handleLogout}
              class="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-medium transition-colors"
            >
              退出登录
            </button>
          </div>
        </div>
      </div>
    )
  }
})
