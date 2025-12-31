import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import { sections } from '@/data/questions'
import type { SurveyResults } from '@/types'

interface SectionBreakdownProps {
  resultsA: SurveyResults
  resultsB: SurveyResults
  labelA?: string
  labelB?: string
}

export function SectionBreakdown({
  resultsA,
  resultsB,
  labelA = 'A',
  labelB = 'B',
}: SectionBreakdownProps) {
  return (
    <div className="space-y-4">
      {sections.map((section, index) => {
        const scoreA = resultsA.sectionScores[section.id]
        const scoreB = resultsB.sectionScores[section.id]
        const diff = Math.abs(scoreA - scoreB)

        return (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="bg-white border border-slate-200 rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-slate-800">
                  {section.name}
                </div>
                <div className="text-xs text-slate-400">
                  满分 {section.maxScore} 分
                </div>
              </div>
              {diff >= 5 && (
                <span className="text-xs px-2 py-1 bg-amber-100 text-amber-600 rounded-full">
                  差距较大
                </span>
              )}
            </div>

            {/* 双人分数条 */}
            <div className="space-y-2">
              <ScoreBar
                label={labelA}
                score={scoreA}
                maxScore={section.maxScore}
                color="bg-slate-700"
              />
              <ScoreBar
                label={labelB}
                score={scoreB}
                maxScore={section.maxScore}
                color="bg-violet-500"
              />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

interface ScoreBarProps {
  label: string
  score: number
  maxScore: number
  color: string
}

function ScoreBar({ label, score, maxScore, color }: ScoreBarProps) {
  const percent = (score / maxScore) * 100

  return (
    <div className="flex items-center gap-3">
      <span className="w-6 text-xs text-slate-500">{label}</span>
      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={clsx('h-full rounded-full', color)}
        />
      </div>
      <span className="w-12 text-right text-sm font-medium text-slate-700">
        {score}/{maxScore}
      </span>
    </div>
  )
}
