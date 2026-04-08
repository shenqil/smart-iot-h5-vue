import type { IMyDeviceRecord } from '@/api/auth/myDevices'
import { getDeviceTypeIcon } from '@/utils/deviceIcon'
import EzvizPlayer from '@/components/EzvizPlayer'
import ILucideX from '~icons/lucide/x'

export default defineComponent({
  name: 'CameraDetailSheet',
  props: { device: { type: Object as PropType<IMyDeviceRecord>, required: true } },
  emits: ['close'],
  setup(props, { emit }) {
    const Icon = getDeviceTypeIcon(props.device.deviceType)
    const name = computed(() => props.device.name || props.device.description || '未知设备')

    return () => (
      <div class="bg-white rounded-t-3xl max-h-[70vh] flex flex-col">
        <div class="flex justify-center pt-3 pb-1">
          <div class="w-10 h-1 rounded-full bg-slate-200" />
        </div>
        <div class="px-5 pb-3 flex items-center justify-between gap-3">
          <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
            <Icon class="w-4 h-4 text-slate-600" />
          </div>
          <div class="flex-1 min-w-0">
            <h3 class="text-base font-black text-slate-900 truncate leading-tight">{name.value}</h3>
            <span class="text-[10px] text-slate-400 font-mono">SN: {props.device.deviceNum}</span>
          </div>
          <div class="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-50 cursor-pointer active:bg-slate-100 transition-colors shrink-0" onClick={() => emit('close')}>
            <ILucideX class="w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>
        <div class="flex-1 overflow-y-auto pb-6">
          <EzvizPlayer config={props.device.cameraConfig!} />
        </div>
      </div>
    )
  },
})
