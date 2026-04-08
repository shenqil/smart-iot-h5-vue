import { defineComponent } from 'vue'
import { useDeviceStore } from '@/stores/device'
import { Skeleton } from '@varlet/ui'
import ILucideMapPin from '~icons/lucide/map-pin'
import ILucideCalendarDays from '~icons/lucide/calendar-days'
import ILucideHash from '~icons/lucide/hash'
import ILucideBuilding2 from '~icons/lucide/building-2'
import ILucideArrowLeftRight from '~icons/lucide/arrow-left-right'
import { showSiteSelector } from '../SiteSelector'

export default defineComponent({
  name: 'SiteCard',
  setup() {
    const deviceStore = useDeviceStore()

    /** 格式化时间戳 */
    const formatDate = (ts?: number) => {
      if (!ts) return '--'
      return new Date(ts * 1000).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
    }

    /** 打开选择器 (命令式函数调用) */
    const openSelector = async () => {
      await showSiteSelector()
    }

    return () => {
      const { selectedSite, status } = deviceStore

      // 1. 加载状态
      if (status === 'pending') {
        return (
          <div class="bg-white p-5 flex items-center border-b border-gray-50">
            <Skeleton loading={true} rows={0} class="w-16 h-16 rounded-2xl p-0! shrink-0" />
            <div class="flex-1 ml-4 space-y-2">
              <Skeleton loading={true} rows={2} title-width="40%" rows-width={['80%', '60%']} />
            </div>
          </div>
        )
      }

      // 2. 空状态
      if (!selectedSite) {
        return (
          <div
            class="bg-white p-6 flex flex-col items-center justify-center border-b border-dashed border-gray-100 cursor-pointer active:bg-gray-50 transition-all"
            onClick={openSelector}
          >
            <div class="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-2">
              <ILucideBuilding2 class="w-6 h-6 text-blue-400 opacity-60" />
            </div>
            <span class="text-sm font-bold text-gray-900">点击关联园区</span>
          </div>
        )
      }

      return (
        <div
          class="bg-white p-5 shadow-sm flex items-center border-b border-gray-50 active:bg-gray-50 transition-all cursor-pointer overflow-hidden relative group"
          onClick={openSelector}
        >
            {/* 左侧：封面图 */}
            <div class="relative w-16 h-16 shrink-0 rounded-2xl overflow-hidden bg-slate-50 border border-gray-100 shadow-sm">
              {selectedSite.coverImage ? (
                <img
                  src={selectedSite.coverImage}
                  class="w-full h-full object-cover transition-transform group-active:scale-110"
                  alt="cover"
                  referrerpolicy="no-referrer"
                />
              ) : (
                <div class="w-full h-full flex items-center justify-center text-blue-200">
                  <ILucideBuilding2 class="w-8 h-8" />
                </div>
              )}
            </div>

            {/* 中间：信息流 */}
            <div class="flex-1 ml-4 flex flex-col min-w-0 pr-2">
              <div class="flex items-center gap-2 mb-1">
                <h3 class="text-base font-black text-gray-900 truncate tracking-tight leading-tight">
                  {selectedSite?.name ?? ''}
                </h3>
              </div>

              <div class="flex items-center gap-1 text-gray-500">
                <ILucideMapPin class="w-3 h-3 shrink-0 text-blue-500/70" />
                <span class="text-xs font-bold truncate">
                  {selectedSite?.city ?? ''} · {selectedSite?.district ?? ''}
                </span>
              </div>

              <div class="flex items-center gap-3 mt-2.5">
                <div class="flex items-center gap-1 bg-gray-50 px-2 py-0.5 rounded-lg border border-gray-100">
                  <ILucideHash class="w-2 h-2 text-gray-400" />
                  <span class="text-[9px] font-black font-mono text-gray-400 uppercase">
                    {selectedSite?.code ?? ''}
                  </span>
                </div>
                <div class="flex items-center gap-1">
                  <ILucideCalendarDays class="w-2 h-2 text-gray-300" />
                  <span class="text-[9px] font-bold text-gray-400">
                    {formatDate(selectedSite?.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* 右侧：交互按钮 (精简药丸样式 - 稍微加大) */}
            <div class="shrink-0 ml-1 active:scale-95 transition-transform origin-right">
              <div class="flex items-center gap-1.5 px-3 py-1 bg-blue-50/90 border border-blue-100/60 rounded-full scale-[0.95] origin-right">
                <ILucideArrowLeftRight class="w-3 h-3 text-blue-600" />
                <span class="text-[10px] font-black text-blue-600 uppercase tracking-tighter">
                  切换
                </span>
              </div>
            </div>
          </div>
      )
    }
  },
})
