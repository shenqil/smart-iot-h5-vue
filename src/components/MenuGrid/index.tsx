import { defineComponent, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getMiniprogramMenusAllApi, type IMiniprogramMenuItem } from '@/api/auth/miniprogramMenus'
import { Skeleton, Snackbar } from '@varlet/ui'

export default defineComponent({
  name: 'MenuGrid',
  setup() {
    const menus = ref<IMiniprogramMenuItem[]>([])
    const loading = ref(true)
    const router = useRouter()

    const fetchMenus = async () => {
      loading.value = true
      try {
        const data = await getMiniprogramMenusAllApi()
        // 按 sort 排序
        menus.value = data.sort((a, b) => a.sort - b.sort)
      } catch (error) {
        console.error('[MenuGrid] Fetch menus failed:', error)
      } finally {
        loading.value = false
      }
    }

    const handleMenuClick = (menu: IMiniprogramMenuItem) => {
      if (menu.code === 'BasicInformation') {
        router.push('/site-info')
      } else if (
        [
          'DataAcquisition',
          'IntelligentControl',
          'WaterFertilizerIntegration',
          'SeedlingConditionMonitoring',
          'VideoSurveillance',
          'DataAnalysis',
          'EarlyWarningCenter',
        ].includes(menu.code)
      ) {
        router.push({ name: menu.code })
      } else {
        Snackbar.info(`功能 ${menu.title} 正在开发中...`)
      }
    }
    onMounted(() => {
      fetchMenus()
    })

    return () => {
      if (loading.value) {
        return (
          <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
            <div class="grid grid-cols-4 gap-y-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} class="flex flex-col items-center gap-2">
                  <Skeleton loading={true} rows={0} class="w-10 h-10 rounded-xl !p-0" />
                  <Skeleton loading={true} rows={1} title-width="60%" class="!p-0" />
                </div>
              ))}
            </div>
          </div>
        )
      }

      if (menus.value.length === 0) return null

      return (
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
          <div class="grid grid-cols-4 gap-y-6">
            {menus.value.map((menu) => (
              <div
                key={menu.id}
                class="flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                onClick={() => handleMenuClick(menu)}
              >
                <div class="w-11 h-11 bg-gray-50 rounded-xl flex items-center justify-center overflow-hidden">
                  {menu.image ? (
                    <img
                      src={menu.image}
                      alt={menu.title}
                      class="w-full h-full object-contain"
                      referrerpolicy="no-referrer"
                    />
                  ) : (
                    <div class="w-6 h-6 bg-gray-200 rounded-lg animate-pulse" />
                  )}
                </div>
                <span class="text-[11px] font-medium text-gray-700 tracking-tight text-center truncate w-full px-1">
                  {menu.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      )
    }
  },
})
