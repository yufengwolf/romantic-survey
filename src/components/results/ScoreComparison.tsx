import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import type { SurveyResults, HealthRating } from '@/types'
import { healthRatingConfigs } from '@/data/questions'

interface ScoreComparisonProps {
  resultsA: SurveyResults
  resultsB: SurveyResults
  labelA?: string
  labelB?: string
}

export function ScoreComparison({
  resultsA,
  resultsB,
  labelA = 'A',
  labelB = 'B',
}: ScoreComparisonProps) {
  const maxScore = 100
  const difference = Math.abs(resultsA.totalScore - resultsB.totalScore)

  return (
    <div className="space-y-6">
      {/* 总分对比 */}
      <div className="grid grid-cols-2 gap-4">
        <ScoreCard
          label={labelA}
          score={resultsA.totalScore}
          maxScore={maxScore}
          delay={0}
        />
        <ScoreCard
          label={labelB}
          score={resultsB.totalScore}
          maxScore={maxScore}
          delay={0.1}
        />
      </div>

      {/* 分差提示 */}
      <div
        className={clsx(
          'text-center py-3 px-4 rounded-xl',
          difference >= 20
            ? 'bg-amber-50 text-amber-700'
            : difference >= 10
              ? 'bg-slate-100 text-slate-600'
              : 'bg-emerald-50 text-emerald-700'
        )}
      >
        <span className="font-medium">总分差距：</span>
        <span className="text-lg font-bold ml-1">{difference} 分</span>
        {difference >= 20 && (
          <p className="text-sm mt-1">建议针对分差较大的题目进行深入讨论</p>
        )}
      </div>
    </div>
  )
}

interface ScoreCardProps {
  label: string
  score: number
  maxScore: number
  delay?: number
}

function ScoreCard({ label, score, maxScore, delay = 0 }: ScoreCardProps) {
  const percent = (score / maxScore) * 100

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-white border border-slate-200 rounded-2xl p-5 text-center"
    >
      <div className="text-sm text-slate-500 mb-2">{label} 的得分</div>
      <div className="text-4xl font-bold text-slate-800 mb-1">
        {score}
        <span className="text-lg font-normal text-slate-400">/{maxScore}</span>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, delay: delay + 0.2, ease: 'easeOut' }}
          className="h-full bg-slate-700 rounded-full"
        />
      </div>
    </motion.div>
  )
}

interface HealthRatingCardProps {
  rating: HealthRating
  score: number
  label?: string
}

export function HealthRatingCard({ rating, score, label }: HealthRatingCardProps) {
  const config = healthRatingConfigs[rating]

  return (
    <div
      className={clsx(
        'rounded-2xl border p-6',
        config.bgColor,
        config.borderColor
      )}
    >
      {label && (
        <div className="text-sm text-slate-500 mb-2">{label}</div>
      )}
      <div className="flex items-center gap-3 mb-3">
        <div className={clsx('text-2xl font-bold', config.color)}>
          {config.label}
        </div>
        <div className="text-slate-500">({score}分)</div>
      </div>
      <p className="text-sm text-slate-600 leading-relaxed">
        {config.description}
      </p>
    </div>
  )
}
