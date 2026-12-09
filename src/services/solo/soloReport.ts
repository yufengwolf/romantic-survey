import type { SectionType, SurveyResults } from '@/types'
import { sections } from '@/data/questions'

export type SoloDimensionTier = '发光项' | '稳定项' | '可升温' | '可补一课'

export interface SoloDimension {
  id: SectionType
  name: string
  score: number
  max: number
  tier: SoloDimensionTier
}

export interface SoloReport {
  style: {
    name: string
    tagline: string
    blurb: string
  }
  totalScore: number
  topSectionId: SectionType
  bottomSectionId: SectionType
  topSectionName: string
  bottomSectionName: string
  superpower: string
  needFromPartner: string
  growthLesson: string
  dimensions: SoloDimension[]
  invitationLine: string
}

const STYLES: Record<SectionType, { name: string; tagline: string; blurb: string }> = {
  emotional_foundation: {
    name: '安全感筑造师',
    tagline: '爱要说出来，更要让人感觉到',
    blurb: '我把认真放在细节里',
  },
  communication_quality: {
    name: '把话说亮的人',
    tagline: '再难的话题，我都愿意先开口',
    blurb: '我不怕沟通，只怕冷处理',
  },
  value_alignment: {
    name: '认真算未来的人',
    tagline: '我在意我们是不是往同一个方向走',
    blurb: '爱对我而言，是共同计划',
  },
  trust_security: {
    name: '稳稳守着你的人',
    tagline: '我不查岗，但我希望你别消失',
    blurb: '我给的爱很稳，不轻易动摇',
  },
  growth_future: {
    name: '一起往前走的人',
    tagline: '我总觉得关系要一起长大',
    blurb: '我最兴奋的是我们的以后',
  },
}

const SUPERPOWERS: Record<SectionType, string> = {
  emotional_foundation: '你难过的时候，我通常是第一个发现的人。',
  communication_quality: '再尴尬的话题，我也愿意先把它摊开说。',
  value_alignment: '我说过的未来，通常会认真记住并计划着。',
  trust_security: '我给的爱很稳，不会用试探消耗你。',
  growth_future: '我总在想，我们还能一起去哪里。',
}

const NEEDS: Record<SectionType, string> = {
  emotional_foundation: '忙碌时给我一句「我在」，比长篇安慰更有用。',
  communication_quality: '有情绪时先听我说完，别急着讲道理。',
  value_alignment: '做决定前，先问我真正在意的是什么。',
  trust_security: '我想确认的不是行踪，而是你心里还有我。',
  growth_future: '偶尔和我聊聊以后，我会安心很多。',
}

const LESSONS: Record<SectionType, string> = {
  emotional_foundation: '把关心说出口，别只放在心里',
  communication_quality: '给情绪留一个出口，再谈对错',
  value_alignment: '把各自在意的未来摊开来讲',
  trust_security: '用稳定的回应代替反复确认',
  growth_future: '一起定一件值得期待的小事',
}

function tierOf(score: number): SoloDimensionTier {
  if (score >= 17) return '发光项'
  if (score >= 13) return '稳定项'
  if (score >= 9) return '可升温'
  return '可补一课'
}

/**
 * 单人关系画像：只用一方的 25 题答案，不伪造双人默契。
 * 目的：让答完的人先拿到属于自己的结论，才有动机邀请对方。
 */
export function buildSoloReport(results: SurveyResults): SoloReport {
  const ranked = [...sections].sort(
    (a, b) =>
      results.sectionScores[b.id] - results.sectionScores[a.id] ||
      sections.indexOf(a) - sections.indexOf(b)
  )
  const top = ranked[0]
  const bottom = ranked[ranked.length - 1]
  const allStrong = results.sectionScores[bottom.id] >= 17

  return {
    style: STYLES[top.id],
    totalScore: results.totalScore,
    topSectionId: top.id,
    bottomSectionId: bottom.id,
    topSectionName: top.name,
    bottomSectionName: bottom.name,
    superpower: SUPERPOWERS[top.id],
    needFromPartner: allStrong
      ? '五个维度都在线，我最想被懂得的是：你也在认真经营。'
      : NEEDS[bottom.id],
    growthLesson: allStrong
      ? '把已经做得好的事，继续说给对方听'
      : LESSONS[bottom.id],
    dimensions: sections.map((s) => ({
      id: s.id,
      name: s.name,
      score: results.sectionScores[s.id],
      max: s.maxScore,
      tier: tierOf(results.sectionScores[s.id]),
    })),
    invitationLine: `我是「${STYLES[top.id].name}」。想知道我们合起来是哪种？让 TA 也来答。`,
  }
}
