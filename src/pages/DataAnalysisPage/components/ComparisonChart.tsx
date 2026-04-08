import {
  defineComponent,
  watch,
  onUnmounted,
  shallowRef,
  useTemplateRef,
  onMounted,
  type PropType,
} from 'vue'
import {
  Canvas as F2Canvas,
  Chart,
  Interval,
  Axis,
  Tooltip,
  Legend,
  ScrollBar,
  jsx as f2jsx,
  Component,
} from '@antv/f2'
import { type ISensorHistoryRecord } from '@/api/auth/myDevices'

type F2C = typeof Component

interface IComparisonSeriesItem {
  time: string
  value: number
  type: '当前数据' | '对比数据'
}

export default defineComponent({
  name: 'ComparisonChart',
  props: {
    currentData: { type: Array as PropType<ISensorHistoryRecord[]>, default: () => [] },
    compareData: { type: Array as PropType<ISensorHistoryRecord[]>, default: () => [] },
    type: { type: String as PropType<'day' | 'month'>, required: true },
    timestamp: { type: Number as PropType<number>, required: true },
    channelNum: { type: Number as PropType<number | null>, default: null },
    height: { type: [String, Number] as PropType<string | number>, default: 280 },
  },
  setup(props) {
    const canvasRef = useTemplateRef<HTMLCanvasElement>('canvasRef')
    const chartInstance = shallowRef<InstanceType<typeof F2Canvas> | null>(null)

    const suppressNativeLongPress = (e: Event) => {
      // 仅用于抑制移动端 WebView 的长按选中/菜单，不阻断 F2 的触摸事件链
      e.preventDefault()
    }

    const transformData = (): IComparisonSeriesItem[] => {
      if (!props.channelNum) return []
      const key = `S-${props.channelNum}`
      const isDay = props.type === 'day'
      const count = isDay
        ? 24
        : new Date(
            new Date(props.timestamp).getFullYear(),
            new Date(props.timestamp).getMonth() + 1,
            0,
          ).getDate()
      const start = isDay ? 0 : 1

      const series: IComparisonSeriesItem[] = []
      for (let i = start; i < (isDay ? count : count + 1); i++) {
        const xLabel = `${String(i).padStart(2, '0')}${isDay ? '时' : '号'}`
        const find = (data: ISensorHistoryRecord[]) =>
          data.find(
            (d) =>
              (isDay
                ? new Date(Number(d.time_s) * 1000).getHours()
                : new Date(Number(d.time_s) * 1000).getDate()) === i,
          )

        const cur = find(props.currentData)
        const cmp = find(props.compareData)
        series.push({ time: xLabel, value: cur ? Number(cur[key]) : 0, type: '当前数据' })
        series.push({ time: xLabel, value: cmp ? Number(cmp[key]) : 0, type: '对比数据' })
      }
      return series
    }

    const render = () => {
      const canvas = canvasRef.value
      if (!canvas || !props.channelNum) return
      chartInstance.value?.destroy()

      const chartVNode = f2jsx(Chart as unknown as F2C, {
        data: transformData(),
        children: [
          f2jsx(Axis as unknown as F2C, {
            field: 'time',
            style: { label: { fontSize: 10, fill: '#94a3b8' } },
          }),
          f2jsx(Axis as unknown as F2C, {
            field: 'value',
            style: { label: { fontSize: 10, fill: '#94a3b8' }, grid: { stroke: '#f1f5f9' } },
          }),
          f2jsx(Legend as unknown as F2C, {
            position: 'top',
            align: 'right',
            itemStyle: { fontSize: 10 },
          }),
          f2jsx(Tooltip as unknown as F2C, { showItemMarker: true }),
          f2jsx(Interval as unknown as F2C, {
            x: 'time',
            y: 'value',
            color: { field: 'type', range: ['#6366f1', '#cbd5e1'] },
            adjust: 'dodge',
            style: {
              field: 'value',
              radius: (val: number) => (val > 0 ? [4, 4, 0, 0] : [0, 0, 4, 4]),
            },
          }),
          f2jsx(ScrollBar as unknown as F2C, {
            mode: 'x',
            range: props.type === 'day' ? [0, 0.5] : [0, 0.35],
          }),
        ],
      })

      const instance = new F2Canvas({
        context: canvas.getContext('2d')!,
        pixelRatio: window.devicePixelRatio,
        children: chartVNode,
      })
      instance.render()
      chartInstance.value = instance
    }

    onMounted(render)
    watch(
      () => [props.currentData, props.compareData, props.type, props.channelNum, props.timestamp],
      render,
    )
    onUnmounted(() => chartInstance.value?.destroy())

    return () => (
      <div
        class="select-none"
        style={{
          height: typeof props.height === 'number' ? `${props.height}px` : props.height,
          width: '100%',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <canvas
          ref="canvasRef"
          onContextmenu={suppressNativeLongPress}
          onDragstart={suppressNativeLongPress}
          onMousedown={suppressNativeLongPress}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
        />
      </div>
    )
  },
})
