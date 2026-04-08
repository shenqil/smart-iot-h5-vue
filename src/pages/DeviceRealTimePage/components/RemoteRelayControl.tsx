import { type IRelayWithData } from '@/api/auth/myDevices'
import RelayControlItem from './RelayControlItem'

const RelaySkeleton = defineComponent({
  name: 'RelaySkeleton',
  setup() {
    return () => (
      <div class="bg-white rounded-xl shadow-sm overflow-hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            class={['flex items-center gap-3 px-4 py-3', i > 0 && 'border-t border-slate-50']}
          >
            <div class="w-9 h-9 rounded-xl bg-slate-100 animate-pulse shrink-0" />
            <div class="flex-1 space-y-2">
              <div class="h-3.5 rounded-lg bg-slate-100 animate-pulse w-2/5" />
              <div class="h-2.5 rounded bg-slate-100 animate-pulse w-1/5" />
            </div>
            <div class="w-11 h-6 rounded-full bg-slate-100 animate-pulse shrink-0" />
          </div>
        ))}
      </div>
    )
  },
})

export default defineComponent({
  name: 'RemoteRelayControl',
  props: {
    relays: {
      type: Array as PropType<IRelayWithData[]>,
      required: true,
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const showSkeleton = computed(() => props.loading && props.relays.length === 0)

    return () => (
      <section>
        <div class="flex items-center gap-2.5 mb-3">
          <div class="w-1 h-3.5 bg-amber-500 rounded-full shrink-0" />
          <div>
            <h2 class="text-xs font-black text-slate-700 leading-none">继电器远程控制</h2>
            <span class="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 block">
              Smart Control Center
            </span>
          </div>
        </div>

        {showSkeleton.value ? (
          <RelaySkeleton />
        ) : props.relays.length > 0 ? (
          <div class="bg-white rounded-xl shadow-sm overflow-hidden">
            {props.relays.map((relay, index) => (
              <div key={relay.standardId}>
                <RelayControlItem relay={relay} />
                {index < props.relays.length - 1 && (
                  <div class="h-px bg-slate-50 mx-4" />
                )}
              </div>
            ))}
          </div>
        ) : (
          <div class="bg-white rounded-xl shadow-sm py-12 flex flex-col items-center">
            <VarResult type="empty" description="暂无继电器配置" class="p-0!" />
          </div>
        )}
      </section>
    )
  },
})
