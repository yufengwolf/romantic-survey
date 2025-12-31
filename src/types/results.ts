import type { SectionType, Score } from './survey'

// 单人答题结果
export interface SurveyResults {
  totalScore: number
  sectionScores: Record<SectionType, number>
  answers: Record<number, Score>
}

// 健康度评级
export type HealthRating =
  | 'critical'   // 0-40  抢救区
  | 'warning'    // 41-60 观察区
  | 'healthy'    // 61-80 健康区
  | 'excellent'  // 81-100 优质区

// 需要讨论的题目
export interface DiscussionItem {
  questionId: number
  questionText: string
  sectionName: string
  myScore: Score
  partnerScore: Score
  difference: number
}

// 双方对比结果
export interface ComparisonResults {
  myResults: SurveyResults
  partnerResults: SurveyResults
  averageScore: number
  totalDifference: number
  sectionDifferences: Record<SectionType, number>
  discussionItems: DiscussionItem[]
  myHealthRating: HealthRating
  partnerHealthRating: HealthRating
  averageHealthRating: HealthRating
}

// 健康度评级配置
export interface HealthRatingConfig {
  label: string
  description: string
  color: string
  bgColor: string
  borderColor: string
}
