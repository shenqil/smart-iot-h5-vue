import { defineComponent, watch } from 'vue'
import { useDeviceStore } from '@/stores/device'
import { Cell, ImagePreview, Result } from '@varlet/ui'
import ILucideMapPin from '~icons/lucide/map-pin'
import ILucideCalendar from '~icons/lucide/calendar'
import ILucideHash from '~icons/lucide/hash'
import ILucideInfo from '~icons/lucide/info'
import ILucideGlobe from '~icons/lucide/globe'
import ILucideBuilding from '~icons/lucide/building'
import { usePageTitle } from '@/hooks/usePageTitle'

export default defineComponent({
  name: 'SiteInfoPage',
  setup() {
    const deviceStore = useDeviceStore()
    const { setPageTitle } = usePageTitle()

    // 动态同步全局 AppBar 标题
    watch(
      () => deviceStore.selectedSite?.name,
      (newName) => {
        if (newName) setPageTitle(newName)
      },
      { immediate: true }
    )

    /** 格式化秒级时间戳 */
    const formatDate = (ts?: number) => {
      if (!ts) return '--'
      return new Date(ts * 1000).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    /** 图片预览逻辑 */
    const handlePreview = (current: string, all: string[]) => {
      const images = Array.from(new Set(all)).filter(Boolean)
      if (images.length === 0) return
      
      const initialIndex = images.indexOf(current)
      ImagePreview({
        images,
        initialIndex: initialIndex >= 0 ? initialIndex : 0,
      })
    }

    return () => {
      const site = deviceStore.selectedSite

      if (!site) {
        return (
          <div class="flex flex-col items-center justify-center pt-20">
            <Result type="empty" description="未找到园区信息" class="!bg-transparent" />
          </div>
        )
      }

      // 合并封面图和详情图库，去重并过滤空值
      const allImages = Array.from(new Set([site.coverImage, ...(site.images || [])])).filter(Boolean)

      return (
        <div class="min-h-full bg-gray-50 pb-6">
          {/* 1. 顶部视觉区：封面图 */}
          <div class="w-full h-56 bg-gray-200 overflow-hidden relative shadow-inner">
            {site.coverImage ? (
              <img
                src={site.coverImage}
                class="w-full h-full object-cover active:opacity-90 transition-opacity"
                onClick={() => handlePreview(site.coverImage, allImages)}
                referrerpolicy="no-referrer"
                alt="site-cover"
              />
            ) : (
              <div class="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                <ILucideBuilding class="w-10 h-10 opacity-20" />
                <span class="text-xs font-medium">暂无园区封面</span>
              </div>
            )}
          </div>

          {/* 2. 信息详情区 */}
          <div class="p-4 space-y-4">
            {/* 基础信息卡片 */}
            <div class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <div class="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
                <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Basic Information</span>
                <span class="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-500 rounded-full font-bold">{site.type || '通用'}</span>
              </div>
              <Cell
                title="园区名称"
                description={site.name}
                v-slots={{ icon: () => <ILucideInfo class="w-4 h-4 mr-2 text-blue-500" /> }}
              />
              <Cell
                title="园区编码"
                description={site.code}
                v-slots={{ icon: () => <ILucideHash class="w-4 h-4 mr-2 text-indigo-500" /> }}
              />
              <Cell
                title="接入时间"
                description={formatDate(site.createdAt)}
                v-slots={{ icon: () => <ILucideCalendar class="w-4 h-4 mr-2 text-emerald-500" /> }}
              />
            </div>

            {/* 位置信息卡片 */}
            <div class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <div class="px-4 py-3 border-b border-gray-50">
                <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location & Address</span>
              </div>
              <Cell
                title="详细地址"
                description={site.address || '暂无详细地址'}
                v-slots={{ icon: () => <ILucideMapPin class="w-4 h-4 mr-2 text-red-500" /> }}
              />
              <Cell
                title="行政区划"
                description={`${site.province || ''} ${site.city || ''} ${site.district || ''}`}
                v-slots={{ icon: () => <ILucideGlobe class="w-4 h-4 mr-2 text-blue-400" /> }}
              />
              <Cell
                title="地理坐标"
                description={`${site.longitude?.toFixed(6)}, ${site.latitude?.toFixed(6)}`}
                v-slots={{ icon: () => <ILucideMapPin class="w-4 h-4 mr-2 text-orange-500" /> }}
              />
            </div>

            {/* 园区简介 */}
            <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h3 class="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                <span class="w-1 h-3.5 bg-blue-500 rounded-full"></span>
                园区简介
              </h3>
              <p class="text-sm text-gray-500 leading-relaxed indent-0">
                {site.description || '该园区暂未填写描述信息。'}
              </p>
            </div>

            {/* 图片库 (排除封面图后的展示) */}
            {site.images && site.images.length > 0 && (
              <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <h3 class="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span class="w-1 h-3.5 bg-indigo-500 rounded-full"></span>
                  园区实况
                  <span class="text-[10px] font-normal text-gray-400 ml-1">({site.images.length})</span>
                </h3>
                <div class="grid grid-cols-3 gap-2.5">
                  {site.images.map((img, index) => (
                    <div
                      key={index}
                      class="aspect-square rounded-xl overflow-hidden bg-gray-50 active:scale-95 transition-transform"
                      onClick={() => handlePreview(img, allImages)}
                    >
                      <img 
                        src={img} 
                        class="w-full h-full object-cover" 
                        referrerpolicy="no-referrer" 
                        alt={`site-gallery-${index}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )
    }
  },
})
