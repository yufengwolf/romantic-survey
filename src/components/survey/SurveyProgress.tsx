import { clsx } from 'clsx'
import { sections, questions } from '@/data/questions'
import type { Score } from '@/types'

interface SurveyProgressProps {
  currentIndex: number
  answers: Record<number, Score>
  onQuestionClick?: (index: number) => void
}

export function SurveyProgress({
  currentIndex,
  answers,
  onQuestionClick,
}: SurveyProgressProps) {
  const currentQuestion = questions[currentIndex]
  const currentSection = sections.find((s) =>
    s.questionIds.includes(currentQuestion?.id)
  )

  return (
    <div className="w-full">
      {/* 当前维度 */}
      {currentSection && (
        <div className="mb-4">
          <div className="text-sm font-medium text-slate-500 mb-1">当前维度</div>
          <div className="text-lg font-semibold text-slate-800">
            {currentSection.name}
          </div>
        </div>
      )}

      {/* 进度条 */}
      <div className="flex gap-1 mb-4">
        {sections.map((section) => {
          const sectionAnswered = section.questionIds.filter(
            (qId) => answers[qId]
          ).length
          const percent = (sectionAnswered / section.questionIds.length) * 100

          return (
            <div
              key={section.id}
              className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden"
              title={`${section.name}: ${sectionAnswered}/${section.questionIds.length}`}
            >
              <div
                className={clsx(
                  'h-full rounded-full transition-all duration-300',
                  section.id === currentSection?.id
                    ? 'bg-slate-700'
                    : 'bg-slate-400'
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
          )
        })}
      </div>

      {/* 题目网格（可选展开） */}
      {onQuestionClick && (
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q, index) => (
            <button
              key={q.id}
              onClick={() => onQuestionClick(index)}
              className={clsx(
                'w-full aspect-square rounded-lg text-sm font-medium transition-all',
                'focus:outline-none focus:ring-2 focus:ring-slate-500',
                index === currentIndex
                  ? 'bg-slate-700 text-white'
                  : answers[q.id]
                    ? 'bg-slate-200 text-slate-700'
                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
              )}
            >
              {q.id}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

interface MiniProgressProps {
  currentIndex: number
  total: number
  className?: string
}

export function MiniProgress({ currentIndex, total, className }: MiniProgressProps) {
  return (
    <div className={clsx('flex items-center gap-2', className)}>
      <div className="flex-1 h-1 bg-rose-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-rose-400 to-pink-400 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
        />
      </div>
      <span className="text-sm text-rose-400 tabular-nums">
        {currentIndex + 1}/{total}
      </span>
    </div>
  )
}
