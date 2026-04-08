import {
  defineComponent,
  ref,
  watch,
  onUnmounted,
  shallowRef,
  useTemplateRef,
  onActivated,
  onDeactivated,
  type PropType,
} from 'vue'
import {
  Canvas as F2Canvas,
  Chart,
  Interval,
  Legend,
  PieLabel,
  jsx as f2jsx,
  Component,
} from '@antv/f2'
import { useResizeObserver } from '@vueuse/core'
import { getDeviceTypeStatsApi } from '@/api/auth/deviceTypeStats'
import { getDeviceTypesAllApi } from '@/api/auth/deviceTypes'
import { useDeviceStore } from '@/stores/device'
import { Skeleton, Result } from '@varlet/ui'

// --- 类型定义 ---
/** 统一的图表数据项模型 */
interface IChartData {
  count: number
  ratio: number
  typeName: string
  constField: 'const'
}

/** F2 基础组件类型转换，用于规避 v5 泛型冲突 */
type F2C = typeof Component

// --- 常量配置 ---
const CHART_COLORS = [
  '#1890FF',
  '#13C2C2',
  '#2FC25B',
  '#FACC14',
  '#F04864',
  '#8543E0',
  '#3436C7',
  '#223273',
]

export default defineComponent({
  name: 'DeviceDistributionChart',
  props: {
    height: {
      type: [String, Number] as PropType<string | number>,
      default: 380,
    },
  },
  setup(props) {
    const deviceStore = useDeviceStore()

    // 1. 核心状态引用 (Vue 3.5+ Template Ref)
    const canvasRef = useTemplateRef<HTMLCanvasElement>('canvasRef')
    const containerRef = useTemplateRef<HTMLDivElement>('containerRef')

    // 2. 引擎实例与数据 (使用 shallowRef 屏蔽深度响应式)
    const chartInstance = shallowRef<InstanceType<typeof F2Canvas> | null>(null)
    const chartData = shallowRef<IChartData[]>([])

    const loading = ref(true)
    const isActive = ref(true)
    const fetchTime = ref('') // 记录最后一次更新时间

    /**
     * [Logic] 数据加工逻辑
     * 职责：请求原始 API，将其转化为图表所需的标准 IChartData[]
     */
    const fetchData = async () => {
      if (!isActive.value) return

      const siteCode = deviceStore.selectedSite?.code
      if (!siteCode) {
        chartData.value = []
        loading.value = false
        fetchTime.value = ''
        return
      }

      loading.value = true
      try {
        const [stats, types] = await Promise.all([
          getDeviceTypeStatsApi({ siteCode: [siteCode] }),
          getDeviceTypesAllApi(),
        ])

        // 建立 ID -> Name 映射表
        const typeMap = new Map(types.map((t) => [t.type, t.name]))
        const total = stats.reduce((acc, curr) => acc + curr.count, 0)

        chartData.value =
          total > 0
            ? stats.map((item) => ({
                count: item.count,
                ratio: item.count / total,
                typeName: typeMap.get(item.deviceType) || item.deviceType,
                constField: 'const',
              }))
            : []

        // 记录同步时间
        const now = new Date()
        fetchTime.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
      } catch (error) {
        console.error('[DeviceDistributionChart] Pipeline error:', error)
      } finally {
        loading.value = false
      }
    }

    /**
     * [Logic] 图表渲染逻辑
     * 职责：根据当前 chartData 构建并刷新 F2 视图
     */
    const renderChart = () => {
      const data = chartData.value
      const canvas = canvasRef.value

      // 准入检查
      if (!isActive.value || !canvas || data.length === 0) return

      // 释放旧资源
      if (chartInstance.value) {
        chartInstance.value.destroy()
        chartInstance.value = null
      }

      const context = canvas.getContext('2d')
      if (!context) return

      // 构造 VNode 配置 (F2 v5 JSX DSL)
      const chartVNode = f2jsx(Chart as unknown as F2C, {
        data,
        coord: {
          type: 'polar',
          transposed: true,
          innerRadius: 0.45,
          radius: 0.72,
        },
        children: [
          f2jsx(Legend as unknown as F2C, {
            position: 'top',
            style: {
              justifyContent: 'center',
              marginBottom: '10px',
            },
          }),
          f2jsx(Interval as unknown as F2C, {
            x: 'constField',
            y: 'ratio',
            adjust: 'stack',
            color: {
              field: 'typeName',
              range: CHART_COLORS,
            },
            style: {
              lineWidth: 1,
              stroke: '#fff',
            },
          }),
          f2jsx(PieLabel as unknown as F2C, {
            type: 'spider',
            label1: (item: IChartData) => ({
              text: item.typeName,
              fill: '#808080',
              fontSize: 10,
            }),
            label2: (item: IChartData) => ({
              fill: '#1a1a1a',
              text: `${item.count}台 (${(item.ratio * 100).toFixed(1)}%)`,
              fontWeight: 'bold',
              fontSize: 10,
            }),
          }),
        ],
      })

      // 自动从 Canvas DOM 获取当前实际宽高进行初始化
      const instance = new F2Canvas({
        context,
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        pixelRatio: window.devicePixelRatio,
        children: chartVNode,
      })

      instance.render()
      chartInstance.value = instance
    }

    // --- 响应式尺寸监听 ---
    useResizeObserver(containerRef, (entries) => {
      const entry = entries[0]
      if (!entry || !isActive.value || !chartInstance.value || loading.value) return

      const { width, height } = entry.contentRect

      // F2 5.x 推荐通过销毁并重绘来处理尺寸剧烈变化（如横竖屏切换）
      // 使用 requestAnimationFrame 防抖，避免 Resize 过程中过于频繁的计算
      requestAnimationFrame(() => {
        if (width > 0 && height > 0) {
          renderChart()
        }
      })
    })

    // --- 生命周期与保活管理 ---

    onActivated(() => {
      isActive.value = true
      // 切回页面时，由于 Canvas 状态可能丢失，强制执行一次重绘
      if (chartData.value.length > 0) renderChart()
    })

    onDeactivated(() => {
      isActive.value = false
      // 关键：离开页面时销毁实例。避免 Canvas 在后台继续执行重绘指令，节省移动端 GPU 资源。
      if (chartInstance.value) {
        chartInstance.value.destroy()
        chartInstance.value = null
      }
    })

    // 核心数据监听
    watch(
      () => deviceStore.selectedSite?.code,
      async (newVal, oldVal) => {
        if (!isActive.value) return
        if (newVal === oldVal && chartData.value.length > 0) return

        await fetchData()
        renderChart()
      },
      { immediate: true },
    )

    // DOM 就绪监听
    watch(
      () => canvasRef.value,
      (newCanvas) => {
        if (newCanvas && isActive.value) renderChart()
      },
    )

    onUnmounted(() => {
      chartInstance.value?.destroy()
      chartInstance.value = null
    })

    // --- 渲染视图 (Vue TSX) ---
    return () => {
      const containerStyle = { height: `${props.height}px` }

      return (
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-gray-50 overflow-hidden transition-all">
          {/* 头部标题区域 */}
          <div class="flex items-center justify-between mb-2">
            <h2 class="text-sm font-bold text-gray-800 flex items-center gap-2">
              <span class="w-1 h-3.5 bg-emerald-500 rounded-full"></span>
              设备分布概览
            </h2>
            <div class="text-[10px] text-gray-400 font-normal">
              {fetchTime.value ? `更新于 ${fetchTime.value}` : '数据同步中...'}
            </div>
          </div>

          {/* 核心展示区 */}
          {loading.value ? (
            <div style={containerStyle} class="flex items-center justify-center">
              <Skeleton loading={true} rows={3} title avatar avatar-size="60px" />
            </div>
          ) : chartData.value.length === 0 ? (
            <div style={containerStyle} class="flex items-center justify-center">
              <Result type="empty" description="当前园区暂无关联设备数据" class="!bg-transparent" />
            </div>
          ) : (
            <div ref="containerRef" class="relative w-full" style={containerStyle}>
              <canvas
                ref="canvasRef"
                class="w-full h-full block"
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          )}
        </div>
      )
    }
  },
})
