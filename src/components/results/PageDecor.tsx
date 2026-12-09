import { motion } from 'framer-motion'
import type { PosterTheme } from './share/PosterThemeTokens'

/**
 * 页面装饰层：给内容偏少的页填充视觉，避免大片空置被感知成「没做完」。
 * 只做柔光 + 漂浮符号，不抢正文注意力（低透明度、pointer-events-none）。
 * 颜色取自主题 token，cream / starry 两套都协调。
 */
export function PageDecor({ theme }: { theme: PosterTheme }) {
  const isDark = theme.id === 'starry'
  const glowA = isDark ? 'rgba(139,127,232,0.22)' : 'rgba(217,113,140,0.16)'
  const glowB = isDark ? 'rgba(201,168,106,0.16)' : 'rgba(108,142,228,0.14)'
  const ink = isDark ? 'rgba(236,232,255,0.5)' : 'rgba(190,24,93,0.28)'

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* 柔光斑 */}
      <div
        className="absolute -top-16 -left-10 w-48 h-48 rounded-full blur-3xl"
        style={{ background: glowA }}
      />
      <div
        className="absolute -bottom-20 -right-12 w-56 h-56 rounded-full blur-3xl"
        style={{ background: glowB }}
      />

      {/* 漂浮符号 */}
      <motion.span
        className="absolute text-2xl select-none"
        style={{ color: ink, top: '16%', left: '12%' }}
        animate={{ y: [0, -8, 0], opacity: [0.5, 0.85, 0.5] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        ✦
      </motion.span>
      <motion.span
        className="absolute text-lg select-none"
        style={{ color: ink, top: '28%', right: '14%' }}
        animate={{ y: [0, 10, 0], opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      >
        ♡
      </motion.span>
      <motion.span
        className="absolute text-xl select-none"
        style={{ color: ink, bottom: '18%', left: '16%' }}
        animate={{ y: [0, -6, 0], opacity: [0.35, 0.7, 0.35] }}
        transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
      >
        ✧
      </motion.span>

      {/* 底部细线 + 点，收住画面 */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-3 flex items-center gap-2" style={{ color: ink }}>
        <span className="w-8 h-px" style={{ background: ink }} />
        <span className="text-xs">♥</span>
        <span className="w-8 h-px" style={{ background: ink }} />
      </div>
    </div>
  )
}
