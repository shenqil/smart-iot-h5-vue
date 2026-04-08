import { defineComponent, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLayoutOffsets } from '@/hooks/useLayoutOffsets'
import { useAuthStore } from '@/stores/auth'
import { Cell, Avatar, Sticky, ImagePreview } from '@varlet/ui'
import ILucideUser from '~icons/lucide/user'
import ILucideMail from '~icons/lucide/mail'
import ILucidePhone from '~icons/lucide/phone'
import ILucideCalendar from '~icons/lucide/calendar'
import ILucideVenus from '~icons/lucide/venus'
import ILucideMars from '~icons/lucide/mars'
import ILucideFingerprint from '~icons/lucide/fingerprint'
import ILucidePencil from '~icons/lucide/pencil'

export default defineComponent({
  name: 'UserInfoPage',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    const { topOffsetPx } = useLayoutOffsets()
    const user = computed(() => authStore.userInfo)

    const formatDate = (ts?: number) => {
      if (!ts) return '--'
      const timestamp = ts < 10000000000 ? ts * 1000 : ts
      return new Date(timestamp).toLocaleString('zh-CN')
    }

    const handlePreview = (url?: string) => {
      if (!url) return
      ImagePreview(url)
    }

    return () => (
      <div class="min-h-full bg-gray-50 pb-6">
        {!user.value ? (
          <div class="p-10 text-center text-gray-400">未找到用户信息</div>
        ) : (
          <>
            {/* 1. 左右通栏名片 - 极致扁平 & 沉浸式 */}
            <Sticky offset-top={topOffsetPx.value}>
              <div class="bg-white px-6 py-5 flex items-center gap-5 border-b border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.03)] relative overflow-hidden">
                {/* 装饰：极淡的背景光影 */}
                <div class="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-blue-50/30 to-transparent"></div>

                {/* 左侧头像：实体底座 + 预览 */}
                <div
                  class="relative flex-shrink-0"
                  onClick={() => handlePreview(user.value?.avatar)}
                >
                  <div class="p-1 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner active:scale-95 transition-transform">
                    <Avatar
                      src={user.value.avatar}
                      size={60}
                      class="rounded-xl border border-white"
                      v-slots={{
                        default: () => <ILucideUser class="w-8 h-8 text-slate-300" />,
                      }}
                    />
                  </div>
                </div>

                {/* 右侧核心信息 */}
                <div class="flex-1 min-w-0 flex flex-col justify-center">
                  <div class="flex items-center gap-2 mb-1">
                    <h1 class="text-xl font-black text-slate-900 tracking-tight truncate">
                      {user.value.nickname || user.value.username}
                    </h1>
                    {user.value.gender === 'male' ? (
                      <ILucideMars class="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                    ) : user.value.gender === 'female' ? (
                      <ILucideVenus class="w-3.5 h-3.5 text-pink-400 flex-shrink-0" />
                    ) : null}
                  </div>

                  <div class="flex items-center gap-2">
                    <div class="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <ILucideFingerprint class="w-3 h-3" />
                      ID: {user.value.id}
                    </div>
                    <div class="w-1 h-1 rounded-full bg-slate-200"></div>
                    <div class="flex items-center gap-1 text-[10px] font-black text-emerald-500 uppercase">
                      <div class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      Verified
                    </div>
                  </div>
                </div>

                {/* 编辑按钮 */}
                <div
                  class="relative z-10 w-9 h-9 rounded-xl bg-blue-50 border border-blue-100/60 flex items-center justify-center shrink-0 cursor-pointer active:bg-blue-100 transition-colors"
                  onClick={() => router.push('/edit-profile')}
                >
                  <ILucidePencil class="w-4 h-4 text-blue-500" />
                </div>
              </div>
            </Sticky>

            {/* 2. 下方内容区：保持卡片间距 */}
            <div class="p-4 space-y-4">
              {/* 基本账户信息 */}
              <div class="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-100">
                <div class="px-5 py-4 border-b border-gray-50">
                  <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-blue-500">
                    Account Details
                  </span>
                </div>
                <Cell
                  title="登录名"
                  description={user.value.username}
                  v-slots={{ icon: () => <ILucideUser class="w-4 h-4 mr-3 text-slate-400" /> }}
                />
                <Cell
                  title="绑定手机"
                  description={user.value.phone || '未绑定'}
                  v-slots={{ icon: () => <ILucidePhone class="w-4 h-4 mr-3 text-blue-500" /> }}
                />
                <Cell
                  title="安全邮箱"
                  description={user.value.email || '未绑定'}
                  v-slots={{ icon: () => <ILucideMail class="w-4 h-4 mr-3 text-indigo-500" /> }}
                />
              </div>

              {/* 安全与状态 */}
              <div class="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-100">
                <div class="px-5 py-4 border-b border-gray-50">
                  <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-blue-500">
                    Security & Status
                  </span>
                </div>
                <Cell
                  title="账户状态"
                  description={user.value.status === 1 ? '正常运行中' : '限制访问'}
                  v-slots={{
                    icon: () => (
                      <div
                        class={`w-2.5 h-2.5 rounded-full mr-4 ${user.value?.status === 1 ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500'}`}
                      />
                    ),
                  }}
                />
                <Cell
                  title="入驻日期"
                  description={formatDate(user.value.createdAt)}
                  v-slots={{ icon: () => <ILucideCalendar class="w-4 h-4 mr-3 text-slate-400" /> }}
                />
              </div>

              {/* 个人简介 */}
              {user.value.description && (
                <div class="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
                  <h3 class="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <span class="w-1 h-3.5 bg-blue-600 rounded-full"></span>
                    个人简介
                  </h3>
                  <p class="text-sm text-slate-500 leading-relaxed pl-3 border-l-2 border-slate-50">
                    {user.value.description}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    )
  },
})
