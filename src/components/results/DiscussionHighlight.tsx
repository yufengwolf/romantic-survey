import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import type { DiscussionItem } from '@/types'

interface DiscussionHighlightProps {
  items: DiscussionItem[]
  labelA?: string
  labelB?: string
}

export function DiscussionHighlight({
  items,
  labelA = 'A',
  labelB = 'B',
}: DiscussionHighlightProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        <div className="text-4xl mb-3">👍</div>
        <p>太棒了！你们在所有题目上的分差都小于2分</p>
        <p className="text-sm mt-1">说明你们对这些问题的看法比较一致</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-xl">
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
        <span className="font-medium">
          发现 {items.length} 道题目分差较大，建议深入讨论
        </span>
      </div>

      {items.map((item, index) => (
        <motion.div
          key={item.questionId}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
          className="bg-white border border-slate-200 rounded-xl p-4"
        >
          {/* 题目信息 */}
          <div className="mb-3">
            <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full mb-2">
              {item.sectionName} · 第 {item.questionId} 题
            </span>
            <p className="text-slate-800 leading-relaxed">{item.questionText}</p>
          </div>

          {/* 分数对比 */}
          <div className="flex items-center gap-4">
            <ScoreChip label={labelA} score={item.myScore} />
            <div className="flex-1 flex items-center gap-2">
              <div className="flex-1 h-px bg-slate-200" />
              <span
                className={clsx(
                  'text-xs font-medium px-2 py-1 rounded-full',
                  item.difference >= 3
                    ? 'bg-red-100 text-red-600'
                    : 'bg-amber-100 text-amber-600'
                )}
              >
                差 {item.difference} 分
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
            <ScoreChip label={labelB} score={item.partnerScore} />
          </div>
        </motion.div>
      ))}
    </div>
  )
}

interface ScoreChipProps {
  label: string
  score: number
}

function ScoreChip({ label, score }: ScoreChipProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-slate-500">{label}</span>
      <span
        className={clsx(
          'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold',
          score >= 3 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
        )}
      >
        {score}
      </span>
    </div>
  )
}
