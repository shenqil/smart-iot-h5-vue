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
  Line,
  Axis,
  Tooltip,
  ScrollBar,
  jsx as f2jsx,
  Component,
} from '@antv/f2'
import { type ISensorHistoryRecord } from '@/api/auth/myDevices'

/** F2 基础组件类型转换，用于规避 v5 泛型冲突 */
type F2C = typeof Component

export default defineComponent({
  name: 'SensorHistoryChart',
  props: {
    data: {
      type: Array as PropType<ISensorHistoryRecord[]>,
      default: () => [],
    },
    channelNum: {
      type: Number as PropType<number | null>,
      default: null,
    },
    height: {
      type: [String, Number] as PropType<string | number>,
      default: 240,
    },
  },
  setup(props) {
    // 1. 核心引用
    const canvasRef = useTemplateRef<HTMLCanvasElement>('canvasRef')
    const chartInstance = shallowRef<InstanceType<typeof F2Canvas> | null>(null)

    const suppressNativeLongPress = (e: Event) => {
      // 仅用于抑制移动端 WebView 的长按选中/菜单，不阻断 F2 的触摸事件链
      e.preventDefault()
    }

    /** [Logic] 数据加工 */
    const transformData = () => {
      if (!props.channelNum || !props.data.length) return []
      const key = `S-${props.channelNum}`
      return props.data.map((item) => {
        const d = new Date(item.time_s * 1000)
        const M = String(d.getMonth() + 1).padStart(2, '0')
        const D = String(d.getDate()).padStart(2, '0')
        const hh = String(d.getHours()).padStart(2, '0')
        const mm = String(d.getMinutes()).padStart(2, '0')

        return {
          date: `${M}-${D} ${hh}:${mm}`,
          value: item[key],
        }
      })
    }

    /** [Logic] 渲染核心 */
    const renderChart = () => {
      const data = transformData()
      const canvas = canvasRef.value

      // 准入检查：必须有 Canvas DOM 且有数据
      if (!canvas || data.length === 0) return

      // 释放旧资源并清空 Canvas，防止叠加渲染
      if (chartInstance.value) {
        chartInstance.value.destroy()
      }

      const context = canvas.getContext('2d')
      if (!context) return

      // 构造 F2 DSL (声明式构建)
      const chartVNode = f2jsx(Chart as unknown as F2C, {
        data,
        children: [
          f2jsx(Axis as unknown as F2C, {
            field: 'date',
            type: 'cat',
            tickCount: 3,
            style: {
              label: { align: 'between', fontSize: 10, fill: '#94a3b8' },
            },
          }),
          f2jsx(Axis as unknown as F2C, {
            field: 'value',
            style: {
              label: { fontSize: 10, fill: '#94a3b8' },
              grid: { stroke: '#f1f5f9' },
            },
          }),
          f2jsx(Tooltip as unknown as F2C, {
            showCrosshairs: true,
            showItemMarker: false,
          }),
          f2jsx(Line as unknown as F2C, {
            x: 'date',
            y: 'value',
            shape: 'smooth',
            color: '#2563eb',
            animate: {
              appear: { duration: 500 },
            },
          }),
          f2jsx(ScrollBar as unknown as F2C, {
            mode: 'x',
            range: data.length > 20 ? [0.6, 1] : [0, 1],
          }),
        ],
      })

      // 创建新实例并渲染
      const instance = new F2Canvas({
        context,
        pixelRatio: window.devicePixelRatio,
        children: chartVNode,
      })

      instance.render()
      chartInstance.value = instance
    }

    // --- 生命周期管理 ---

    onMounted(() => {
      renderChart()
    })

    // 核心监听：数据或通道变化时刷新图表
    watch(
      [() => props.data, () => props.channelNum],
      () => {
        renderChart()
      },
      { deep: true },
    )

    onUnmounted(() => {
      if (chartInstance.value) {
        chartInstance.value.destroy()
        chartInstance.value = null
      }
    })

    return () => {
      const containerStyle = {
        height: typeof props.height === 'number' ? `${props.height}px` : props.height,
        width: '100%',
        position: 'relative' as const,
      }

      return (
        <div
          style={{
            ...containerStyle,
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
          class="select-none"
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
    }
  },
})
