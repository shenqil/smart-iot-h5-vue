import { defineComponent, ref, render, h, type PropType, onMounted } from 'vue'
import { getMyDevicesApi, type IMyDeviceRecord } from '@/api/auth/myDevices'
import { getDeviceTypesAllApi, type IDeviceTypeItem } from '@/api/auth/deviceTypes'
import { useDeviceStore } from '@/stores/device'
import { setCachedDeviceNameByTypes } from '@/utils/deviceCache'
import ILucideSearch from '~icons/lucide/search'
import ILucideX from '~icons/lucide/x'
import ILucideCheck from '~icons/lucide/check'
import ILucideChevronRight from '~icons/lucide/chevron-right'

const PAGE_SIZE = 10

const DeviceSelectorView = defineComponent({
  name: 'DeviceSelectorView',
  props: {
    allowedTypes: {
      type: Array as PropType<string[]>,
      default: () => [],
    },
    onResolve: {
      type: Function as PropType<(device: IMyDeviceRecord | null) => void>,
      required: true,
    },
    onRemove: {
      type: Function as PropType<() => void>,
      required: true,
    },
  },
  setup(props) {
    const deviceStore = useDeviceStore()
    const isVisible = ref(false)
    const keyword = ref('')
    const results = ref<IMyDeviceRecord[]>([])
    const listLoading = ref(false)
    const finished = ref(false)
    const typeMap = ref<Map<string, IDeviceTypeItem>>(new Map())
    let page = 1
    let debounceTimer: ReturnType<typeof setTimeout> | null = null

    onMounted(async () => {
      isVisible.value = true
      try {
        const types = await getDeviceTypesAllApi()
        typeMap.value = new Map(types.map((t) => [t.type, t]))
      } catch {}
    })

    const getTypeName = (type: string) => typeMap.value.get(type)?.name ?? type

    const isSelected = (device: IMyDeviceRecord) =>
      deviceStore.selectedDevice?.deviceNum === device.deviceNum

    const loadMore = async () => {
      const siteCode = deviceStore.selectedSite?.code
      if (!siteCode) return
      try {
        const res = await getMyDevicesApi({
          siteCode: [siteCode],
          deviceType: props.allowedTypes.length > 0 ? props.allowedTypes : undefined,
          q: keyword.value.trim() || undefined,
          pageNumber: page,
          pageSize: PAGE_SIZE,
        })
        results.value = [...results.value, ...res.records]
        finished.value = results.value.length >= res.totalCount
        page++
      } catch {
        finished.value = true
      }
      listLoading.value = false
    }

    watch(keyword, () => {
      if (debounceTimer) clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => {
        results.value = []
        page = 1
        finished.value = false
      }, 300)
    })

    const handleSelect = (device: IMyDeviceRecord) => {
      deviceStore.changeDevice(device)
      const siteCode = deviceStore.selectedSite?.code || null
      setCachedDeviceNameByTypes(siteCode, props.allowedTypes, device.name || null)
      isVisible.value = false
      props.onResolve(device)
    }

    const handleClose = () => {
      isVisible.value = false
    }

    return () => (
      <var-popup
        show={isVisible.value}
        onUpdate:show={(v: boolean) => {
          isVisible.value = v
        }}
        position="bottom"
        onClosed={props.onRemove}
      >
        <div class="bg-white rounded-t-3xl h-[80vh] flex flex-col">
          {/* Drag handle */}
          <div class="flex justify-center pt-3 pb-1">
            <div class="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          {/* Header */}
          <div class="px-5 pb-3 flex items-center justify-between">
            <div>
              <h3 class="text-base font-black text-slate-900">选择设备</h3>
              <p class="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                {deviceStore.selectedSite?.name || '未选择园区'}
              </p>
            </div>
            <div
              class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 cursor-pointer active:bg-slate-200 transition-colors"
              onClick={handleClose}
            >
              <ILucideX class="w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* Search input */}
          <div class="px-5 pb-3">
            <VarInput
              v-model={keyword.value}
              placeholder="搜索设备名称或 SN"
              clearable
              size="small"
              v-slots={{
                'prepend-icon': () => <ILucideSearch class="w-4 h-4 text-slate-400" />,
              }}
            />
          </div>

          {/* Device list */}
          <div class="flex-1 overflow-y-auto">
            <VarList
              v-model:loading={listLoading.value}
              finished={finished.value}
              onLoad={loadMore}
              finishedText={results.value.length > 0 ? '没有更多了' : ''}
            >
              {results.value.length === 0 && finished.value && (
                <div class="py-16 text-center">
                  <VarResult type="empty" description="暂无设备" class="p-0!" />
                </div>
              )}

              {results.value.map((device) => {
                const selected = isSelected(device)
                return (
                  <div
                    key={device.deviceNum}
                    class={[
                      'flex items-center gap-3 py-3.5 border-b border-slate-50 px-5 cursor-pointer transition-colors',
                      selected ? 'bg-blue-50/50' : 'active:bg-slate-50',
                    ]}
                    onClick={() => handleSelect(device)}
                  >
                    <div
                      class={[
                        'w-2.5 h-2.5 rounded-full shrink-0',
                        device.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300',
                      ]}
                    />
                    <div class="flex-1 min-w-0">
                      <p class={['text-sm font-bold truncate', selected ? 'text-blue-600' : 'text-slate-800']}>
                        {device.name || device.description || `设备${device.deviceNum}`}
                      </p>
                      <p class="text-[10px] text-slate-400 mt-0.5">
                        <span class="font-mono">SN: {device.deviceNum}</span>
                        <span class="mx-1">·</span>
                        <span>{getTypeName(device.deviceType)}</span>
                      </p>
                    </div>
                    {selected ? (
                      <ILucideCheck class="w-4 h-4 text-blue-500 shrink-0" />
                    ) : (
                      <ILucideChevronRight class="w-4 h-4 text-slate-300 shrink-0" />
                    )}
                  </div>
                )
              })}
            </VarList>
          </div>
        </div>
      </var-popup>
    )
  },
})

let activeDeviceInstanceRemover: (() => void) | null = null

export async function showDeviceSelector(
  allowedTypes: string[] = [],
): Promise<IMyDeviceRecord | null> {
  if (activeDeviceInstanceRemover) {
    activeDeviceInstanceRemover()
  }

  const container = document.createElement('div')
  container.setAttribute('data-device-selector-container', '')
  document.body.appendChild(container)

  return new Promise((resolve) => {
    const remove = () => {
      render(null, container)
      container.remove()
      activeDeviceInstanceRemover = null
    }

    activeDeviceInstanceRemover = remove

    const vnode = h(DeviceSelectorView, {
      allowedTypes,
      onResolve: (device: IMyDeviceRecord | null) => {
        resolve(device)
      },
      onRemove: remove,
    })

    render(vnode, container)
  })
}

export default showDeviceSelector
