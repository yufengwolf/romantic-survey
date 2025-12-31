import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import type { Question, Score } from '@/types'
import { scoreLabels } from '@/data/questions'

interface QuestionCardProps {
  question: Question
  questionNumber: number
  totalQuestions: number
  selectedScore: Score | undefined
  onSelectScore: (score: Score) => void
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedScore,
  onSelectScore,
}: QuestionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      {/* 题号 */}
      <div className="text-sm text-slate-400 mb-2">
        第 {questionNumber} 题 / 共 {totalQuestions} 题
      </div>

      {/* 题目内容 */}
      <h2 className="text-xl md:text-2xl font-medium text-slate-800 mb-8 leading-relaxed">
        {question.text}
      </h2>

      {/* 评分选项 */}
      <div className="space-y-3">
        {scoreLabels.map(({ score, label, description }) => (
          <button
            key={score}
            onClick={() => onSelectScore(score)}
            className={clsx(
              'w-full text-left p-4 rounded-xl border-2 transition-all duration-200',
              'hover:border-slate-400 hover:bg-slate-50',
              'focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2',
              selectedScore === score
                ? 'border-slate-700 bg-slate-50'
                : 'border-slate-200 bg-white'
            )}
          >
            <div className="flex items-center gap-4">
              {/* 分数圆圈 */}
              <div
                className={clsx(
                  'w-10 h-10 rounded-full flex items-center justify-center text-lg font-semibold transition-colors',
                  selectedScore === score
                    ? 'bg-slate-700 text-white'
                    : 'bg-slate-100 text-slate-600'
                )}
              >
                {score}
              </div>
              {/* 文字说明 */}
              <div>
                <div className="font-medium text-slate-800">{label}</div>
                <div className="text-sm text-slate-500">{description}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  )
}
