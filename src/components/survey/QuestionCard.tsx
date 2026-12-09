import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import type { Question, Score } from '@/types'
import { scoreLabels } from '@/data/questions'

export type ThemeVariant = 'female' | 'male'

interface QuestionCardProps {
  question: Question
  questionNumber: number
  totalQuestions: number
  selectedScore: Score | undefined
  onSelectScore: (score: Score) => void
  variant?: ThemeVariant
}

// 两种主题色：female=A=rose 粉，male=B=sky 蓝
const THEMES: Record<ThemeVariant, Record<string, string>> = {
  female: {
    textLabel: 'text-rose-400',
    textTitle: 'text-rose-950',
    optionActive: 'border-rose-400 bg-rose-50 shadow-[0_12px_28px_-14px_rgba(244,63,94,0.55)]',
    optionIdle: 'border-rose-100 bg-white/85 hover:border-rose-300 hover:bg-white',
    numActive: 'bg-gradient-to-br from-rose-400 to-pink-400 text-white',
    numIdle: 'bg-rose-50 text-rose-500 group-hover:bg-rose-100',
    textLabelMain: 'text-rose-950',
    textLabelDesc: 'text-rose-400',
    checkBg: 'bg-rose-500 text-white',
    shortcutBorder: 'border-rose-200 text-rose-300',
    feedback: 'text-rose-400',
  },
  male: {
    textLabel: 'text-sky-400',
    textTitle: 'text-sky-950',
    optionActive: 'border-sky-400 bg-sky-50 shadow-[0_12px_28px_-14px_rgba(59,130,246,0.55)]',
    optionIdle: 'border-sky-100 bg-white/85 hover:border-sky-300 hover:bg-white',
    numActive: 'bg-gradient-to-br from-sky-400 to-indigo-400 text-white',
    numIdle: 'bg-sky-50 text-sky-500 group-hover:bg-sky-100',
    textLabelMain: 'text-sky-950',
    textLabelDesc: 'text-sky-400',
    checkBg: 'bg-sky-500 text-white',
    shortcutBorder: 'border-sky-200 text-sky-300',
    feedback: 'text-sky-400',
  },
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedScore,
  onSelectScore,
  variant = 'female',
}: QuestionCardProps) {
  const t = THEMES[variant]
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.25 }}
      className="w-full flex flex-col min-h-0 flex-1"
    >
      {/* 题号 */}
      <div className={clsx('text-sm mb-2 shrink-0', t.textLabel)}>
        第 {questionNumber} / {totalQuestions} 题
      </div>

      {/* 题目内容 */}
      <h2 className={clsx('text-xl md:text-2xl font-semibold leading-relaxed mb-6 shrink-0', t.textTitle)}>
        {question.text}
      </h2>

      {/* 评分选项 */}
      <div className="space-y-3 flex-1">
        {scoreLabels.map(({ score, label, description }, i) => {
          const active = selectedScore === score
          return (
            <motion.button
              key={score}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              onClick={() => onSelectScore(score)}
              whileTap={{ scale: 0.97 }}
              aria-pressed={active}
              className={clsx(
                'group relative w-full text-left p-4 rounded-2xl border-2 min-h-[64px] transition-all duration-200',
                active ? t.optionActive : t.optionIdle,
              )}
            >
              <div className="flex items-center gap-4">
                {/* 分数圆圈 */}
                <div
                  className={clsx(
                    'w-10 h-10 rounded-full flex items-center justify-center text-lg font-semibold shrink-0 transition-colors',
                    active ? t.numActive : t.numIdle,
                  )}
                >
                  {score}
                </div>
                {/* 文字说明 */}
                <div className="flex-1 min-w-0">
                  <div className={clsx('font-medium', t.textLabelMain)}>{label}</div>
                  <div className={clsx('text-sm', t.textLabelDesc)}>{description}</div>
                </div>

                {/* 选中勾 */}
                {active && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={clsx('w-6 h-6 rounded-full flex items-center justify-center shrink-0', t.checkBg)}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.span>
                )}

                {/* 桌面快捷键 */}
                <span className={clsx('hidden md:flex w-6 h-6 rounded-md border text-[10px] items-center justify-center shrink-0', t.shortcutBorder)}>
                  {score}
                </span>
              </div>
            </motion.button>
          )
        })}
      </div>

      {/* 选择反馈 */}
      <div className="h-5 mt-2 text-center shrink-0">
        {selectedScore !== undefined && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={clsx('text-xs', t.feedback)}
          >
            {questionNumber === totalQuestions ? '已选择 · 点击完成答题' : '已选择 · 即将进入下一题'}
          </motion.span>
        )}
      </div>
    </motion.div>
  )
}
