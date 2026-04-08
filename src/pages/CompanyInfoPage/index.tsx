import { defineComponent, computed } from 'vue'
import { useLayoutOffsets } from '@/hooks/useLayoutOffsets'
import { useAuthStore } from '@/stores/auth'
import { Cell, Sticky, ImagePreview } from '@varlet/ui'
import ILucideBuilding from '~icons/lucide/building'
import ILucidePhone from '~icons/lucide/phone'
import ILucideUser from '~icons/lucide/user'
import ILucideMapPin from '~icons/lucide/map-pin'
import ILucideHash from '~icons/lucide/hash'
import ILucideCalendar from '~icons/lucide/calendar'
import ILucideShield from '~icons/lucide/shield'
import ILucideClock from '~icons/lucide/clock'
import { getRoleName } from '@/utils/role'

export default defineComponent({
  name: 'CompanyInfoPage',
  setup() {
    const authStore = useAuthStore()
    const { topOffsetPx } = useLayoutOffsets()

    const company = computed(() =>
      authStore.companies.find((c) => c.id === authStore.currentCompanyId),
    )

    const formatDate = (ts?: number) => {
      if (!ts) return '--'
      const timestamp = ts < 10000000000 ? ts * 1000 : ts
      return new Date(timestamp).toLocaleDateString('zh-CN')
    }

    const handlePreview = (url?: string) => {
      if (!url) return
      ImagePreview(url)
    }

    return () => (
      <div class="min-h-full bg-gray-50 pb-6">
        {!company.value ? (
          <div class="p-10 text-center text-gray-400">未找到企业信息</div>
        ) : (
          <>
            {/* 1. 左右通栏企业名片 - 极致扁平 & 沉浸式 */}
            <Sticky offset-top={topOffsetPx.value}>
              <div class="bg-white px-6 py-5 flex items-center gap-5 border-b border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.03)] relative overflow-hidden">
                {/* 装饰：极淡的背景光影 */}
                <div class="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-indigo-50/30 to-transparent"></div>

                {/* 左侧 Logo：实体底座 + 预览 */}
                <div
                  class="relative flex-shrink-0"
                  onClick={() => handlePreview(company.value?.logo)}
                >
                  <div class="p-1 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner active:scale-95 transition-transform">
                    <div class="w-[60px] h-[60px] flex items-center justify-center bg-white rounded-xl overflow-hidden border border-white">
                      {company.value.logo ? (
                        <img
                          src={company.value.logo}
                          class="w-full h-full object-contain"
                          alt="logo"
                        />
                      ) : (
                        <ILucideBuilding class="w-8 h-8 text-slate-300" />
                      )}
                    </div>
                  </div>
                </div>

                {/* 右侧核心信息 */}
                <div class="flex-1 min-w-0 flex flex-col justify-center">
                  <h1 class="text-xl font-black text-slate-900 tracking-tight truncate mb-1">
                    {company.value?.name ?? ''}
                  </h1>

                  <div class="flex items-center gap-2">
                    <div class="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <ILucideHash class="w-3 h-3" />
                      {company.value.code}
                    </div>
                    <div class="w-1 h-1 rounded-full bg-slate-200"></div>
                    <div class="flex items-center gap-1 text-[10px] font-black text-blue-500 uppercase">
                      <ILucideShield class="w-3 h-3" />
                      Certified
                    </div>
                  </div>
                </div>
              </div>
            </Sticky>

            {/* 2. 下方内容区：保持卡片间距 */}
            <div class="p-4 space-y-4">
              {/* 详细信息组 */}
              <div class="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-100">
                <div class="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
                  <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-blue-500">
                    Enterprise Profile
                  </span>
                  <span class="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
                    {company.value.properties || 'Private'}
                  </span>
                </div>
                <Cell
                  title="企业全称"
                  description={company.value?.name ?? ''}
                  v-slots={{ icon: () => <ILucideBuilding class="w-4 h-4 mr-3 text-blue-500" /> }}
                />
                <Cell
                  title="企业编码"
                  description={company.value.code}
                  v-slots={{ icon: () => <ILucideHash class="w-4 h-4 mr-3 text-indigo-500" /> }}
                />
                <Cell
                  title="联系人"
                  description={company.value.contactPerson}
                  v-slots={{ icon: () => <ILucideUser class="w-4 h-4 mr-3 text-emerald-500" /> }}
                />
                <Cell
                  title="联系电话"
                  description={company.value.contactPhone}
                  v-slots={{ icon: () => <ILucidePhone class="w-4 h-4 mr-3 text-orange-500" /> }}
                />
                <Cell
                  title="注册地址"
                  description={company.value.address}
                  v-slots={{ icon: () => <ILucideMapPin class="w-4 h-4 mr-3 text-red-500" /> }}
                />
              </div>

              {/* 权限与有效期 */}
              <div class="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-100">
                <div class="px-5 py-4 border-b border-gray-50">
                  <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-blue-500">
                    System Metadata
                  </span>
                </div>
                <Cell
                  title="当前角色"
                  description={getRoleName(company.value.role)}
                  v-slots={{ icon: () => <ILucideShield class="w-4 h-4 mr-3 text-purple-500" /> }}
                />
                <Cell
                  title="接入时间"
                  description={formatDate(company.value.createdAt)}
                  v-slots={{ icon: () => <ILucideCalendar class="w-4 h-4 mr-3 text-slate-400" /> }}
                />
                <Cell
                  title="到期时间"
                  description={formatDate(company.value.expiredAt)}
                  v-slots={{ icon: () => <ILucideClock class="w-4 h-4 mr-3 text-rose-400" /> }}
                />
              </div>

              {/* 企业简介 */}
              <div class="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
                <h3 class="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                  <span class="w-1 h-3.5 bg-blue-600 rounded-full"></span>
                  企业简介
                </h3>
                <p class="text-sm text-slate-500 leading-relaxed pl-3 border-l-2 border-slate-50">
                  {company.value.description || '暂无企业简介信息。'}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    )
  },
})
