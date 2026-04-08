# GIS 地图模块 (GisPage)

## 1. 模块概述
`GisPage` 是系统的核心空间数据交互中心，实现了园区（Site）、设备（Device）与电子围栏（GeoFence）的一体化可视化管理。采用基于 Maplibre GL 的微内核架构，通过组合式 API（Hooks）与上下文（Context）机制，实现了高内聚、低耦合的业务逻辑。

## 2. 核心架构设计

### 2.1 分层架构
- **视图层 (Views)**: `index.tsx` 作为容器，管理地图宿主 DOM 与 HUD（平视显示器）组件。
- **上下文层 (Context)**: `mapPageContext.ts` 通过 `provide/inject` 分发地图实例、设备状态与围栏编辑器。
- **业务 Hook 层 (Logic)**: 
    - `useMapInstance`: 管理地图生命周期、中心点切换 (`flyTo`) 与天地图瓦片加载。
    - `useGisPageDevices`: 负责增量分页拉取设备数据，支持后台静默更新。
    - `useDeviceMarkers`: 负责图元渲染，将设备业务数据同步为地图 Marker。
    - `useFenceEditor` & `useFenceLayer`: 分别负责围栏的“编辑态”交互与“只读态”渲染。

### 2.2 数据流向
```mermaid
graph TD
    Store(Pinia Store: selectedSite) -->|Watch| Instance(useMapInstance)
    Instance -->|flyTo| Map(Maplibre GL)
    API(Device API) -->|Fetch| Devices(useGisPageDevices)
    Devices -->|Sync| Markers(useDeviceMarkers)
    Markers -->|Render| Map
    Draw(MapboxDraw) -->|Edit| Editor(useFenceEditor)
    Editor -->|Save| Store
```

## 3. 目录结构
```text
src/pages/GisPage/
├── index.tsx                 # 主入口：DOM 挂载与子系统调度
├── context/
│   └── mapPageContext.ts    # 业务总线：注入 pageMap, pageDevices, pageFenceEditor
├── hooks/
│   ├── useMapInstance.ts    # 地图实例：天地图加载与生命周期管理
│   ├── useGisPageDevices.ts # 设备数据：分页长轮询与增量同步逻辑
│   ├── useDeviceMarkers.ts  # 图元渲染：设备 Marker 的绘制与点击交互
│   ├── useMapDraw.ts        # 绘图工具：mapbox-gl-draw 插件初始化与样式定义
│   ├── useFenceEditor.ts    # 围栏业务：编辑模式控制与拓扑校验
│   └── useFenceLayer.ts     # 围栏展示：GeoJSON Source 原生渲染只读层
└── components/              # UI 组件
    ├── DeviceCounter.tsx    # 统计浮窗
    ├── FenceManager.tsx     # 围栏编辑器控制台 (Liquid Dock)
    ├── MapActionFabGroup.tsx# 右下角功能组 (搜索、定位、围栏入口)
    └── MapDeviceSearchPopups.tsx # 全局详情弹窗容器
```

## 4. 关键 GIS 规范与优化
为确保地图操作的专业性与稳定性，本模块在架构层面实施了以下纠正：

### 4.1 GeoJSON 拓扑合规性
- **初始化纠正**: 多边形（Polygon）初始化时严格遵守 RFC 7946 规范，确保 LinearRing 至少包含 4 个坐标点且首尾闭合（`[[lng, lat] x 4]`），防止 GIS 引擎解析非法几何体。
- **拓扑校验**: 引入 `turf.kinks` 进行自相交检测，并利用 `turf.area` 过滤掉退化为点或线的非法多边形。

### 4.2 性能与安全
- **响应式优化**: 大规模图元数据统一使用 `shallowRef` 存储，避免深度 Proxy 带来的内存与计算开销。
- **防御性分页**: 设备拉取逻辑中内置了空结果熔断机制，防止在异常数据下产生无限异步循环。

## 5. 开发指南

### 5.1 在子组件中获取能力
```tsx
import { useMapContext } from '../context/mapPageContext'

export default defineComponent({
  setup() {
    // 获取地图实例、设备列表、围栏编辑器
    const { pageMap, pageDevices, pageFenceEditor } = useMapContext()
    
    const handleLocate = () => {
      pageMap.flyTo([116.397, 39.909]) // 飞向目标
    }
  }
})
```

### 5.2 电子围栏操作流程
1. **进入模式**: 调用 `pageFenceEditor.startAdding()` 或 `startEditing()`。
2. **绘制**: 点击中心准心添加点，或直接在地图上拖拽顶点。
3. **校验与保存**: 点击“保存”按钮，内部会自动执行 `checkValidity` 拓扑检查（防自相交、防 0 面积）。
4. **删除**: `removeSelected()` 会智能识别当前选中的要素或正在编辑的要素并执行整段删除。

## 6. 常见任务 (FAQ)
- **如何修改地图瓦片?** 编辑 `useMapInstance.ts` 中的 `tdtTile` 函数与 `style` 配置。
- **如何增加 Marker 类型?** 修改 `src/utils/deviceIcon.tsx` 中的图标映射逻辑。
- **如何调整设备加载节奏?** 在 `useGisPageDevices.ts` 中调整 `PAGE_SIZE` 和 `INTERVAL_MS`。

---
*注：该文档由架构重构后自动生成，确保与代码实现同步。*
