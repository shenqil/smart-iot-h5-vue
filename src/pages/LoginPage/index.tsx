import styles from './LoginPage.module.scss'
import { computed, defineComponent, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LoginBackground from '../../components/LoginBackground'
import SlideToUnlock, { type SlideToUnlockInstance } from '../../components/SlideToUnlock'
import { useAuthStore } from '../../stores/auth'
import ILucideUser from '~icons/lucide/user'
import ILucideLock from '~icons/lucide/lock'
import ILucideShieldCheck from '~icons/lucide/shield-check'

/** 从 URL query 解析登录成功后的回跳地址 */
function useRedirectPath() {
  const route = useRoute()
  return computed(() => {
    const raw = (route.query.redirect as string | undefined) ?? ''
    if (!raw) return '/'
    try {
      return decodeURIComponent(raw)
    } catch {
      return '/'
    }
  })
}

/**
 * 登录页：白色底色 + 苹果风毛玻璃卡片（CSS Modules）
 */
export default defineComponent({
  name: 'LoginPage',
  setup() {
    const username = ref('')
    const password = ref('')
    const focusField = ref<'username' | 'password' | null>(null)
    const sliderRef = ref<SlideToUnlockInstance | null>(null)

    const router = useRouter()
    const redirectPath = useRedirectPath()
    const authStore = useAuthStore()

    const loading = computed(() => authStore.loginStatus === 'pending')

    const canSubmit = computed(
      () => username.value.trim().length > 0 && password.value.trim().length > 0 && !loading.value,
    )

    const handleInput = () => {
      // 当输入发生变化时，重置滑动条状态，要求重新滑动
      sliderRef.value?.reset()
    }

    const handleLogin = async () => {
      if (!canSubmit.value) return
      await authStore.login({
        username: username.value,
        password: password.value,
      })
      if (authStore.loginStatus === 'fulfilled') {
        router.replace(redirectPath.value || '/')
      } else {
        // 登录失败（store 内部 catch 不 throw），下一帧复位滑动条以便重试
        await nextTick()
        sliderRef.value?.reset()
      }
    }

    return () => (
      <div class={`${styles.pageBg} relative flex min-h-dvh flex-col overflow-hidden`}>
        <LoginBackground />
        <div class="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pt-10 pb-6">
          <div class={`${styles.card} mx-auto w-full max-w-md rounded-3xl p-6`}>
            <h1
              class="text-center text-2xl font-bold tracking-tight md:text-3xl"
              style={{ color: 'var(--login-title)' }}
            >
              AI+5G 智能网
            </h1>
            <p class="mt-1.5 text-center text-sm" style={{ color: 'var(--login-subtitle)' }}>
              统一接入、设备联动、实时告警的一体化移动工作台
            </p>

            <div class="mt-6 space-y-3">
              <label
                class="flex items-center gap-3 rounded-xl border px-4 py-3 transition-[border-color,box-shadow] duration-200"
                style={{
                  background: 'var(--login-input-bg)',
                  backdropFilter: 'var(--login-input-blur)',
                  WebkitBackdropFilter: 'var(--login-input-blur)',
                  borderColor:
                    focusField.value === 'username'
                      ? 'var(--login-input-focus-border)'
                      : 'var(--login-input-border)',
                  boxShadow:
                    focusField.value === 'username'
                      ? '0 0 0 1px var(--login-input-focus-border)'
                      : 'none',
                }}
              >
                <ILucideUser class="h-4 w-4 shrink-0" style={{ color: 'var(--login-icon)' }} />
                <input
                  type="text"
                  placeholder="请输入账号"
                  value={username.value}
                  onInput={(e) => {
                    username.value = (e.target as HTMLInputElement).value
                    handleInput()
                  }}
                  onFocus={() => (focusField.value = 'username')}
                  onBlur={() => (focusField.value = null)}
                  class="w-full min-w-0 bg-transparent text-sm outline-none"
                  style={{ color: 'var(--login-input-text)', caretColor: 'var(--login-icon)' }}
                />
              </label>
              <label
                class="flex items-center gap-3 rounded-xl border px-4 py-3 transition-[border-color,box-shadow] duration-200"
                style={{
                  background: 'var(--login-input-bg)',
                  backdropFilter: 'var(--login-input-blur)',
                  WebkitBackdropFilter: 'var(--login-input-blur)',
                  borderColor:
                    focusField.value === 'password'
                      ? 'var(--login-input-focus-border)'
                      : 'var(--login-input-border)',
                  boxShadow:
                    focusField.value === 'password'
                      ? '0 0 0 1px var(--login-input-focus-border)'
                      : 'none',
                }}
              >
                <ILucideLock class="h-4 w-4 shrink-0" style={{ color: 'var(--login-icon)' }} />
                <input
                  type="password"
                  placeholder="请输入密码"
                  value={password.value}
                  onInput={(e) => {
                    password.value = (e.target as HTMLInputElement).value
                    handleInput()
                  }}
                  onFocus={() => (focusField.value = 'password')}
                  onBlur={() => (focusField.value = null)}
                  class="w-full min-w-0 bg-transparent text-sm outline-none"
                  style={{ color: 'var(--login-input-text)', caretColor: 'var(--login-icon)' }}
                />
              </label>
            </div>
            <div class={`${styles.slideWrap} mt-8`}>
              <SlideToUnlock
                ref={sliderRef}
                disabled={!canSubmit.value || loading.value}
                loading={loading.value}
                onUnlock={() => handleLogin()}
                text="右滑解锁登录"
                successText="松手登录"
                hintText="请先填写账号与密码"
              />
            </div>

            <div
              class="mt-4 flex items-center justify-center gap-2 text-xs"
              style={{ color: 'var(--login-hint)' }}
            >
              <ILucideShieldCheck class="h-4 w-4 shrink-0" style={{ color: 'var(--login-icon)' }} />
              <span>连接已加密，账户信息安全传输</span>
              {loading.value ? <span class="ml-1 inline-flex text-[11px]">正在登录...</span> : null}
            </div>
          </div>
        </div>

        <div class="h-8 shrink-0" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} />
      </div>
    )
  },
})
