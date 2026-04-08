import EZUIKit from 'ezuikit-js'
import { getEzvizToken } from '@/api/auth/ezviz'
import type { IDeviceCameraConfig } from '@/api/auth/myDevices'
import ILucideVideoOff from '~icons/lucide/video-off'

let uid = 0

export default defineComponent({
  name: 'EzvizPlayer',
  props: {
    config: { type: Object as PropType<IDeviceCameraConfig>, required: true },
  },
  emits: ['ready'],
  setup(props, { emit, slots }) {
    const playerId = `ezviz-player-${++uid}`
    const wrapperRef = ref<HTMLDivElement>()
    const accessToken = ref('')
    const loading = ref(false)
    const error = ref(false)

    let player: EZUIKit.EZUIKitPlayer | null = null

    const isValid = computed(() => {
      const c = props.config
      return !!(c?.appKey && c?.secret && c?.serialNumber && c?.channelNumber)
    })

    const ezopenUrl = computed(() => {
      const c = props.config
      if (!c?.serialNumber || !c?.channelNumber) return ''
      return `ezopen://open.ys7.com/${c.serialNumber}/${c.channelNumber}.live`
    })

    const fetchToken = async () => {
      const { appKey, secret } = props.config
      if (!appKey || !secret) return
      loading.value = true
      error.value = false
      try {
        accessToken.value = await getEzvizToken(appKey, secret)
      } catch {
        error.value = true
      } finally {
        loading.value = false
      }
    }

    const destroyPlayer = () => {
      if (!player) return
      try { player.stop() } catch { /* safe */ }
      player = null
    }

    const createPlayer = async () => {
      destroyPlayer()
      await nextTick()
      const wrapper = wrapperRef.value
      if (!wrapper || !accessToken.value || !ezopenUrl.value) return

      const el = document.getElementById(playerId)
      if (el) el.innerHTML = ''

      const w = wrapper.clientWidth || 375
      player = new EZUIKit.EZUIKitPlayer({
        id: playerId,
        accessToken: accessToken.value,
        url: ezopenUrl.value,
        template: 'voice',
        header: ['zoom'],
        footer: ['talk', 'broadcast', 'hd', 'fullScreen'],
        width: w,
        height: Math.round(w * 9 / 16),
        audio: 0,
      })
      emit('ready', { accessToken: accessToken.value })
    }

    watch(() => [props.config.appKey, props.config.secret], fetchToken, { immediate: true })

    watch(() => [accessToken.value, ezopenUrl.value], () => {
      if (accessToken.value && ezopenUrl.value) createPlayer()
    })

    onBeforeUnmount(() => destroyPlayer())
    onDeactivated(() => destroyPlayer())

    return () => (
      <div>
        {!isValid.value ? (
          <div class="flex flex-col items-center justify-center py-16 gap-3">
            <div class="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center">
              <ILucideVideoOff class="w-7 h-7 text-slate-300" />
            </div>
            <p class="text-sm text-slate-400">摄像头配置不完整</p>
          </div>
        ) : loading.value ? (
          <div class="flex flex-col items-center justify-center py-16 gap-3">
            <var-loading type="circle" color="#2563eb" />
            <span class="text-sm text-slate-500">正在连接摄像头...</span>
          </div>
        ) : error.value ? (
          <div class="flex flex-col items-center justify-center py-16 gap-4">
            <div class="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center">
              <ILucideVideoOff class="w-7 h-7 text-red-300" />
            </div>
            <p class="text-sm text-slate-500">摄像头连接失败</p>
            <VarButton type="primary" size="small" onClick={fetchToken}>重新连接</VarButton>
          </div>
        ) : (
          <>
            <div ref={wrapperRef} class="w-full bg-black overflow-hidden">
              <div id={playerId} />
            </div>
            {slots.default?.({ accessToken: accessToken.value })}
          </>
        )}
      </div>
    )
  },
})
