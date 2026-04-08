import { useAuthStore } from '@/stores/auth'
import { Dialog, Snackbar } from '@varlet/ui'
import ILucideBuilding from '~icons/lucide/building'
import ILucideLogOut from '~icons/lucide/log-out'
import ILucideArrowLeftRight from '~icons/lucide/arrow-left-right'
import ILucideShieldCheck from '~icons/lucide/shield-check'
import ILucideLock from '~icons/lucide/lock'
import ILucideCheck from '~icons/lucide/check'
import ILucideX from '~icons/lucide/x'
import UserInfoCard from './components/UserInfoCard'
import FunctionItem from './components/FunctionItem'

export default defineComponent({
  name: 'ProfilePage',
  setup() {
    const authStore = useAuthStore()
    const router = useRouter()
    const showCompanySheet = ref(false)

    const handleLogout = async () => {
      const confirm = await Dialog({
        title: '退出登录',
        message: '确定要退出当前账号吗？所有本地缓存将被清除。',
      })
      if (confirm === 'confirm') {
        authStore.logout()
        router.replace('/login')
        Snackbar.success('已安全退出')
      }
    }

    const handleSwitchCompany = (companyId: number, companyName: string) => {
      if (companyId !== authStore.currentCompanyId) {
        authStore.setCurrentCompany(companyId)
        Snackbar.success(`已切换至: ${companyName}`)
      }
      showCompanySheet.value = false
    }

    return () => (
      <div class="bg-slate-50 min-h-full pb-6">
        <UserInfoCard />

        <div class="p-4 flex flex-col gap-5">
          {/* 功能列表 */}
          <div class="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100/60">
            <FunctionItem
              icon={ILucideBuilding}
              title="企业信息"
              description="查看当前关联企业详细资料"
              onClick={() => router.push('/company-info')}
            />
            <div class="h-px bg-slate-50 mx-4" />
            <FunctionItem
              icon={ILucideShieldCheck}
              title="个人资料"
              description="修改基本信息与账号安全"
              onClick={() => router.push('/user-info')}
            />
            <div class="h-px bg-slate-50 mx-4" />
            <FunctionItem
              icon={ILucideArrowLeftRight}
              title="切换企业"
              description="切换至您名下的其他关联企业"
              onClick={() => { showCompanySheet.value = true }}
            />
            <div class="h-px bg-slate-50 mx-4" />
            <FunctionItem
              icon={ILucideLock}
              title="修改密码"
              description="更新您的登录密码"
              onClick={() => router.push('/change-password')}
            />
          </div>

          {/* 退出按钮 */}
          <div
            class="flex items-center justify-center gap-2.5 py-3.5 rounded-xl border border-red-100 bg-red-50/50 cursor-pointer active:bg-red-100/60 transition-colors"
            onClick={handleLogout}
          >
            <ILucideLogOut class="w-[18px] h-[18px] text-red-500" />
            <span class="text-sm font-bold text-red-500">退出账号</span>
          </div>

          <p class="text-center text-[9px] text-slate-300 tracking-widest uppercase font-bold mt-2">
            Smart IoT H5 · v1.0.0
          </p>
        </div>

        {/* 企业切换弹窗 */}
        <VarPopup
          v-model:show={showCompanySheet.value}
          position="bottom"
        >
          <div class="bg-white rounded-t-3xl flex flex-col max-h-[60vh]">
            <div class="flex justify-center pt-3 pb-1">
              <div class="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            <div class="px-5 pb-3 flex items-center justify-between">
              <h3 class="text-base font-black text-slate-900">切换企业</h3>
              <div
                class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 cursor-pointer active:bg-slate-200 transition-colors"
                onClick={() => { showCompanySheet.value = false }}
              >
                <ILucideX class="w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div class="flex-1 overflow-y-auto pb-6">
              {authStore.companies.length === 0 && (
                <div class="py-12 text-center">
                  <VarResult type="empty" description="暂无关联企业" class="p-0!" />
                </div>
              )}
              {authStore.companies.filter((c): c is NonNullable<typeof c> => !!c).map((company) => {
                const selected = company.id === authStore.currentCompanyId
                return (
                  <div
                    key={company.id}
                    class={[
                      'flex items-center gap-3.5 px-5 py-3.5 cursor-pointer transition-colors',
                      selected ? 'bg-blue-50/50' : 'active:bg-slate-50',
                    ]}
                    onClick={() => handleSwitchCompany(company.id, company.name ?? '')}
                  >
                    <div
                      class={[
                        'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border',
                        selected
                          ? 'bg-blue-50 border-blue-100/60'
                          : 'bg-slate-50 border-slate-100/60',
                      ]}
                    >
                      {company.logo ? (
                        <img
                          src={company.logo}
                          class="w-5 h-5 object-contain rounded"
                          referrerpolicy="no-referrer"
                        />
                      ) : (
                        <ILucideBuilding class={['w-4 h-4', selected ? 'text-blue-500' : 'text-slate-400']} />
                      )}
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class={['text-sm font-bold truncate', selected ? 'text-blue-600' : 'text-slate-800']}>
                        {company.name ?? ''}
                      </p>
                      <p class="text-[10px] text-slate-400 mt-0.5">
                        <span class="font-mono">#{company.code ?? ''}</span>
                      </p>
                    </div>
                    {selected && <ILucideCheck class="w-4 h-4 text-blue-500 shrink-0" />}
                  </div>
                )
              })}
            </div>
          </div>
        </VarPopup>
      </div>
    )
  },
})
