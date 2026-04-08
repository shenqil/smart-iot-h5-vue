import { type IDeviceAlarmRecord } from '@/api/auth/deviceAlarms'
import { getLevelConf } from '../config'
import ILucideX from '~icons/lucide/x'

export default defineComponent({
  name: 'AlarmProcessPopup',
  props: {
    show: {
      type: Boolean,
      required: true,
    },
    alarm: {
      type: Object as PropType<IDeviceAlarmRecord | null>,
      default: null,
    },
    isBatchAll: {
      type: Boolean,
      default: false,
    },
    processorName: {
      type: String,
      required: true,
    },
    processRemark: {
      type: String,
      default: '',
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  emits: [
    'update:show',
    'update:processorName',
    'update:processRemark',
    'submit',
  ],
  setup(props, { emit }) {
    const close = () => emit('update:show', false)

    return () => {
      const lc = props.alarm ? getLevelConf(props.alarm.alarmLevel) : null

      return (
        <VarPopup
          show={props.show}
          onUpdate:show={(v: boolean) => emit('update:show', v)}
          position="bottom"
        >
          <div class="bg-white rounded-t-3xl flex flex-col pb-6">
            {/* Drag handle */}
            <div class="flex justify-center pt-3 pb-1">
              <div class="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            {/* Header */}
            <div class="px-5 pb-3 flex items-center justify-between">
              <div class="flex-1 min-w-0">
                <h3 class="text-base font-black text-slate-900">
                  {props.isBatchAll ? '一键处理所有告警' : '处理告警'}
                </h3>
                {props.alarm && lc && (
                  <p class="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1.5 truncate">
                    <span class="truncate">{props.alarm.deviceName}</span>
                    <span class="shrink-0">·</span>
                    <span class="shrink-0 font-bold" style={{ color: lc.varColor }}>
                      {lc.label}
                    </span>
                  </p>
                )}
                {props.isBatchAll && (
                  <p class="text-[10px] text-amber-600 font-bold mt-0.5">
                    将处理当前条件下所有未处理告警
                  </p>
                )}
              </div>
              <div
                class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 cursor-pointer active:bg-slate-200 transition-colors shrink-0 ml-3"
                onClick={close}
              >
                <ILucideX class="w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* 表单 */}
            <div class="px-5 flex flex-col gap-2 mb-5">
              <VarInput
                modelValue={props.processorName}
                onUpdate:modelValue={(v: string) => emit('update:processorName', v)}
                placeholder="处理人姓名"
                hint
                variant="outlined"
                clearable
              />
              <VarInput
                modelValue={props.processRemark}
                onUpdate:modelValue={(v: string) => emit('update:processRemark', v)}
                placeholder="处理备注（选填）"
                hint
                variant="outlined"
                textarea
                rows={3}
              />
            </div>

            {/* 操作按钮 */}
            <div class="px-5 flex gap-3">
              <div
                class="flex-1 flex items-center justify-center py-3 rounded-xl border border-slate-200 bg-white cursor-pointer active:bg-slate-50 transition-colors"
                onClick={close}
              >
                <span class="text-sm font-bold text-slate-600">取消</span>
              </div>
              <div
                class={[
                  'flex-1 flex items-center justify-center py-3 rounded-xl cursor-pointer transition-colors',
                  props.loading
                    ? 'bg-blue-400 pointer-events-none'
                    : 'bg-blue-500 active:bg-blue-600',
                ]}
                onClick={() => emit('submit')}
              >
                {props.loading ? (
                  <VarLoading type="circle" size="small" color="#fff" />
                ) : (
                  <span class="text-sm font-bold text-white">确认处理</span>
                )}
              </div>
            </div>
          </div>
        </VarPopup>
      )
    }
  },
})
