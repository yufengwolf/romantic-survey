import type {
  HistorySnapshot,
  HistorySummary,
  RetestHint,
  SectionType,
  SurveyResults,
} from '@/types'
import { sections, questions } from '@/data/questions'
import { computeTelepathy } from '@/services/story/telepathy'

/** 3 个月（90 天）后建议复测 */
export const RETEST_AFTER_DAYS = 90

/**
 * 由双方答案生成的稳定指纹：只认答案，不认昵称/时间。
 * 这样同一份结果反复进结果页不会写重复快照，昵称改动也不会制造新记录。
 */
export function snapshotFingerprint(a: SurveyResults, b: SurveyResults): string {
  return questions
    .map((q) => `${a.answers[q.id] ?? 0}${b.answers[q.id] ?? 0}`)
    .join('')
}

/** 由当前双人结果构造一条快照 */
export function buildSnapshot(
  names: { a: string; b: string },
  resultsA: SurveyResults,
  resultsB: SurveyResults
): HistorySnapshot {
  const telepathyPercent = computeTelepathy(resultsA, resultsB).percent
  const sectionAverages = {} as Record<SectionType, number>
  for (const s of sections) {
    sectionAverages[s.id] =
      (resultsA.sectionScores[s.id] + resultsB.sectionScores[s.id]) / 2
  }

  return {
    id: snapshotFingerprint(resultsA, resultsB),
    createdAt: Date.now(),
    names: { ...names },
    resultsA,
    resultsB,
    telepathyPercent,
    averageScore: (resultsA.totalScore + resultsB.totalScore) / 2,
    sectionAverages,
    actionDone: {},
  }
}

/** 距今天数（向下取整，负数按 0 处理，避免设备时间回拨产生怪值） */
export function daysSince(timestamp: number, now = Date.now()): number {
  return Math.max(0, Math.floor((now - timestamp) / 86_400_000))
}

/** 相邻两次测评的变化摘要；不足两次返回 null */
export function buildHistorySummary(
  snapshots: HistorySnapshot[],
  now = Date.now()
): HistorySummary | null {
  if (snapshots.length < 2) return null
  const ordered = [...snapshots].sort((a, b) => a.createdAt - b.createdAt)
  const previous = ordered[ordered.length - 2]
  const current = ordered[ordered.length - 1]

  const sectionDeltas = sections.map((s) => ({
    id: s.id,
    name: s.name,
    delta: current.sectionAverages[s.id] - previous.sectionAverages[s.id],
  }))
  // 两次测评之间的间隔，不是距今天数
  const daysBetween = Math.max(
    0,
    Math.floor((current.createdAt - previous.createdAt) / 86_400_000)
  )

  return {
    previous,
    current,
    daysBetween,
    telepathyDelta: current.telepathyPercent - previous.telepathyPercent,
    averageScoreDelta: current.averageScore - previous.averageScore,
    sectionDeltas,
    improved: sectionDeltas.filter((d) => d.delta > 0).sort((a, b) => b.delta - a.delta),
    declined: sectionDeltas.filter((d) => d.delta < 0).sort((a, b) => a.delta - b.delta),
    needsRetest: daysSince(current.createdAt, now) >= RETEST_AFTER_DAYS,
  }
}

/** 首页复测提示：最新一次距今是否该复测 */
export function buildRetestHint(
  snapshots: HistorySnapshot[],
  now = Date.now()
): RetestHint | null {
  if (snapshots.length === 0) return null
  const latest = [...snapshots].sort((a, b) => b.createdAt - a.createdAt)[0]
  const daysSinceLatest = daysSince(latest.createdAt, now)
  return {
    snapshot: latest,
    daysSince: daysSinceLatest,
    needsRetest: daysSinceLatest >= RETEST_AFTER_DAYS,
  }
}

/** 增量格式化：+3 / -2 / 持平 */
export function formatDelta(n: number): string {
  if (Math.abs(n) < 0.05) return '持平'
  const rounded = Math.round(n)
  return `${rounded > 0 ? '+' : ''}${rounded}`
}
