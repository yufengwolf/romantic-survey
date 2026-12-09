import { motion } from 'framer-motion'
import type { StoryBundle } from '@/services/story'
import type { PosterTheme } from './PosterThemeTokens'

interface HighlightCardsProps {
  story: StoryBundle
  theme: PosterTheme
}

// 高光时刻：大标题 + 首条强调卡 + 逐条错落呈现
export function HighlightCards({ story, theme }: HighlightCardsProps) {
  const { highlights, names } = story
  if (highlights.length === 0) return null

  const [featured, ...rest] = highlights

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <div className={`text-xs tracking-[0.3em] mb-2 ${theme.page.subtext}`}>
          双 方 高 度 一 致
        </div>
        <h2 className={`text-2xl font-extrabold ${theme.page.text}`}>
          你们的高光时刻 ✦
        </h2>
        <p className={`mt-2 text-xs ${theme.page.subtext}`}>
          {highlights.length} 个瞬间，你们给出了同样的答案
        </p>
      </div>

      {/* 首条强调卡：大引号 + 大字金句 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        className={`relative overflow-hidden rounded-3xl p-6 ${theme.page.card} ${theme.page.cardBorder} ${theme.page.cardShadow}`}
      >
        <div
          className="absolute -top-3 -left-1 text-7xl font-serif leading-none select-none"
          style={{ color: theme.accent, opacity: 0.22 }}
          aria-hidden
        >
          “
        </div>
        <div className={`relative text-[11px] mb-2 ${theme.page.subtext}`}>
          {featured.kind === 'consensus' ? '共识维度' : `${featured.sectionName} · 你们都选「非常符合」`}
        </div>
        <p
          className="relative text-lg font-semibold leading-snug"
          style={{ color: theme.textPrimary }}
        >
          {featured.kind === 'consensus'
            ? featured.questionText
            : featured.questionText}
        </p>
        {featured.kind !== 'consensus' && (
          <div className="relative mt-4 flex items-center gap-2">
            <span className={`text-xs ${theme.page.subtext}`}>{names.a}</span>
            <span className="text-sm" style={{ color: theme.accent }}>
              ♥
            </span>
            <span className={`text-xs ${theme.page.subtext}`}>{names.b}</span>
          </div>
        )}
      </motion.div>

      {/* 其余条目 */}
      {rest.length > 0 && (
        <div className="mt-3 space-y-2.5">
          {rest.map((h, i) => (
            <motion.div
              key={`${h.kind}-${h.questionId}`}
              initial={{ opacity: 0, x: i % 2 === 0 ? -12 : 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.1 }}
              className={`rounded-2xl px-4 py-3 ${theme.page.card} ${theme.page.cardBorder} ${theme.page.cardShadow}`}
            >
              <div className={`text-[10px] mb-1 ${theme.page.subtext}`}>
                {h.kind === 'consensus' ? '共识维度' : h.sectionName}
              </div>
              <p className={`text-sm leading-relaxed ${theme.page.text}`}>
                {h.kind === 'consensus'
                  ? h.questionText
                  : `「${h.questionText}」`}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
