import type { FunctionalComponent, SVGAttributes } from 'vue'
import type { IMyDeviceRecord } from '@/api/auth/myDevices'
import ILucideVideo from '~icons/lucide/video'
import ILucideCamera from '~icons/lucide/camera'
import ILucideToggleRight from '~icons/lucide/toggle-right'
import ILucideWarehouse from '~icons/lucide/warehouse'
import ILucideDroplets from '~icons/lucide/droplets'
import ILucideLeaf from '~icons/lucide/leaf'
import ILucideWaves from '~icons/lucide/waves'
import ILucideDroplet from '~icons/lucide/droplet'
import ILucideThermometerSun from '~icons/lucide/thermometer-sun'
import ILucideCloudSun from '~icons/lucide/cloud-sun'
import ILucideCircuitBoard from '~icons/lucide/circuit-board'

type IconComp = FunctionalComponent<SVGAttributes>

/** 设备类型 → 图标组件（用于 Vue 渲染，如搜索列表、详情页） */
const TYPE_ICON: Record<string, IconComp> = {
  '1_100': ILucideCloudSun, // 气象环境
  '2_101': ILucideThermometerSun, // 温室环境
  '2_102': ILucideDroplet, // 墒情环境（土壤水分）
  '2_103': ILucideWaves, // 水文水利
  '2_104': ILucideLeaf, // 绿色防控
  '1_105': ILucideDroplets, // 自动化灌溉
  '1_106': ILucideWarehouse, // 温室控制
  '1_107': ILucideToggleRight, // 阀门控制
  '3_108': ILucideVideo, // 视频监控
  '3_109': ILucideCamera, // 苗情监测（监控）
}

/** 设备类型 → Lucide 图标 SVG body（仅地图标记所需，避免引入完整 icons.json ~545KB） */
const MAP_ICON_SVG: Record<string, string> = {
  'cloud-sun': '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 2v2m-7.07.93l1.41 1.41M20 12h2m-2.93-7.07l-1.41 1.41m-1.713 6.31a4 4 0 0 0-5.925-4.128M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6"/>',
  'thermometer-sun': '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 2v2m0 4a4 4 0 0 0-1.645 7.647M2 12h2m16 2.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0zM4.93 4.93l1.41 1.41m0 11.32l-1.41 1.41"/>',
  'droplet': '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7"/>',
  'waves': '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2c2.5 0 2.5-2 5-2c1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1c2.5 0 2.5-2 5-2c2.6 0 2.4 2 5 2c2.5 0 2.5-2 5-2c1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1c2.5 0 2.5-2 5-2c2.6 0 2.4 2 5 2c2.5 0 2.5-2 5-2c1.3 0 1.9.5 2.5 1"/>',
  'leaf': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8c0 5.5-4.78 10-10 10"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></g>',
  'droplets': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M7 16.3c2.2 0 4-1.83 4-4.05c0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05"/><path d="M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/></g>',
  'warehouse': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11"/><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8zM6 13h12M6 17h12"/></g>',
  'toggle-right': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><circle cx="15" cy="12" r="3"/><rect width="20" height="14" x="2" y="5" rx="7"/></g>',
  'video': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="m16 13l5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect width="14" height="12" x="2" y="6" rx="2"/></g>',
  'camera': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/></g>',
  'circuit-board': '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M11 9h4a2 2 0 0 0 2-2V3"/><circle cx="9" cy="9" r="2"/><path d="M7 21v-4a2 2 0 0 1 2-2h4"/><circle cx="15" cy="15" r="2"/></g>',
}

const TYPE_ICON_NAME: Record<string, string> = {
  '1_100': 'cloud-sun',
  '2_101': 'thermometer-sun',
  '2_102': 'droplet',
  '2_103': 'waves',
  '2_104': 'leaf',
  '1_105': 'droplets',
  '1_106': 'warehouse',
  '1_107': 'toggle-right',
  '3_108': 'video',
  '3_109': 'camera',
}

const CIRCLE_SVG = '<circle cx="12" cy="12" r="6"/>'

function getIconSvg(deviceType: string, color: string): string {
  const name = TYPE_ICON_NAME[deviceType] ?? 'circuit-board'
  const body = MAP_ICON_SVG[name] ?? MAP_ICON_SVG['circuit-board'] ?? CIRCLE_SVG
  return body.replace(/stroke="currentColor"/g, `stroke="${color}"`)
}

export const getDeviceTypeIcon = (deviceType: string): IconComp =>
  TYPE_ICON[deviceType] ?? ILucideCircuitBoard

export const isDeviceOnline = (d: IMyDeviceRecord) =>
  d.status === 'active' || d.status === 'online' || isCamera(d)

export const isCamera = (d: IMyDeviceRecord) => d.deviceType?.startsWith('3_')

/** 创建地图标记 DOM（使用 BEM 类名） */
export function createMarkerEl(device: IMyDeviceRecord): HTMLDivElement {
  const online = isDeviceOnline(device)
  const name = device.name || device.description || `设备${device.deviceNum}`
  const color = online ? '#10b981' : '#94a3b8'

  const el = document.createElement('div')
  el.className = `gis-map-marker ${online ? 'gis-map-marker--online' : ''}`

  const icon = document.createElement('div')
  icon.className = 'gis-map-marker__icon'
  icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${getIconSvg(device.deviceType, color)}</svg>`

  const label = document.createElement('div')
  label.className = 'gis-map-marker__label'
  label.textContent = name

  el.appendChild(icon)
  el.appendChild(label)

  return el
}
