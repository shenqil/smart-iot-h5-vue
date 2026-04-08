import { type IDeviceAlarmRecord } from '@/api/auth/deviceAlarms'
import { getLevelConf, formatTimestamp } from '../config'
import ILucideCheckCheck from '~icons/lucide/check-check'
import ILucideCheck from '~icons/lucide/check'
import ILucideClock from '~icons/lucide/clock'
import ILucideCpu from '~icons/lucide/cpu'
import ILucideUser from '~icons/lucide/user'
import ILucideMessageSquare from '~icons/lucide/message-square'

const AlarmLevelBadge = defineComponent({
  name: 'AlarmLevelBadge',
  props: {
    level: {
      type: Number as PropType<1 | 2 | 3 | 4>,
      required: true,
    },
  },
  setup(props) {
    return () => {
      const lc = getLevelConf(props.level)
      const Icon = lc.Icon
      return (
        <span
          class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-black border leading-none shrink-0"
          style={{
            background: lc.containerBg,
            color: lc.onContainerText,
            borderColor: `color-mix(in srgb, ${lc.varColor} 35%, transparent)`,
          }}
        >
          <Icon class="w-2.5 h-2.5" />
          {lc.label}
        </span>
      )
    }
  },
})

const AlarmStatusBadge = defineComponent({
  name: 'AlarmStatusBadge',
  props: {
    processed: {
      type: Boolean,
      required: true,
    },
  },
  setup(props) {
    return () =>
      props.processed ? (
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100/60 leading-none">
          <ILucideCheck class="w-2.5 h-2.5" />
          已处理
        </span>
      ) : (
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-50 text-red-500 border border-red-100/60 leading-none">
          <span class="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse inline-block" />
          待处理
        </span>
      )
  },
})

export default defineComponent({
  name: 'AlarmCard',
  props: {
    alarm: {
      type: Object as PropType<IDeviceAlarmRecord>,
      required: true,
    },
  },
  emits: ['process'],
  setup(props, { emit }) {
    return () => {
      const { alarm } = props
      const lc = getLevelConf(alarm.alarmLevel)
      const isProcessed = alarm.isProcessed === 1

      return (
        <div
          class={[
            'bg-white rounded-xl overflow-hidden',
            'border border-slate-100/80 border-l-[3px]',
            'shadow-[0_1px_4px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.04)]',
            'transition-opacity duration-200',
            isProcessed && 'opacity-55',
          ]}
          style={{ borderLeftColor: lc.varColor }}
        >
          <div class="px-4 pt-3 pb-3">
            {/* 头部：级别 + 类型 + 状态 */}
            <div class="flex items-center justify-between gap-2 mb-2">
              <div class="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
                <AlarmLevelBadge level={alarm.alarmLevel as 1 | 2 | 3 | 4} />
                <span class="text-[11px] text-slate-500 font-medium truncate">
                  {alarm.alarmType}
                </span>
                {alarm.alarmSubType && (
                  <span class="text-[10px] text-slate-400 truncate">
                    · {alarm.alarmSubType}
                  </span>
                )}
              </div>
              <div class="shrink-0">
                <AlarmStatusBadge processed={isProcessed} />
              </div>
            </div>

            {/* 设备名称 */}
            <div class="flex items-center gap-1.5 mb-1.5">
              <ILucideCpu class="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <p class="text-sm font-bold text-slate-800 truncate leading-tight">
                {alarm.deviceName || alarm.deviceId || '--'}
              </p>
            </div>

            {/* 告警描述 */}
            {alarm.description && (
              <p class="text-[12px] text-slate-500 leading-relaxed line-clamp-2 mb-2 pl-5">
                {alarm.description}
              </p>
            )}

            {/* 当前值 / 阈值 */}
            {(alarm.value || alarm.threshold) && (
              <div class="flex items-center gap-3 mb-2 px-3 py-2 rounded-lg bg-slate-50/80 border border-slate-100/50">
                {alarm.value && (
                  <div class="flex items-center gap-1.5">
                    <span class="text-[10px] text-slate-400">当前值</span>
                    <span
                      class="text-[13px] font-black tabular-nums"
                      style={{ color: lc.varColor }}
                    >
                      {alarm.value}
                    </span>
                  </div>
                )}
                {alarm.value && alarm.threshold && (
                  <span class="w-px h-3 bg-slate-200" />
                )}
                {alarm.threshold && (
                  <div class="flex items-center gap-1.5">
                    <span class="text-[10px] text-slate-400">阈值</span>
                    <span class="text-[13px] font-bold text-slate-500 tabular-nums">
                      {alarm.threshold}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* 底部：时间 + 处理按钮 */}
            <div class="flex items-center justify-between mt-0.5">
              <div class="flex items-center gap-1 text-[11px] text-slate-400">
                <ILucideClock class="w-3 h-3 shrink-0" />
                {formatTimestamp(alarm.createdAt)}
              </div>
              {!isProcessed && (
                <div
                  class="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 border border-blue-100/60 cursor-pointer active:bg-blue-100/60 transition-colors"
                  onClick={() => emit('process')}
                >
                  <ILucideCheckCheck class="w-3 h-3 text-blue-500" />
                  <span class="text-[11px] font-bold text-blue-600">处理</span>
                </div>
              )}
            </div>

            {/* 已处理信息 */}
            {isProcessed && alarm.processorName && (
              <div class="mt-2 pt-2 border-t border-slate-50 flex items-center gap-1.5 text-[11px] text-slate-400">
                <ILucideUser class="w-3 h-3 shrink-0" />
                <span>
                  由 <span class="text-slate-600 font-bold">{alarm.processorName}</span> 处理
                </span>
                {alarm.processRemark && (
                  <>
                    <span class="mx-0.5 text-slate-200">·</span>
                    <ILucideMessageSquare class="w-3 h-3 shrink-0" />
                    <span class="truncate">{alarm.processRemark}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )
    }
  },
})
