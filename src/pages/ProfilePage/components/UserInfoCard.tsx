import { useAuthStore } from '@/stores/auth'
import { getRoleName, UserRole } from '@/utils/role'
import { useRouter } from 'vue-router'
import ILucideUser from '~icons/lucide/user'
import ILucideBuilding from '~icons/lucide/building'
import ILucideClock from '~icons/lucide/clock'
import ILucideGlobe from '~icons/lucide/globe'

export default defineComponent({
  name: 'UserInfoCard',
  setup() {
    const authStore = useAuthStore()
    const router = useRouter()

    const currentCompany = computed(() => {
      const found = authStore.companies.find((c) => c?.id === authStore.currentCompanyId)
      return found ?? undefined
    })

    const displayRole = computed(() => {
      const companyRole = currentCompany.value?.role
      const role = companyRole || authStore.userInfo?.role || UserRole.User
      return getRoleName(role)
    })

    const lastLoginTime = computed(() => {
      const time = authStore.userInfo?.lastLoginAt
      if (!time) return '--'
      const timestamp = time < 10000000000 ? time * 1000 : time
      return new Date(timestamp).toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    })

    const lastIp = computed(() => authStore.userInfo?.lastLoginIP || '--')

    return () => (
      <VarSticky offsetTop={0}>
        <div
          class={[
            'relative w-full overflow-hidden border-b border-sky-200/40',
            'bg-linear-to-b from-sky-100/55 via-slate-100/90 to-slate-50',
          ]}
        >
          <div
            class="absolute inset-x-0 top-0 h-[3px]"
            style={{
              backgroundImage:
                'linear-gradient(90deg, var(--color-primary), rgb(6, 182, 212), rgb(56, 189, 248))',
            }}
          />

          <div class="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-sky-300/30 blur-3xl" />
          <div class="pointer-events-none absolute -bottom-24 -left-12 h-40 w-40 rounded-full bg-cyan-200/35 blur-3xl" />

          <div class="relative z-10 px-4 pb-5 pt-7">
            <div class="flex items-start justify-between gap-3">
              <div class="flex min-w-0 flex-1 items-center gap-3.5">
                <div class="relative shrink-0">
                  <div
                    class={[
                      'flex h-17 w-17 items-center justify-center overflow-hidden rounded-2xl',
                      authStore.userInfo?.avatar
                        ? 'ring-[3px] ring-sky-200/95 shadow-[0_10px_28px_rgba(14,165,233,0.28)]'
                        : 'shadow-[0_8px_26px_rgba(14,165,233,0.38)]',
                    ]}
                    style={
                      authStore.userInfo?.avatar
                        ? undefined
                        : {
                            backgroundImage:
                              'linear-gradient(to bottom right, var(--color-primary), rgb(21, 94, 117))',
                          }
                    }
                  >
                    {authStore.userInfo?.avatar ? (
                      <VarAvatar src={authStore.userInfo.avatar} size={64} class="rounded-2xl" />
                    ) : (
                      <ILucideUser class="h-8 w-8 text-sky-50" />
                    )}
                  </div>
                  <div
                    class={[
                      'absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-[2.5px] border-slate-100',
                      'bg-emerald-500 shadow-[0_0_0_1px_rgba(241,245,249,0.95),0_0_12px_rgba(34,197,94,0.4)]',
                    ]}
                  >
                    <div class="absolute inset-0 animate-ping rounded-full bg-emerald-300 opacity-55" />
                  </div>
                </div>

                <div class="min-w-0 flex-1">
                  <div class="mb-1.5 flex flex-wrap items-center gap-2">
                    <h2 class="truncate text-[1.125rem] font-black tracking-tight text-slate-900">
                      {authStore.userInfo?.nickname || authStore.userInfo?.username || '用户'}
                    </h2>
                    <span
                      class="shrink-0 rounded-md px-2 py-0.5 text-[10px] font-black text-white shadow-sm shadow-sky-500/20"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, var(--color-primary), rgb(8, 145, 178))',
                      }}
                    >
                      {displayRole.value}
                    </span>
                  </div>
                  <div class="flex items-center gap-1.5 rounded-lg bg-sky-50/60 py-1 pl-1 pr-2 ring-1 ring-sky-200/45">
                    <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-50/95 shadow-sm ring-1 ring-sky-200/50">
                      <ILucideBuilding class="h-3.5 w-3.5 text-sky-600" />
                    </span>
                    <span class="truncate text-xs font-bold text-slate-700">
                      {currentCompany.value?.name ||
                        (authStore.userInfo?.role === UserRole.SuperAdmin
                          ? '系统运营管理中心'
                          : '独立用户')}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                class={[
                  'shrink-0 rounded-full border border-sky-300/55 bg-sky-500/10',
                  'px-3.5 py-2 text-[11px] font-bold text-sky-950',
                  'active:scale-[0.98] active:bg-sky-500/16 transition-[transform,background-color] duration-150',
                ]}
                onClick={() => router.push('/edit-profile')}
              >
                编辑资料
              </button>
            </div>

            <div class="mt-5 grid grid-cols-2 gap-2.5">
              <div class="flex items-center gap-2.5 rounded-xl border border-sky-200/45 bg-sky-50/35 px-3 py-2.5">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50/95 shadow-sm ring-1 ring-sky-200/50">
                  <ILucideClock class="h-4 w-4 text-sky-600" />
                </span>
                <div class="min-w-0">
                  <span class="block text-[10px] font-bold tracking-wide text-slate-500">最近登录</span>
                  <span class="mt-0.5 block truncate font-mono text-[11px] font-black text-slate-800">
                    {lastLoginTime.value}
                  </span>
                </div>
              </div>
              <div class="flex items-center gap-2.5 rounded-xl border border-cyan-200/45 bg-cyan-50/30 px-3 py-2.5">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50/95 shadow-sm ring-1 ring-cyan-200/50">
                  <ILucideGlobe class="h-4 w-4 text-cyan-600" />
                </span>
                <div class="min-w-0">
                  <span class="block text-[10px] font-bold tracking-wide text-slate-500">登录 IP</span>
                  <span class="mt-0.5 block truncate font-mono text-[11px] font-black text-slate-800">
                    {lastIp.value}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </VarSticky>
    )
  },
})
