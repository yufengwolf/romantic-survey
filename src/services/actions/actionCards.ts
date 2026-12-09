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

/** 共同短板 → 一起做的小事 */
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

/** 认知差异 → 聊开的开场白 */
const TALK: Record<SectionType, { title: string; script: string }> = {
  emotional_foundation: {
    title: '聊聊「被在乎」的样子',
    script: '我发现我们对「被在乎」的理解不太一样。想听你说说，什么样的时候你会觉得我是真的在乎你？',
  },
  communication_quality: {
    title: '给争执留一个暂停键',
    script: '我们吵架的时候，我想试个办法：谁先觉得说不下去了，就先说「我需要冷静十分钟」，十分钟后回来继续。你觉得行吗？',
  },
  value_alignment: {
    title: '问问对方在意的理由',
    script: '有件事我们的选择不一样，但我更想知道你为什么这么想。这周找个时间，我们各自说说理由，不急着说服对方。',
  },
  trust_security: {
    title: '说出一个没说过的担心',
    script: '这周想和你交换一件小事：我们各自说一个平时没讲出口的、关于我们关系的担心。说完不评判，只抱一下。',
  },
  growth_future: {
    title: '各自的未来清单',
    script: '我想知道你心里那个「以后」长什么样。这周我们各写三件想一起做的事，看看有没有重叠的部分。',
  },
}

/**
 * 从双人对比派生 1-2 张「本周任务卡」。
 * 原则：先补共同短板（一起做），再处理最大认知差（聊聊看）；都没有就给一张升温卡。
 * 每张卡都带一句可直接复制给 TA 的话，让测评落到行动，而不是停在分数。
 */
export function buildActionCards(comparison: ComparisonResults): ActionCard[] {
  const { myResults, partnerResults, sectionDifferences, discussionItems } = comparison
  const cards: ActionCard[] = []

  const bothLow = sections.filter(
    (s) => myResults.sectionScores[s.id] <= 10 && partnerResults.sectionScores[s.id] <= 10
  )
  const lowest = [...sections].sort(
    (a, b) =>
      myResults.sectionScores[a.id] +
      partnerResults.sectionScores[a.id] -
      (myResults.sectionScores[b.id] + partnerResults.sectionScores[b.id])
  )[0]
  const biggestGap = [...sections].sort(
    (a, b) => sectionDifferences[b.id] - sectionDifferences[a.id]
  )[0]

  // 1) 共同短板：一起补的一课
  const focus = bothLow[0] ?? lowest
  cards.push({
    id: `practice:${focus.id}`,
    tag: '一起补的一课',
    title: PRACTICE[focus.id].title,
    script: PRACTICE[focus.id].script,
    reason: bothLow.length > 0 ? `你们在「${focus.name}」都打了较低分` : `从「${focus.name}」开始，最容易看到变化`,
    sectionId: focus.id,
  })

  // 2) 认知差异：聊开一点点（有明显分差或分歧题时才出第二张）
  const hasGap =
    sectionDifferences[biggestGap.id] >= 5 || discussionItems.length > 0
  if (hasGap && biggestGap.id !== focus.id) {
    cards.push({
      id: `talk:${biggestGap.id}`,
      tag: '聊开一点点',
      title: TALK[biggestGap.id].title,
      script: TALK[biggestGap.id].script,
      reason: `「${biggestGap.name}」是你们感受差得最多的地方`,
      sectionId: biggestGap.id,
    })
  }

  return cards
}
