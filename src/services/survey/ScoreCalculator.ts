import type { Score, SectionType } from '@/types'
import type {
  SurveyResults,
  ComparisonResults,
  DiscussionItem,
} from '@/types'
import {
  sections,
  questions,
  getHealthRating,
  getSectionByQuestionId,
  sectionNames,
} from '@/data/questions'

/**
 * 计算单人答题结果
 */
export function calculateResults(answers: Record<number, Score>): SurveyResults {
  // 计算总分
  const totalScore = Object.values(answers).reduce((sum, score) => sum + score, 0)

  // 计算各维度分数
  const sectionScores = {} as Record<SectionType, number>
  for (const section of sections) {
    sectionScores[section.id] = section.questionIds.reduce(
      (sum, qId) => sum + (answers[qId] || 0),
      0
    )
  }

  return {
    totalScore,
    sectionScores,
    answers,
  }
}

/**
 * 计算双方对比结果
 */
export function calculateComparison(
  myResults: SurveyResults,
  partnerResults: SurveyResults
): ComparisonResults {
  // 找出分差>=2的题目
  const discussionItems: DiscussionItem[] = []

  for (const question of questions) {
    const myScore = myResults.answers[question.id]
    const partnerScore = partnerResults.answers[question.id]

    if (myScore && partnerScore) {
      const difference = Math.abs(myScore - partnerScore)
      if (difference >= 2) {
        const section = getSectionByQuestionId(question.id)
        discussionItems.push({
          questionId: question.id,
          questionText: question.text,
          sectionName: section ? sectionNames[section.id] : '',
          myScore,
          partnerScore,
          difference,
        })
      }
    }
  }

  // 按差异大小排序
  discussionItems.sort((a, b) => b.difference - a.difference)

  // 计算分区差异
  const sectionDifferences = {} as Record<SectionType, number>
  for (const sectionId of Object.keys(myResults.sectionScores) as SectionType[]) {
    sectionDifferences[sectionId] = Math.abs(
      myResults.sectionScores[sectionId] - partnerResults.sectionScores[sectionId]
    )
  }

  // 计算平均分
  const averageScore = (myResults.totalScore + partnerResults.totalScore) / 2

  return {
    myResults,
    partnerResults,
    averageScore,
    totalDifference: Math.abs(myResults.totalScore - partnerResults.totalScore),
    sectionDifferences,
    discussionItems,
    myHealthRating: getHealthRating(myResults.totalScore),
    partnerHealthRating: getHealthRating(partnerResults.totalScore),
    averageHealthRating: getHealthRating(averageScore),
  }
}

/**
 * 计算单个维度的完成度百分比
 */
export function getSectionCompletionPercent(
  answers: Record<number, Score>,
  sectionId: SectionType
): number {
  const section = sections.find((s) => s.id === sectionId)
  if (!section) return 0

  const answeredCount = section.questionIds.filter((qId) => answers[qId]).length
  return (answeredCount / section.questionIds.length) * 100
}

/**
 * 获取整体完成度
 */
export function getOverallCompletionPercent(answers: Record<number, Score>): number {
  const answeredCount = Object.keys(answers).length
  return (answeredCount / questions.length) * 100
}

/**
 * 检查是否所有题目都已回答
 */
export function isAllAnswered(answers: Record<number, Score>): boolean {
  return Object.keys(answers).length === questions.length
}

/**
 * 获取雷达图数据格式
 */
export function getRadarChartData(
  myResults: SurveyResults,
  partnerResults?: SurveyResults
) {
  return sections.map((section) => ({
    section: section.name,
    sectionId: section.id,
    fullMark: section.maxScore,
    myScore: myResults.sectionScores[section.id] || 0,
    partnerScore: partnerResults?.sectionScores[section.id] || 0,
  }))
}
