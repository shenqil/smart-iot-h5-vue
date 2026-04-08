import { useThrottleFn, useIntersectionObserver } from '@vueuse/core'
import { Snackbar } from '@varlet/ui'
import { useLayoutOffsets } from '@/hooks/useLayoutOffsets'
import { useAuthStore } from '@/stores/auth'
import { usePageTitle } from '@/hooks/usePageTitle'
import {
  getDeviceAlarmsApi,
  batchProcessDeviceAlarmsApi,
  type IDeviceAlarmRecord,
} from '@/api/auth/deviceAlarms'
import { PAGE_SIZE, type AlarmLevel } from './config'
import AlarmCard from './components/AlarmCard'
import AlarmSearchBar from './components/AlarmSearchBar'
import AlarmProcessPopup from './components/AlarmProcessPopup'
import AlarmFilterPopup from './components/AlarmFilterPopup'
import ILucideBellRing from '~icons/lucide/bell-ring'
import ILucideCheckCheck from '~icons/lucide/check-check'
import ILucideX from '~icons/lucide/x'

const AlarmEmptyState = defineComponent({
  name: 'AlarmEmptyState',
  setup() {
    return () => (
      <div class="flex flex-col items-center justify-center py-24 gap-4">
        <div class="w-16 h-16 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
          <ILucideBellRing class="w-7 h-7 text-slate-200" />
        </div>
        <div class="text-center">
          <p class="text-sm font-bold text-slate-600">暂无告警记录</p>
          <p class="text-xs text-slate-400 mt-1">当前条件下没有找到告警数据</p>
        </div>
      </div>
    )
  },
})

