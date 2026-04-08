import { defineComponent, ref } from 'vue'
import { PullRefresh } from '@varlet/ui'
import { useAuthStore } from '@/stores/auth'
import { useDeviceStore } from '@/stores/device'
import WeatherCard from '@/components/WeatherCard'
import SiteCard from '@/components/SiteCard'
import MenuGrid from '@/components/MenuGrid'
import DeviceDistributionChart from '@/components/DeviceDistributionChart'

export default defineComponent({
  // 必须与 GlobalLayout 的 keepAliveTabs 一致
  name: 'HomePage',
  setup() {
    const authStore = useAuthStore()
    const deviceStore = useDeviceStore()
    const isRefreshing = ref(false)

    /** 下拉刷新逻辑 */
    const handleRefresh = async () => {
      if (authStore.currentCompanyId) {
        try {
          await deviceStore.initContext(authStore.currentCompanyId)
        } catch (err) {
          console.error('[HomePage] Refresh failed:', err)
        }
      }
      isRefreshing.value = false
    }
    return () => (
      <PullRefresh
        v-model={isRefreshing.value}
        onRefresh={handleRefresh}
        success-text="数据已更新"
        class="min-h-full"
      >
        <div class="pb-6 flex flex-col">
          {/* 1. 天气板块 (通栏) */}
          <WeatherCard />

          {/* 2. 园区板块 (通栏, sticky 吸顶) */}
          <VarSticky offsetTop={0}>
            <SiteCard />
          </VarSticky>

          <div class="p-4 flex flex-col gap-6">
            {/* 3. 业务功能区 (内距隔离) */}
            <MenuGrid />

            {/* 4. 统计图表区 */}
            <DeviceDistributionChart />
          </div>
        </div>
      </PullRefresh>
    )
  },
})
