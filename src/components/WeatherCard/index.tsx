import { defineComponent } from 'vue'
import { useDeviceStore } from '@/stores/device'
import { Skeleton, Result } from '@varlet/ui'
import ILucideMapPin from '~icons/lucide/map-pin'
import ILucideDroplets from '~icons/lucide/droplets'
import ILucideWind from '~icons/lucide/wind'
import ILucideNavigation from '~icons/lucide/navigation'

/** 天气 Emoji 映射（作为状态点缀） */
const WEATHER_EMOJI: Record<string, string> = {
  雷: '⛈️',
  雪: '❄️',
  雨: '🌧️',
  阴: '☁️',
  云: '⛅',
  晴: '☀️',
  雾: '🌫️',
  霾: '🌫️',
}

function getWeatherEmoji(weather: string): string {
  const w = weather || ''
  for (const key in WEATHER_EMOJI) {
    if (w.includes(key)) return WEATHER_EMOJI[key] ?? '🌤️'
  }
  return '🌤️'
}

export default defineComponent({
  name: 'WeatherCard',
  setup() {
    const deviceStore = useDeviceStore()

    return () => {
      const { weatherData, status } = deviceStore

      // 1. 加载状态
      if (status === 'pending') {
        return (
          <div class="p-6 bg-[#2d3a4f] h-[120px] flex items-center border-b border-white/5">
            <Skeleton loading={true} title rows={1} title-width="30%" rows-width={['60%']} class="!p-0" />
          </div>
        )
      }

      // 2. 空状态
      if (!weatherData) {
        return (
          <div class="bg-[#2d3a4f] h-[120px] flex items-center justify-center border-b border-white/5">
            <Result type="empty" description="未同步天气" class="py-2 !bg-transparent" />
          </div>
        )
      }

      const { infos, city, district } = weatherData
      // 确保传入字符串，处理可能存在的 undefined
      const emoji = getWeatherEmoji(infos?.weather || '')

      return (
        <div class="relative overflow-hidden p-5 bg-gradient-to-br from-slate-800 to-slate-900 text-white flex items-center h-[130px] border-b border-white/5 shadow-inner">
          {/* 动态背景光晕 */}
          <div class="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/20 rounded-full blur-[50px] pointer-events-none" />
          <div class="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-500/15 rounded-full blur-[40px] pointer-events-none" />

          {/* 第一列：温度核心 */}
          <div class="flex-shrink-0 flex flex-col items-center justify-center pr-5 relative z-10">
            <div class="flex items-start">
              <span class="text-5xl font-black tracking-tighter leading-none bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70">
                {infos?.temperature ?? '--'}
              </span>
              <span class="text-xl font-black mt-1.5 ml-0.5 text-blue-400">°</span>
            </div>
            <div class="flex items-center gap-1 mt-2.5 opacity-40">
              <span class="text-[8px] font-black tracking-[0.2em] uppercase">摄氏度</span>
            </div>
          </div>

          {/* 第二列：天气状态与位置 (核心视觉) */}
          <div class="flex-1 px-4 flex flex-col items-center justify-center gap-1 overflow-hidden relative z-10">
            <div class="relative">
              <span class="text-4xl leading-none drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] block transform hover:scale-110 transition-transform duration-500">
                {emoji}
              </span>
            </div>
            <span class="text-lg font-black tracking-tight truncate max-w-full">
              {infos?.weather || '未知'}
            </span>
            <div class="flex items-start justify-center gap-1.5 px-3 py-1 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
              <ILucideMapPin class="w-2.5 h-2.5 flex-shrink-0 text-blue-400 mt-0.5" />
              <span class="text-[10px] font-black tracking-wide text-blue-100/80 text-center leading-normal">
                {city || '--'}{district ? ` · ${district}` : ''}
              </span>
            </div>
          </div>

          {/* 第三列：详情环境指标 */}
          <div class="flex-shrink-0 flex flex-col gap-3 pl-5 relative z-10">
            <div class="flex items-center gap-3 py-1.5 px-2 bg-white/5 rounded-2xl border border-white/5 min-w-[85px]">
              <div class="w-7 h-7 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-400/20">
                <ILucideDroplets class="w-3.5 h-3.5 text-blue-300" />
              </div>
              <div class="flex flex-col">
                <span class="text-[7px] font-black text-white/30 uppercase tracking-widest leading-none">湿度</span>
                <span class="text-xs font-black leading-tight mt-0.5 font-mono text-blue-100">
                  {infos?.humidity ?? '--'}%
                </span>
              </div>
            </div>
            
            <div class="flex items-center gap-3 py-1.5 px-2 bg-white/5 rounded-2xl border border-white/5 min-w-[85px]">
              <div class="w-7 h-7 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-400/20">
                <ILucideWind class="w-3.5 h-3.5 text-emerald-300" />
              </div>
              <div class="flex flex-col">
                <span class="text-[7px] font-black text-white/30 uppercase tracking-widest leading-none">风力</span>
                <span class="text-xs font-black leading-tight mt-0.5 font-mono text-emerald-100">
                  {infos?.wind_power ?? '--'}
                </span>
              </div>
            </div>
          </div>

          {/* 装饰性背景 */}
          <ILucideNavigation class="absolute right-4 top-2 w-16 h-16 text-white/[0.02] pointer-events-none rotate-[15deg]" />
        </div>
      )
    }
  },
})
