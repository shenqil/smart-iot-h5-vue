import { useDeviceStore } from '@/stores/device'
import { usePageTitle } from '@/hooks/usePageTitle'
import EzvizPlayer from '@/components/EzvizPlayer'
import CameraControlPanel from './components/CameraControlPanel'
import ILucideVideoOff from '~icons/lucide/video-off'

export default defineComponent({
  name: 'VideoSurveillancePage',
  setup() {
    const deviceStore = useDeviceStore()
    const { setPageTitle } = usePageTitle()
    const accessToken = ref('')

    watchEffect(() => {
      setPageTitle(deviceStore.selectedDevice?.name || '视频监控')
    })

    const config = computed(() => deviceStore.cameraConfig)
    const isValid = computed(() => !!(config.value?.appKey && config.value?.secret))

    const Empty = (title: string, desc: string) => (
      <div class="flex flex-col items-center justify-center py-24 gap-6">
        <div class="w-20 h-20 rounded-3xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
          <ILucideVideoOff class="w-9 h-9 text-slate-300" />
        </div>
        <div class="text-center space-y-1.5">
          <p class="text-base font-black text-slate-700">{title}</p>
          <p class="text-sm text-slate-400 font-medium">{desc}</p>
        </div>
      </div>
    )

    return () => (
      <div class="min-h-full bg-slate-50">
        {!deviceStore.selectedDevice
          ? Empty('暂无设备', '请点击右上角 ⇄ 切换设备')
          : !isValid.value
            ? Empty('无摄像头', '该设备未配置有效的摄像头信息')
            : <EzvizPlayer
                config={config.value!}
                onReady={({ accessToken: token }: { accessToken: string }) => { accessToken.value = token }}
              >
                {{
                  default: () => (
                    <div class="p-4 pb-8">
                      <CameraControlPanel
                        type={config.value!.type ?? ''}
                        accessToken={accessToken.value}
                        serialNumber={config.value!.serialNumber ?? ''}
                        channelNumber={
                          typeof config.value!.channelNumber === 'number'
                            ? config.value!.channelNumber
                            : Number(config.value!.channelNumber ?? 0)
                        }
                      />
                    </div>
                  ),
                }}
              </EzvizPlayer>
        }
      </div>
    )
  },
})