export default defineComponent({
  name: 'EarlyWarningPage',
  setup() {
    const authStore = useAuthStore()
    const { setPageTitle } = usePageTitle()
    setPageTitle('预警中心')

    const sentinelRef = ref<HTMLElement | null>(null)

    const { topOffsetPx } = useLayoutOffsets()

    const activeTab = ref(0)
    const searchQ = ref('')
    const filterLevel = ref<AlarmLevel | undefined>()
    const alarmList = ref<IDeviceAlarmRecord[]>([])
    const loading = ref(false)
    const isRefreshing = ref(false)
    const listFinished = ref(false)
    const currentPage = ref(1)
    const totalCount = ref(0)

    const processVisible = ref(false)
    const processingAlarm = ref<IDeviceAlarmRecord | null>(null)
    const isBatchAll = ref(false)
    const processorName = ref('')
    const processRemark = ref('')
    const processSubmitting = ref(false)

    const filterVisible = ref(false)

    const isProcessedFilter = computed<0 | 1 | undefined>(() => {
      if (activeTab.value === 1) return 0
      if (activeTab.value === 2) return 1
      return undefined
    })

    const hasActiveFilter = computed(() => filterLevel.value !== undefined)
    const showBatchFab = computed(() => activeTab.value === 1 && totalCount.value > 0)

    let currentFetchId = 0

    const fetchAlarms = async (reset: boolean) => {
      if (!reset && (loading.value || listFinished.value)) return
      const fetchId = ++currentFetchId
      if (reset) {
        alarmList.value = []
        currentPage.value = 1
        listFinished.value = false
      }
      loading.value = true
      try {
        const res = await getDeviceAlarmsApi({
          q: searchQ.value.trim() || undefined,
          alarmLevel: filterLevel.value,
          isProcessed: isProcessedFilter.value,
          pageNumber: currentPage.value,
          pageSize: PAGE_SIZE,
        })
        if (fetchId !== currentFetchId) return
        const records = res?.records ?? []
        totalCount.value = res?.totalCount ?? 0
        alarmList.value.push(...records)
        if (alarmList.value.length >= totalCount.value || records.length < PAGE_SIZE) {
          listFinished.value = true
        } else {
          currentPage.value++
        }
      } catch {
        // HTTP 拦截器已统一处理
      } finally {
        if (fetchId === currentFetchId) loading.value = false
      }
    }

    useIntersectionObserver(
      sentinelRef,
      ([entry]) => {
        if (entry?.isIntersecting && !loading.value && !listFinished.value) {
          fetchAlarms(false)
        }
      },
      { root: null, rootMargin: '0px 0px 120px 0px' },
    )

    const handleRefresh = async () => {
      await fetchAlarms(true)
      isRefreshing.value = false
    }

    watch(activeTab, () => fetchAlarms(true), { immediate: true })

    const throttledSearch = useThrottleFn(() => fetchAlarms(true), 600)
    const onSearchInput = (val: string) => {
      searchQ.value = val
      throttledSearch()
    }
    const onSearchClear = () => {
      searchQ.value = ''
      fetchAlarms(true)
    }

    const defaultProcessorName = () =>
      authStore.userInfo?.nickname || authStore.userInfo?.username || ''

    const openProcessSingle = (alarm: IDeviceAlarmRecord) => {
      processingAlarm.value = alarm
      isBatchAll.value = false
      processorName.value = defaultProcessorName()
      processRemark.value = ''
      processVisible.value = true
    }

    const openProcessAll = () => {
      processingAlarm.value = null
      isBatchAll.value = true
      processorName.value = defaultProcessorName()
      processRemark.value = ''
      processVisible.value = true
    }

    const submitProcess = async () => {
      if (!processorName.value.trim()) {
        Snackbar.warning('请填写处理人姓名')
        return
      }
      processSubmitting.value = true
      try {
        const res = await batchProcessDeviceAlarmsApi({
          ids: isBatchAll.value
            ? undefined
            : processingAlarm.value
              ? [processingAlarm.value.id]
              : undefined,
          processorName: processorName.value.trim(),
          processRemark: processRemark.value.trim() || undefined,
        })
        processVisible.value = false
        Snackbar.success(`已成功处理 ${res.processedCount} 条告警`)
        fetchAlarms(true)
      } catch {
        // 拦截器已处理
      } finally {
        processSubmitting.value = false
      }
    }

    const applyFilter = (level: AlarmLevel | undefined) => {
      filterLevel.value = level
      fetchAlarms(true)
    }

    const resetFilter = () => {
      filterLevel.value = undefined
      fetchAlarms(true)
    }

    return () => (
      <div class="min-h-full bg-slate-50">
        {/* Sticky: Tabs + Search */}
        <VarSticky offsetTop={topOffsetPx.value} z-index={50}>
          <div class="bg-white shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
            <var-tabs
              v-model:active={activeTab.value}
              color="white"
              active-color="var(--color-primary)"
              inactive-color="#94a3b8"
              indicator-color="var(--color-primary)"
            >
              <var-tab>全部</var-tab>
              <var-tab>未处理</var-tab>
              <var-tab>已处理</var-tab>
            </var-tabs>

            <AlarmSearchBar
              modelValue={searchQ.value}
              hasFilter={hasActiveFilter.value}
              onUpdate:modelValue={onSearchInput}
              onFilter={() => (filterVisible.value = true)}
              onClear={onSearchClear}
            />
          </div>
        </VarSticky>

        {/* 统计条 */}
        <div class="flex items-center justify-between px-4 py-1.5">
          <p class="text-[11px] text-slate-400">
            共 <span class="font-bold text-slate-600">{totalCount.value}</span> 条记录
          </p>
          {hasActiveFilter.value && (
            <div
              class="flex items-center gap-0.5 text-[11px] text-blue-500 font-bold cursor-pointer active:opacity-70"
              onClick={resetFilter}
            >
              <ILucideX class="w-3 h-3" />
              清除筛选
            </div>
          )}
        </div>

        {/* 列表主体 */}
        <VarPullRefresh
          v-model={isRefreshing.value}
          onRefresh={handleRefresh}
          success-text="数据已更新"
        >
          <div class="px-4 pb-36 pt-1 flex flex-col gap-2.5">
            {alarmList.value.length === 0 && !loading.value && <AlarmEmptyState />}

            {alarmList.value.map((alarm) => (
              <AlarmCard key={alarm.id} alarm={alarm} onProcess={() => openProcessSingle(alarm)} />
            ))}

            {loading.value && (
              <div class="flex justify-center py-4">
                <VarLoading type="circle" size="small" color="var(--color-primary)" />
              </div>
            )}

            {listFinished.value && alarmList.value.length > 0 && (
              <p class="text-center text-[10px] text-slate-400 py-3">没有更多了</p>
            )}

            {!listFinished.value && <div ref={sentinelRef} class="h-px" />}
          </div>
        </VarPullRefresh>

        {/* 一键处理 FAB */}
        {showBatchFab.value && (
          <div class="fixed inset-x-4 z-40" style={{ bottom: 'calc(24px + var(--safe-bottom))' }}>
            <div
              class="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-500 shadow-[0_4px_16px_rgba(59,130,246,0.35)] cursor-pointer active:bg-blue-600 transition-colors"
              onClick={openProcessAll}
            >
              <ILucideCheckCheck class="w-4.5 h-4.5 text-white" />
              <span class="text-sm font-bold text-white">一键处理全部未处理告警</span>
            </div>
          </div>
        )}

        {/* 处理弹窗 */}
        <AlarmProcessPopup
          show={processVisible.value}
          onUpdate:show={(v: boolean) => (processVisible.value = v)}
          alarm={processingAlarm.value}
          isBatchAll={isBatchAll.value}
          processorName={processorName.value}
          onUpdate:processorName={(v: string) => (processorName.value = v)}
          processRemark={processRemark.value}
          onUpdate:processRemark={(v: string) => (processRemark.value = v)}
          loading={processSubmitting.value}
          onSubmit={submitProcess}
        />

        {/* 筛选弹窗 */}
        <AlarmFilterPopup
          show={filterVisible.value}
          onUpdate:show={(v: boolean) => (filterVisible.value = v)}
          level={filterLevel.value}
          onApply={(level: AlarmLevel | undefined) => applyFilter(level)}
          onReset={resetFilter}
        />

        <VarBackTop target="#layout-main" duration={300} bottom={80} right={16} />
      </div>
    )
  },
})
