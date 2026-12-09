import type { SectionType } from './survey'
import type { SurveyResults } from './results'

/** 一次双人测评的持久化快照（用于跨次对比与行动卡完成状态） */
export interface HistorySnapshot {
  /** 由双方答案生成的稳定指纹，同一份结果只记一条 */
  id: string
  createdAt: number
  names: { a: string; b: string }
  resultsA: SurveyResults
  resultsB: SurveyResults
  telepathyPercent: number
  averageScore: number
  sectionAverages: Record<SectionType, number>
  /** actionId -> 是否完成 */
  actionDone: Record<string, boolean>
}

/** 相邻两次测评的变化摘要 */
export interface HistorySummary {
  previous: HistorySnapshot
  current: HistorySnapshot
  daysBetween: number
  telepathyDelta: number
  averageScoreDelta: number
  sectionDeltas: { id: SectionType; name: string; delta: number }[]
  improved: { id: SectionType; name: string; delta: number }[]
  declined: { id: SectionType; name: string; delta: number }[]
  needsRetest: boolean
}

/** 首页复测提示 */
export interface RetestHint {
  snapshot: HistorySnapshot
  daysSince: number
  needsRetest: boolean
}
