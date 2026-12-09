import type { SurveyResults, SectionType } from '@/types'
import type { Highlight } from './types'
import { questions, sections, sectionNames, getSectionByQuestionId } from '@/data/questions'

/**
 * 高光时刻选取：
 * 1. 主选：双方都答 4 分的题，按所属维度合计分降序（维度多样性：同维度只取1条）
 * 2. 回退1：不足时补双方都 >=3 分的题
 * 3. 回退2：仍不足时取完全一致且合计 >=5 的题
 * 4. 兜底：按差异最小维度生成共识条目
 */
export function computeHighlights(
  a: SurveyResults,
  b: SurveyResults,
  max = 3
): Highlight[] {
  const combinedOf = (sectionId: SectionType) =>
    a.sectionScores[sectionId] + b.sectionScores[sectionId]

  // 按「维度合计分降序 → 题目ID升序」遍历，保证确定性且维度多样性优先
  const orderedQuestions = [...questions].sort((q1, q2) => {
    const s1 = getSectionByQuestionId(q1.id)
    const s2 = getSectionByQuestionId(q2.id)
    const diff = s2 ? combinedOf(s2.id) - (s1 ? combinedOf(s1.id) : 0) : 0
    return diff !== 0 ? diff : q1.id - q2.id
  })

  const result: Highlight[] = []
  const usedSections = new Set<SectionType>()

  const tryPick = (
    match: (sa: number, sb: number) => boolean,
    kind: Highlight['kind']
  ) => {
    for (const q of orderedQuestions) {
      if (result.length >= max) return
      const sa = a.answers[q.id]
      const sb = b.answers[q.id]
      if (!sa || !sb || !match(sa, sb)) continue
      const section = getSectionByQuestionId(q.id)
      if (!section || usedSections.has(section.id)) continue
      usedSections.add(section.id)
      result.push({
        questionId: q.id,
        questionText: q.text,
        sectionName: sectionNames[section.id],
        sectionId: section.id,
        kind,
      })
    }
  }

  tryPick((sa, sb) => sa === 4 && sb === 4, 'double4')
  tryPick((sa, sb) => sa >= 3 && sb >= 3, 'double3')
  tryPick((sa, sb) => sa === sb && sa + sb >= 5, 'exact')

  if (result.length === 0) {
    // 兜底：逐题分差之和最小的维度
    const diffOf = (sectionId: SectionType) =>
      sections
        .find((s) => s.id === sectionId)!
        .questionIds.reduce(
          (sum, qId) => sum + Math.abs((a.answers[qId] ?? 0) - (b.answers[qId] ?? 0)),
          0
        )
    const minDiffSection = sections.reduce((p, c) =>
      diffOf(c.id) < diffOf(p.id) ? c : p
    )
    result.push({
      questionId: 0,
      questionText: `在「${minDiffSection.name}」上，你们的看法几乎完全一致`,
      sectionName: minDiffSection.name,
      sectionId: minDiffSection.id,
      kind: 'consensus',
    })
  }

  return result
}
