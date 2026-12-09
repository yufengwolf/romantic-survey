import type { SectionType } from '@/types'

// 情侣关系类型 ID（12 类）——注释为展示名，文案以 relationshipType.ts 为准
export type RelationshipTypeId =
  | 'soulmate'      // 灵魂伴侣型
  | 'comrade'       // 同频战友型
  | 'twin_stars'    // 双星型
  | 'cozy'          // 恒温热恋型
  | 'real'          // 欢喜冤家型
  | 'exploring'     // 成长进行型
  | 'hardship'      // 逆风搭档型
  | 'rebuild'       // 升级改造型
  | 'reboot'        // 重新出发型
  | 'pretend_sleep' // 爱的时差型
  | 'unspoken'      // 闷声守护型
  | 'party'         // 快乐搭子型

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
