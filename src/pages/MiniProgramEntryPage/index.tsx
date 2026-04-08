import styles from './MiniProgramEntryPage.module.scss'
import { defineComponent, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { setToken } from '@/utils/token'
import LoginBackground from '@/components/LoginBackground'

/**
 * 小程序跳转中间页：
 * URL 示例: /h5/mp-entry?token=xxx&redirect=/h5/home
 */
export default defineComponent({
  name: 'MiniProgramEntryPage',
  setup() {
    const route = useRoute()
    const router = useRouter()

    onMounted(() => {
      const token = route.query.token as string | undefined
      const redirect = route.query.redirect as string | undefined

      if (!token) {
        router.replace({ path: '/login' })
        return
      }

      setToken(token)

      const target = redirect && redirect.startsWith('/') ? redirect : '/'
      router.replace(target)
    })

    return () => (
      <div class={`${styles.pageBg} relative flex min-h-dvh flex-col items-center justify-center overflow-hidden`}>
        <LoginBackground />

        <div class={`${styles.card} relative z-10 flex flex-col items-center rounded-3xl px-10 py-8`}>
          <div class={styles.spinner} />
          <p class="mt-5 text-base font-medium" style={{ color: '#1e293b' }}>
            正在进入系统
          </p>
          <div class="mt-2 flex items-center gap-1.5">
            <span class="text-xs" style={{ color: '#64748b' }}>请稍候</span>
            <span class={styles.dotPulse}>
              <span />
              <span />
              <span />
            </span>
          </div>
        </div>
      </div>
    )
  },
})
