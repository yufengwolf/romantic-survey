import type { SectionType } from '@/types'

// 情侣关系类型 ID（12 类）——注释为展示名，文案以 relationshipType.ts 为准
export type RelationshipTypeId =
  | 'soulmate'      // 灵魂共振
  | 'comrade'       // 神仙队友
  | 'twin_stars'    // 双星同辉
  | 'cozy'          // 恒温热恋
  | 'real'          // 欢喜冤家
  | 'exploring'     // 一起长大
  | 'hardship'      // 逆风同舟
  | 'rebuild'       // 关系 2.0
  | 'reboot'        // 重启心动
  | 'pretend_sleep' // 时差恋人
  | 'unspoken'      // 沉默守护者
  | 'party'         // 快乐搭子

// 关系类型配置
export interface RelationshipType {
  id: RelationshipTypeId
  name: string      // 如「战友型」
  tagline: string   // 传播金句
  blurb: string     // 海报第二行短句（~20字）
}

// 默契指数结果
export interface TelepathyResult {
  percent: number          // 0-100
  levelLabel: string       // 档位标签
  diffSum: number          // 逐题分差绝对值之和
  perQuestionDiff: number[] // 每题 |diff|，按 questionId 1..25 排列
}

// 高光时刻条目
export interface Highlight {
  questionId: number
  questionText: string
  sectionName: string
  sectionId: SectionType
  kind: 'double4' | 'double3' | 'exact' | 'consensus'
}

// 结果页故事包（展示层派生数据的聚合）
export interface StoryBundle {
  type: RelationshipType
  telepathy: TelepathyResult
  highlights: Highlight[]
  date: string             // 展示用日期，如 2026.12.08
  names: { a: string; b: string }
  // 五维双方合计分（10-40），用于海报星级/维条
  combinedSectionScores: Record<SectionType, number>
  // 双方各维度分（5-20），用于海报雷达图
  sectionScoresA: Record<SectionType, number>
  sectionScoresB: Record<SectionType, number>
}
