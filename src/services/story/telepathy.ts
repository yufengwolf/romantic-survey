import type { SurveyResults } from '@/types'
import type { TelepathyResult } from './types'
import { questions } from '@/data/questions'

// 默契档位标签（从高到低）
export const TELEPATHY_TIERS: { min: number; label: string }[] = [
  { min: 85, label: '默契之神' },
  { min: 70, label: '心有灵犀' },
  { min: 50, label: '和而不同' },
  { min: 0, label: '还在认识你' },
]

/**
 * 计算默契指数：
 * S = Σ|A[i]-B[i]|（25 题，每题最大分差 3，S ∈ [0,75]）
 * percent = round((1 - S/75) × 100)
 * 全部选一样 = 100%，每题完全相反 = 0%
 */
export function computeTelepathy(
  a: SurveyResults,
  b: SurveyResults
): TelepathyResult {
  const perQuestionDiff: number[] = []
  let diffSum = 0

  for (const q of questions) {
    const sa = a.answers[q.id]
    const sb = b.answers[q.id]
    const diff = sa && sb ? Math.abs(sa - sb) : 0
    perQuestionDiff.push(diff)
    diffSum += diff
  }

  const maxDiffSum = questions.length * 3
  const percent = Math.round((1 - diffSum / maxDiffSum) * 100)
  const levelLabel =
    TELEPATHY_TIERS.find((t) => percent >= t.min)?.label ?? '还在认识你'

  return { percent, levelLabel, diffSum, perQuestionDiff }
}
