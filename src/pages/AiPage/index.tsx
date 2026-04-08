import { defineComponent } from 'vue'
import ILucideBrain from '~icons/lucide/brain-circuit'
import ILucideSparkles from '~icons/lucide/sparkles'

export default defineComponent({
  name: 'AiPage',
  setup() {
    return () => (
      <div class="ai-coming-soon min-h-full w-full flex flex-col items-center justify-center px-6 py-12">
        {/* 背景渐变与光晕 */}
        <div class="ai-coming-soon__bg" aria-hidden="true" />

        {/* 中心内容 */}
        <div class="relative z-10 flex flex-col items-center text-center max-w-sm">
          {/* 图标容器：渐变圆 + 图标 */}
          <div class="ai-coming-soon__icon-wrap mb-6">
            <ILucideBrain class="ai-coming-soon__icon" />
            <ILucideSparkles class="ai-coming-soon__sparkle ai-coming-soon__sparkle--1" />
            <ILucideSparkles class="ai-coming-soon__sparkle ai-coming-soon__sparkle--2" />
          </div>

          <h1 class="text-2xl font-bold text-slate-800 tracking-tight mb-2">
            敬请期待
          </h1>
          <p class="text-slate-500 text-[15px] leading-relaxed">
            AI 智能分析功能正在紧张开发中，<br />即将与您见面
          </p>
        </div>

        <style>{`
          .ai-coming-soon {
            position: relative;
            background: linear-gradient(165deg, #f8fafc 0%, #f1f5f9 40%, #eef2ff 70%, #e0e7ff 100%);
          }
          .ai-coming-soon__bg {
            position: absolute;
            inset: 0;
            background:
              radial-gradient(ellipse 80% 50% at 50% -20%, rgba(139, 92, 246, 0.12), transparent),
              radial-gradient(ellipse 60% 40% at 80% 60%, rgba(99, 102, 241, 0.08), transparent),
              radial-gradient(ellipse 50% 30% at 20% 80%, rgba(168, 85, 247, 0.06), transparent);
            pointer-events: none;
          }
          .ai-coming-soon__icon-wrap {
            position: relative;
            width: 88px;
            height: 88px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(145deg, #8b5cf6 0%, #6366f1 50%, #4f46e5 100%);
            border-radius: 24px;
            box-shadow:
              0 10px 40px -8px rgba(99, 102, 241, 0.4),
              0 0 0 1px rgba(255, 255, 255, 0.2) inset;
          }
          .ai-coming-soon__icon {
            width: 40px;
            height: 40px;
            color: #fff;
            filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.15));
          }
          .ai-coming-soon__sparkle {
            position: absolute;
            width: 18px;
            height: 18px;
            color: rgba(255, 255, 255, 0.9);
            animation: ai-sparkle 2.5s ease-in-out infinite;
          }
          .ai-coming-soon__sparkle--1 {
            top: -4px;
            right: -4px;
            animation-delay: 0s;
          }
          .ai-coming-soon__sparkle--2 {
            bottom: -2px;
            left: -6px;
            animation-delay: 1.2s;
          }
          @keyframes ai-sparkle {
            0%, 100% { opacity: 0.6; transform: scale(0.9); }
            50% { opacity: 1; transform: scale(1.1); }
          }
        `}</style>
      </div>
    )
  }
})
