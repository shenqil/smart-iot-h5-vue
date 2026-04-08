import { defineComponent, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useDeviceStore } from '@/stores/device'
import { usePageTitle } from '@/hooks/usePageTitle'
import HistoricalData from './components/HistoricalData'
import DataComparison from './components/DataComparison'
import { useLayoutOffsets } from '@/hooks/useLayoutOffsets'

export default defineComponent({
  name: 'DataAnalysisPage',
  setup() {
    const route = useRoute()
    const deviceStore = useDeviceStore()
    const { setPageTitle } = usePageTitle()
    const active = ref(0)

    // 动态标题逻辑
    watch(
      () => deviceStore.selectedDevice?.name,
      (name) => {
        if (name) setPageTitle(name)
        else setPageTitle((route.meta.title as string) || '')
      },
      { immediate: true },
    )

    const { topOffsetPx } = useLayoutOffsets()

    return () => (
      <div class="min-h-full bg-slate-50">
        <VarSticky offsetTop={topOffsetPx.value}>
          <var-tabs
            v-model:active={active.value}
            can-swipe={false}
            color="white"
            active-color="#2563eb"
            inactive-color="#64748b"
            indicator-color="#2563eb"
            class="shadow-sm"
          >
            <var-tab>历史数据</var-tab>
            <var-tab>数据对比</var-tab>
          </var-tabs>
        </VarSticky>

        {active.value === 0 ? <HistoricalData /> : <DataComparison />}
      </div>
    )
  },
})
