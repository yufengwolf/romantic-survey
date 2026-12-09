import { motion } from 'framer-motion'
import type { StoryBundle } from '@/services/story'
import { sections } from '@/data/questions'
import type { PosterTheme } from './PosterThemeTokens'

interface HeroShareCardProps {
  story: StoryBundle
  theme: PosterTheme
}

// 结果第一页：类型 + 金句 + 默契大数字 + 五维条（无按钮，纯展示）
export function HeroShareCard({ story, theme }: HeroShareCardProps) {
  const { type, telepathy, combinedSectionScores, date } = story

  return (
    <div className="w-full">
      <div className={`text-center text-[10px] tracking-[0.32em] uppercase mb-2 ${theme.page.subtext}`}>
        Relationship Type · {date}
      </div>

      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          className="text-5xl font-extrabold tracking-wide"
          style={{ color: theme.accent }}
        >
          {type.name}
        </motion.div>
        <div className={`mt-3 text-sm leading-relaxed ${theme.page.text} opacity-80`}>
          「{type.tagline}」
        </div>
      </div>

      {/* 专业度信息条：固定的事实参数，增强可信感 */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {['25 道题', '5 个维度', '100 分制'].map((t) => (
          <span
            key={t}
            className={`text-[10px] px-2.5 py-1 rounded-full ${theme.page.card} ${theme.page.cardBorder} ${theme.page.subtext}`}
          >
            {t}
          </span>
        ))}
      </div>

      {/* 默契指数 */}
      <div className="mt-6 flex items-end justify-center gap-3">
        <span className={`text-sm pb-2 ${theme.page.subtext}`}>默契指数</span>
        <span
          className="text-7xl font-extrabold leading-none tabular-nums"
          style={{ color: theme.textPrimary }}
        >
          {telepathy.percent}
          <span className="text-3xl">%</span>
        </span>
        <span className={`pb-2 text-xs px-2.5 py-1 rounded-full ${theme.page.chip}`}>
          {telepathy.levelLabel}
        </span>
      </div>

      {/* 五维迷你条 */}
      <div className={`mt-8 space-y-2.5 max-w-xs mx-auto rounded-2xl p-4 ${theme.page.card} ${theme.page.cardBorder} ${theme.page.cardShadow}`}>
        {sections.map((s, i) => {
          const sum = combinedSectionScores[s.id] // 10-40
          const pct = Math.round((sum / 40) * 100)
          return (
            <div key={s.id} className="flex items-center gap-3">
              <span className={`w-16 text-xs shrink-0 ${theme.page.subtext}`}>
                {s.name}
              </span>
              <div
                className="flex-1 h-2 rounded-full overflow-hidden"
                style={{ background: theme.divider }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: 0.15 + i * 0.08 }}
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${theme.radarA}, ${theme.radarB})`,
                  }}
                />
              </div>
              <span className={`w-8 text-right text-xs tabular-nums ${theme.page.subtext}`}>
                {sum}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
