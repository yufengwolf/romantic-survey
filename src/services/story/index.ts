import type { ComparisonResults } from '@/types'
import type { SectionType } from '@/types'
import type { StoryBundle } from './types'
import { sections } from '@/data/questions'
import { computeTelepathy } from './telepathy'
import { computeRelationshipType } from './relationshipType'
import { computeHighlights } from './highlights'

export * from './types'
export { TELEPATHY_TIERS, computeTelepathy } from './telepathy'
export { RELATIONSHIP_TYPES, computeRelationshipType } from './relationshipType'
export { computeHighlights } from './highlights'
export { buildShareText } from './shareText'
export {
  SHARE_BRAND,
  currentSiteUrl,
  siteUrl,
  qrTarget,
} from './branding'
export type { ShareBranding } from './branding'

/**
 * 结果页故事包唯一入口：从现有对比结果派生展示层数据（纯函数，不改评分逻辑）
 */
export function buildStory(
  comparison: ComparisonResults,
  names: { a: string; b: string }
): StoryBundle {
  const { myResults, partnerResults } = comparison
  const now = new Date()
  const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`

  const combinedSectionScores = {} as Record<SectionType, number>
  for (const s of sections) {
    combinedSectionScores[s.id] =
      myResults.sectionScores[s.id] + partnerResults.sectionScores[s.id]
  }

  return {
    type: computeRelationshipType(myResults, partnerResults),
    telepathy: computeTelepathy(myResults, partnerResults),
    highlights: computeHighlights(myResults, partnerResults),
    date,
    names,
    combinedSectionScores,
    sectionScoresA: myResults.sectionScores,
    sectionScoresB: partnerResults.sectionScores,
  }
}
