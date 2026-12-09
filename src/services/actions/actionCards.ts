import type { ComparisonResults, SectionType } from '@/types'
import { sections } from '@/data/questions'

export interface ActionCard {
  /** 稳定 id，用于按快照记录完成状态 */
  id: string
  tag: string
  title: string
  /** 可直接复制发给 TA 的话术 */
  script: string
  /** 为什么派这张卡 */
  reason: string
  sectionId: SectionType
}

/** 共同短板 → 一起做的小事（一张卡聚焦一件事，文案才不会挤成一团） */
const PRACTICE: Record<SectionType, { title: string; script: string }> = {
  emotional_foundation: {
    title: '每天一句「我在」',
    script: '这周我们试试：再忙也发一句「我在」，不用长篇大论。我想让你知道，你在我心里一直有位置。',
  },
  communication_quality: {
    title: '把「你总是」换成「我感到」',
    script: '这周我想改一个说话方式：着急的时候先说「我感到…」，不先说「你总是…」。你愿意和我一起试吗？',
  },
  value_alignment: {
    title: '交换三件最在意的事',
    script: '找个不赶时间的时候，我们各写三件最在意的事交换看。不是要达成一致，只是想知道对方为什么这么想。',
  },
  trust_security: {
    title: '说清安心的最小动作',
    script: '我想这周告诉你：我需要的不是报备行踪，而是一句「我想你」或者一个及时的回应。这样我会安心很多。',
  },
  growth_future: {
    title: '定一件下个月的小事',
    script: '这周我们一起定一件下个月要做的小事吧，不用多大——想和你有个值得期待的约定。',
  },
}

/**
 * 只派 1 张「本周任务卡」：聚焦一件可立刻做的小事。
 * 原则：先补共同短板（一起做）；没有明显短板就挑最低维，从最容易看到变化的地方开始。
 * 每张卡都带一句可直接复制给 TA 的话，让测评落到行动，而不是停在分数。
 * （认知差异的「聊开」已由结果页「认知差异」页承载，不再重复出第二张卡。）
 */
export function buildActionCards(comparison: ComparisonResults): ActionCard[] {
  const { myResults, partnerResults } = comparison

  const bothLow = sections.filter(
    (s) => myResults.sectionScores[s.id] <= 10 && partnerResults.sectionScores[s.id] <= 10
  )
  const lowest = [...sections].sort(
    (a, b) =>
      myResults.sectionScores[a.id] +
      partnerResults.sectionScores[a.id] -
      (myResults.sectionScores[b.id] + partnerResults.sectionScores[b.id])
  )[0]

  const focus = bothLow[0] ?? lowest
  return [
    {
      id: `practice:${focus.id}`,
      tag: '一起补的一课',
      title: PRACTICE[focus.id].title,
      script: PRACTICE[focus.id].script,
      reason: bothLow.length > 0 ? `你们在「${focus.name}」都打了较低分` : `从「${focus.name}」开始，最容易看到变化`,
      sectionId: focus.id,
    },
  ]
}
