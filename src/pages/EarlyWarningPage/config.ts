/**
 * EarlyWarningPage 共享配置
 * 告警级别映射、时间格式化工具函数
 */
import type { FunctionalComponent } from 'vue'
import ILucideZap from '~icons/lucide/zap'
import ILucideAlertCircle from '~icons/lucide/alert-circle'
import ILucideAlertTriangle from '~icons/lucide/alert-triangle'
import ILucideInfo from '~icons/lucide/info'

export const PAGE_SIZE = 15

export type AlarmLevel = 1 | 2 | 3 | 4

export interface LevelConfig {
  label: string
  /** 主体颜色（左边框、圆点） —— 直接用 CSS 变量或 HEX */
  varColor: string
  /** 徽标浅底色 CSS 变量（Varlet container token） */
  containerBg: string
  /** 徽标文字色 CSS 变量（Varlet on-container token） */
  onContainerText: string
  Icon: FunctionalComponent<Record<string, unknown>>
}

/**
 * 告警级别配置
 * 颜色全部走 Varlet 主题 CSS 变量，跟随全局主题联动
 *   紧急 → danger   重要 → orange(自定义)
 *   警告 → warning  信息 → info
 */
export const LEVEL_CONFIG: Record<AlarmLevel, LevelConfig> = {
  1: {
    label: '紧急',
    varColor: 'var(--color-danger)',
    containerBg: 'var(--color-danger-container)',
    onContainerText: 'var(--color-on-danger-container)',
    Icon: ILucideZap,
  },
  2: {
    label: '重要',
    varColor: '#f97316',
    containerBg: 'rgba(249,115,22,0.12)',
    onContainerText: '#c2410c',
    Icon: ILucideAlertCircle,
  },
  3: {
    label: '警告',
    varColor: 'var(--color-warning)',
    containerBg: 'var(--color-warning-container)',
    onContainerText: 'var(--color-on-warning-container)',
    Icon: ILucideAlertTriangle,
  },
  4: {
    label: '信息',
    varColor: 'var(--color-info)',
    containerBg: 'var(--color-info-container)',
    onContainerText: 'var(--color-on-info-container)',
    Icon: ILucideInfo,
  },
}

export function getLevelConf(level: number): LevelConfig {
  const key = (level as AlarmLevel) in LEVEL_CONFIG ? (level as AlarmLevel) : 4
  return LEVEL_CONFIG[key]
}

export function formatTimestamp(ts: number): string {
  if (!ts) return '--'
  const d = new Date(ts * 1000)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}分钟前`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}小时前`
  const pad = (n: number) => String(n).padStart(2, '0')
  const mo = pad(d.getMonth() + 1)
  const day = pad(d.getDate())
  const h = pad(d.getHours())
  const min = pad(d.getMinutes())
  if (d.getFullYear() === now.getFullYear()) return `${mo}-${day} ${h}:${min}`
  return `${d.getFullYear()}-${mo}-${day} ${h}:${min}`
}
