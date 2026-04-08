import type { FunctionalComponent, SVGAttributes } from 'vue'
import { Snackbar } from '@varlet/ui'
import { ezvizPtzStart, ezvizPtzStop } from '@/api/auth/ezviz'
import ILucideChevronUp from '~icons/lucide/chevron-up'
import ILucideChevronDown from '~icons/lucide/chevron-down'
import ILucideChevronLeft from '~icons/lucide/chevron-left'
import ILucideChevronRight from '~icons/lucide/chevron-right'
import ILucidePlus from '~icons/lucide/plus'
import ILucideMinus from '~icons/lucide/minus'

type Icon = FunctionalComponent<SVGAttributes>

const D = { UP: 0, DOWN: 1, LEFT: 2, RIGHT: 3, ZOOM_IN: 8, ZOOM_OUT: 9 } as const

export default defineComponent({
  name: 'CameraControlPanel',
  props: {
    type: { type: String, required: true },
    accessToken: { type: String, required: true },
    serialNumber: { type: String, required: true },
    channelNumber: { type: Number, required: true },
  },
  setup(props) {
    const active = ref<number | null>(null)

    const ptzStart = async (dir: number) => {
      active.value = dir
      try {
        await ezvizPtzStart(props.accessToken, props.serialNumber, props.channelNumber, dir)
      } catch { Snackbar.warning('云台控制失败') }
    }

    const ptzStop = async (dir: number) => {
      active.value = null
      try {
        await ezvizPtzStop(props.accessToken, props.serialNumber, props.channelNumber, dir)
      } catch { /* silent */ }
    }

    const bind = (dir: number) => ({
      onTouchstart: (e: Event) => { e.preventDefault(); ptzStart(dir) },
      onTouchend: () => ptzStop(dir),
      onTouchcancel: () => ptzStop(dir),
      onMousedown: () => ptzStart(dir),
      onMouseup: () => ptzStop(dir),
      onMouseleave: () => { if (active.value === dir) ptzStop(dir) },
    })

    const Btn = (dir: number, Ico: Icon) => (
      <button class={[
        'flex items-center justify-center rounded-full w-12 h-12 transition-all',
        active.value === dir
          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25 scale-95'
          : 'bg-white text-slate-500 border border-slate-200 shadow-sm active:bg-blue-50',
      ]} {...bind(dir)}>
        <Ico class="w-5 h-5" />
      </button>
    )

    const Zoom = (dir: number, Ico: Icon, label: string) => (
      <button class={[
        'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all select-none',
        active.value === dir
          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25 scale-[0.97]'
          : 'bg-white text-slate-600 border border-slate-200 shadow-sm active:bg-blue-50',
      ]} {...bind(dir)}>
        <Ico class="w-4 h-4" />
        {label}
      </button>
    )

    return () => props.type !== 'dome' ? null : (
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100/60 px-5 pt-4 pb-5 flex flex-col items-center gap-5">
        <h3 class="self-start text-sm font-bold text-slate-800 flex items-center gap-2">
          <span class="w-1 h-3.5 bg-blue-600 rounded-full" />
          云台控制
        </h3>

        <div class="relative select-none">
          <div class="absolute inset-2 rounded-full bg-slate-50/80 border border-slate-100" />
          <div class="relative grid grid-cols-3 gap-2" style={{ width: '168px', height: '168px' }}>
            <div />
            {Btn(D.UP, ILucideChevronUp)}
            <div />
            {Btn(D.LEFT, ILucideChevronLeft)}
            <div class="flex items-center justify-center">
              <div class="w-8 h-8 rounded-full bg-linear-to-br from-slate-200 to-slate-300 shadow-inner" />
            </div>
            {Btn(D.RIGHT, ILucideChevronRight)}
            <div />
            {Btn(D.DOWN, ILucideChevronDown)}
            <div />
          </div>
        </div>

        <div class="flex items-center gap-3 w-full max-w-[240px] select-none">
          {Zoom(D.ZOOM_OUT, ILucideMinus, '缩小')}
          {Zoom(D.ZOOM_IN, ILucidePlus, '放大')}
        </div>
      </div>
    )
  },
})
