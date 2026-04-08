import { defineComponent, ref, render, h, type PropType, onMounted } from 'vue'
import { getMySitesApi, type IMySiteRecord } from '@/api/auth/mySites'
import { useDeviceStore } from '@/stores/device'
import { useAuthStore } from '@/stores/auth'
import ILucideSearch from '~icons/lucide/search'
import ILucideX from '~icons/lucide/x'
import ILucideCheck from '~icons/lucide/check'
import ILucideChevronRight from '~icons/lucide/chevron-right'
import ILucideBuilding2 from '~icons/lucide/building-2'

const PAGE_SIZE = 10

const SiteSelectorView = defineComponent({
  name: 'SiteSelectorView',
  props: {
    onResolve: {
      type: Function as PropType<(site: IMySiteRecord | null) => void>,
      required: true,
    },
    onRemove: {
      type: Function as PropType<() => void>,
      required: true,
    },
  },
  setup(props) {
    const deviceStore = useDeviceStore()
    const authStore = useAuthStore()
    const isVisible = ref(false)
    const keyword = ref('')
    const results = ref<IMySiteRecord[]>([])
    const listLoading = ref(false)
    const finished = ref(false)
    let page = 1
    let debounceTimer: ReturnType<typeof setTimeout> | null = null

    onMounted(() => {
      isVisible.value = true
    })

    const isSelected = (site: IMySiteRecord) =>
      deviceStore.selectedSite?.code === site.code

    const loadMore = async () => {
      try {
        const res = await getMySitesApi({
          siteName: keyword.value.trim() || undefined,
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

    const handleSelect = (site: IMySiteRecord) => {
      if (authStore.currentCompanyId) {
        deviceStore.changeSite(authStore.currentCompanyId, site)
      }
      isVisible.value = false
      props.onResolve(site)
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
            <h3 class="text-base font-black text-slate-900">切换园区</h3>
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
              placeholder="搜索园区名称"
              clearable
              size="small"
              v-slots={{
                'prepend-icon': () => <ILucideSearch class="w-4 h-4 text-slate-400" />,
              }}
            />
          </div>

          {/* Site list */}
          <div class="flex-1 overflow-y-auto">
            <VarList
              v-model:loading={listLoading.value}
              finished={finished.value}
              onLoad={loadMore}
              finishedText={results.value.length > 0 ? '没有更多了' : ''}
            >
              {results.value.length === 0 && finished.value && (
                <div class="py-16 text-center">
                  <VarResult type="empty" description="未找到匹配园区" class="p-0!" />
                </div>
              )}

              {results.value.map((site) => {
                const selected = isSelected(site)
                return (
                  <div
                    key={site.code}
                    class={[
                      'flex items-center gap-3 py-3.5 border-b border-slate-50 px-5 cursor-pointer transition-colors',
                      selected ? 'bg-blue-50/50' : 'active:bg-slate-50',
                    ]}
                    onClick={() => handleSelect(site)}
                  >
                    <div class="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      {site.coverImage ? (
                        <img
                          src={site.coverImage}
                          class="w-full h-full object-cover"
                          referrerpolicy="no-referrer"
                        />
                      ) : (
                        <div class="w-full h-full flex items-center justify-center text-slate-300">
                          <ILucideBuilding2 class="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class={['text-sm font-bold truncate', selected ? 'text-blue-600' : 'text-slate-800']}>
                        {site.name}
                      </p>
                      <p class="text-[10px] text-slate-400 mt-0.5">
                        <span>{site.city}</span>
                        <span class="mx-1">·</span>
                        <span class="font-mono">#{site.code}</span>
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

let activeInstanceRemover: (() => void) | null = null

export async function showSiteSelector(): Promise<IMySiteRecord | null> {
  if (activeInstanceRemover) {
    activeInstanceRemover()
  }

  const container = document.createElement('div')
  container.setAttribute('data-selector-container', '')
  document.body.appendChild(container)

  return new Promise((resolve) => {
    const remove = () => {
      render(null, container)
      container.remove()
      activeInstanceRemover = null
    }

    activeInstanceRemover = remove

    const vnode = h(SiteSelectorView, {
      onResolve: (site: IMySiteRecord | null) => {
        resolve(site)
      },
      onRemove: remove,
    })

    render(vnode, container)
  })
}

export default showSiteSelector
