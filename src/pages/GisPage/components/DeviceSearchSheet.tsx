import { getMyDevicesApi, type IMyDeviceRecord } from '@/api/auth/myDevices'
import { getDeviceTypesAllApi, type IDeviceTypeItem } from '@/api/auth/deviceTypes'
import { useDeviceStore } from '@/stores/device'
import { getDeviceTypeIcon, isDeviceOnline } from '@/utils/deviceIcon'
import ILucideSearch from '~icons/lucide/search'
import ILucideX from '~icons/lucide/x'
import ILucideChevronRight from '~icons/lucide/chevron-right'

const PAGE_SIZE = 10

export default defineComponent({
  name: 'DeviceSearchSheet',
  emits: ['close', 'select'],
  setup(_, { emit }) {
    const deviceStore = useDeviceStore()
    const keyword = ref('')
    const results = ref<IMyDeviceRecord[]>([])
    const listLoading = ref(false)
    const finished = ref(false)
    const typeMap = ref<Map<string, IDeviceTypeItem>>(new Map())
    let page = 1
    let timer: ReturnType<typeof setTimeout> | null = null

    getDeviceTypesAllApi().then(types => { typeMap.value = new Map(types.map(t => [t.type, t])) })

    const typeName = (t: string) => typeMap.value.get(t)?.name ?? t

    const loadMore = async () => {
      const siteCode = deviceStore.selectedSite?.code
      try {
        const res = await getMyDevicesApi({
          siteCode: siteCode ? [siteCode] : undefined,
          q: keyword.value.trim() || undefined,
          pageNumber: page,
          pageSize: PAGE_SIZE,
        })
        results.value = [...results.value, ...res.records]
        finished.value = results.value.length >= res.totalCount
        page++
      } catch { finished.value = true }
      listLoading.value = false
    }

    watch(keyword, () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => { results.value = []; page = 1; finished.value = false }, 300)
    })

    return () => (
      <div class="bg-white rounded-t-3xl h-[80vh] flex flex-col">
        <div class="flex justify-center pt-3 pb-1"><div class="w-10 h-1 rounded-full bg-slate-200" /></div>

        <div class="px-5 pb-3 flex items-center justify-between">
          <h3 class="text-base font-black text-slate-900">搜索设备</h3>
          <div class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 cursor-pointer active:bg-slate-200 transition-colors" onClick={() => emit('close')}>
            <ILucideX class="w-4 h-4 text-slate-400" />
          </div>
        </div>

        <div class="px-5 pb-3">
          <VarInput v-model={keyword.value} placeholder="输入设备名称搜索" clearable size="small"
            v-slots={{ 'prepend-icon': () => <ILucideSearch class="w-4 h-4 text-slate-400" /> }}
          />
        </div>

        <div class="flex-1 overflow-y-auto">
          <VarList v-model:loading={listLoading.value} finished={finished.value} onLoad={loadMore} finishedText={results.value.length > 0 ? '没有更多了' : ''}>
            {results.value.length === 0 && finished.value && (
              <div class="py-16 text-center"><VarResult type="empty" description="未找到相关设备" class="p-0!" /></div>
            )}
            {results.value.map(device => {
              const Icon = getDeviceTypeIcon(device.deviceType)
              const online = isDeviceOnline(device)
              return (
                <div key={device.deviceNum} class="flex items-center gap-3 py-3.5 border-b border-slate-50 cursor-pointer active:bg-slate-50 px-5 transition-colors" onClick={() => emit('select', device)}>
                  <div class={['w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 shadow-[0_1px_4px_rgba(0,0,0,0.12)]', online ? 'bg-white border-emerald-500' : 'bg-white border-slate-300']}>
                    <Icon class={['w-3.5 h-3.5', online ? 'text-emerald-600' : 'text-slate-400']} />
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-bold text-slate-800 truncate">{device.name || device.description || `设备${device.deviceNum}`}</p>
                    <p class="text-[10px] text-slate-400 mt-0.5">
                      <span class="font-mono">SN: {device.deviceNum}</span>
                      <span class="mx-1">·</span>
                      <span>{typeName(device.deviceType)}</span>
                    </p>
                  </div>
                  <ILucideChevronRight class="w-4 h-4 text-slate-300 shrink-0" />
                </div>
              )
            })}
          </VarList>
        </div>
      </div>
    )
  },
})
