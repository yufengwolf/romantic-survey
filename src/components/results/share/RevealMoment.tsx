import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { StoryBundle } from '@/services/story'
import type { PosterTheme } from './PosterThemeTokens'

interface RevealMomentProps {
  story: StoryBundle
  theme: PosterTheme
  onDone: () => void
}

// 揭晓动画是否本次会话已播放过（同一结果不重播）
export function revealKey(story: StoryBundle): string {
  return `reveal:${story.telepathy.diffSum}:${story.type.id}`
}

export function shouldPlayReveal(story: StoryBundle): boolean {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return false
  }
  try {
    return !sessionStorage.getItem(revealKey(story))
  } catch {
    return true
  }
}

function markRevealPlayed(story: StoryBundle) {
  try {
    sessionStorage.setItem(revealKey(story), '1')
  } catch {
    // 忽略隐私模式下的写入失败
  }
}

/**
 * 全屏揭晓：默契数字滚动 → 类型名翻牌 → 收下结果
 */
export function RevealMoment({ story, theme, onDone }: RevealMomentProps) {
  const [phase, setPhase] = useState<0 | 1>(0)
  const [num, setNum] = useState(0)
  const rafRef = useRef(0)

  useEffect(() => {
    const target = story.telepathy.percent
    const start = performance.now()
    const duration = 1400
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      setNum(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    const timer = setTimeout(() => setPhase(1), 1600)
    return () => {
      cancelAnimationFrame(rafRef.current)
      clearTimeout(timer)
    }
  }, [story.telepathy.percent])

  const finish = () => {
    markRevealPlayed(story)
    onDone()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: theme.bg }}
    >
      <button
        onClick={finish}
        className="absolute top-5 right-5 text-sm opacity-60 min-h-[44px] px-3"
        style={{ color: theme.textSecondary }}
      >
        跳过
      </button>

      <AnimatePresence mode="wait">
        {phase === 0 ? (
          <motion.div
            key="num"
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center"
          >
            <div
              className="text-sm tracking-[0.3em] mb-6"
              style={{ color: theme.textSecondary }}
            >
              计 算 你 们 的 默 契 指 数
            </div>
            <div
              className="font-extrabold tabular-nums leading-none"
              style={{ color: theme.accent, fontSize: 'min(32vw, 180px)' }}
            >
              {num}
              <span style={{ fontSize: '0.4em' }}>%</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="type"
            initial={{ opacity: 0, scale: 0.6, rotateX: 90 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 16 }}
            className="text-center"
          >
            <div
              className="text-sm tracking-[0.3em] mb-4"
              style={{ color: theme.textSecondary }}
            >
              你 们 是 ——
            </div>
            <div
              className="font-extrabold"
              style={{
                color: theme.textPrimary,
                fontSize: 'min(13vw, 68px)',
                letterSpacing: 2,
              }}
            >
              {story.type.name}
            </div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-5 text-base md:text-lg max-w-sm mx-auto leading-relaxed"
              style={{ color: theme.textSecondary }}
            >
              「{story.type.tagline}」
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === 1 && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          onClick={finish}
          className="mt-12 h-12 px-10 rounded-full font-medium text-white"
          style={{ background: theme.accent }}
        >
          收下结果
        </motion.button>
      )}
    </motion.div>
  )
}
