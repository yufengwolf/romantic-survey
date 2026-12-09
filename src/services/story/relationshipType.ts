import type { SurveyResults, SectionType } from '@/types'
import type { RelationshipType, RelationshipTypeId } from './types'
import { sections } from '@/data/questions'
import { computeTelepathy } from './telepathy'

// 12 类关系类型配置
export const RELATIONSHIP_TYPES: Record<RelationshipTypeId, RelationshipType> = {
  soulmate: {
    id: 'soulmate',
    name: '灵魂伴侣型',
    tagline: '70亿人里，我们的脑电波刚好同频',
    blurb: '高分且高默契，罕见的双向奔赴',
  },
  comrade: {
    id: 'comrade',
    name: '战友型',
    tagline: '世界可以无理取闹，我们俩永远站同一边',
    blurb: '关系扎实，默契还在升级路上',
  },
  twin_stars: {
    id: 'twin_stars',
    name: '双星型',
    tagline: '各自发光，也刚好在同一片天空',
    blurb: '都很满意，但别猜了，开口说',
  },
  cozy: {
    id: 'cozy',
    name: '舒适区型',
    tagline: '心动降温到37度，是不用查岗的温度',
    blurb: '平淡但安心，懂彼此的沉默',
  },
  real: {
    id: 'real',
    name: '真实夫妻型',
    tagline: '吵是真的，爱也是真的，就是还没学会怎么好好相处',
    blurb: '中位数情侣，问题都在明面上',
  },
  exploring: {
    id: 'exploring',
    name: '磨合探索型',
    tagline: '第一次学爱人，我们允许彼此慢一点',
    blurb: '感受有温差，先别急着下结论',
  },
  hardship: {
    id: 'hardship',
    name: '患难搭档型',
    tagline: '牌面不算好，但对面坐的是你，就还能打',
    blurb: '日子有难度，亏得我们心还在一起',
  },
  rebuild: {
    id: 'rebuild',
    name: '工地型',
    tagline: '关系正在翻新，图纸在我们自己手里',
    blurb: '问题不少，但还愿意一起施工',
  },
  reboot: {
    id: 'reboot',
    name: '重启型',
    tagline: '数据有点难看，但愿意一起做完这套题，就没打算放弃',
    blurb: '先谈感受，再谈对错',
  },
  pretend_sleep: {
    id: 'pretend_sleep',
    name: '一个装睡型',
    tagline: '一个清醒地做梦，一个懂事地装睡——醒着的那个，先开口吧',
    blurb: '你们的分数差距，比想象中大',
  },
  unspoken: {
    id: 'unspoken',
    name: '闷声守护型',
    tagline: '我们比想象中信任彼此，比语言里更爱对方',
    blurb: '信任在线，沟通欠费',
  },
  party: {
    id: 'party',
    name: '快乐搭子型',
    tagline: '是彼此的「+1」，这周先玩哪个？',
    blurb: '五维均衡，玩到一起是超能力',
  },
}

// 类型映射决策树（按序，首个命中即返回；边界统一用 >=，保证任意输入恰好落入一类）
export function computeRelationshipType(
  a: SurveyResults,
  b: SurveyResults
): RelationshipType {
  const avg = (a.totalScore + b.totalScore) / 2
  const totalDiff = Math.abs(a.totalScore - b.totalScore)
  const telepathy = computeTelepathy(a, b).percent

  // 双方合计最高/最低维度（并列时按 sections 数组顺序取第一个，保证确定性）
  const combined = sections.map((s) => ({
    id: s.id as SectionType,
    sum: a.sectionScores[s.id] + b.sectionScores[s.id],
  }))
  const topSection = combined.reduce((p, c) => (c.sum > p.sum ? c : p)).id
  const bottomSection = combined.reduce((p, c) => (c.sum < p.sum ? c : p)).id
  const maxSecDiff = Math.max(
    ...sections.map(
      (s) => Math.abs(a.sectionScores[s.id] - b.sectionScores[s.id])
    )
  )

  // R1: 一方明显更投入
  if (totalDiff >= 20) return RELATIONSHIP_TYPES.pretend_sleep
  // R2: 信任高但沟通垫底的彩蛋组合
  if (topSection === 'trust_security' && bottomSection === 'communication_quality')
    return RELATIONSHIP_TYPES.unspoken
  // R3: 五维均衡且成长维度领先
  if (topSection === 'growth_future' && maxSecDiff <= 4 && avg >= 50)
    return RELATIONSHIP_TYPES.party

  // R4: 关系质量 × 默契度 二维矩阵
  const avgTier = avg >= 70 ? 'S' : avg >= 45 ? 'M' : 'L'
  const tpTier = telepathy >= 75 ? 'high' : telepathy >= 55 ? 'mid' : 'low'

  const matrix: Record<string, RelationshipTypeId> = {
    'S-high': 'soulmate',
    'S-mid': 'comrade',
    'S-low': 'twin_stars',
    'M-high': 'cozy',
    'M-mid': 'real',
    'M-low': 'exploring',
    'L-high': 'hardship',
    'L-mid': 'rebuild',
    'L-low': 'reboot',
  }
  return RELATIONSHIP_TYPES[matrix[`${avgTier}-${tpTier}`]]
}
