import type { SurveyResults, SectionType } from '@/types'
import type { RelationshipType, RelationshipTypeId } from './types'
import { sections } from '@/data/questions'
import { computeTelepathy } from './telepathy'

// 12 类关系类型配置。
// 文案原则（社交货币）：名字要能当「身份标签」认领，tagline 要能直接截图发朋友圈。
// 低分组一律用「积极叙事」而非「问题叙事」——没人晒「患难/工地」，但会晒「牌面一般，对面是你，还能打」。
export const RELATIONSHIP_TYPES: Record<RelationshipTypeId, RelationshipType> = {
  soulmate: {
    id: 'soulmate',
    name: '灵魂伴侣型',
    tagline: '全世界 70 亿人，偏偏和你一个频率',
    blurb: '高默契双向奔赴，酸到别人就对了',
  },
  comrade: {
    id: 'comrade',
    name: '同频战友型',
    tagline: '世界随便乱，我们永远站同一边',
    blurb: '关系扎实，默契还在升级路上',
  },
  twin_stars: {
    id: 'twin_stars',
    name: '双星型',
    tagline: '各自发光，也刚好照亮同一片天',
    blurb: '都很满意，但话还是要说开',
  },
  cozy: {
    id: 'cozy',
    name: '恒温热恋型',
    tagline: '心动降到 37 度，是不用查岗的踏实',
    blurb: '平淡但安心，懂彼此的沉默',
  },
  real: {
    id: 'real',
    name: '欢喜冤家型',
    tagline: '吵是真的，没想过退场也是真的',
    blurb: '真实又鲜活，吵完还是我们',
  },
  exploring: {
    id: 'exploring',
    name: '成长进行型',
    tagline: '第一次学爱人，我们允许彼此慢一点',
    blurb: '感受有温差，但都在往前走',
  },
  hardship: {
    id: 'hardship',
    name: '逆风搭档型',
    tagline: '牌面一般，但对面是你，这局就还能打',
    blurb: '日子有难度，好在我们是一队的',
  },
  rebuild: {
    id: 'rebuild',
    name: '升级改造型',
    tagline: '2.0 版本，更新日志由我们自己写',
    blurb: '边磨合边升级，还在施工但没停工',
  },
  reboot: {
    id: 'reboot',
    name: '重新出发型',
    tagline: '愿意一起做完这 25 题，就是最好的答案',
    blurb: '先谈感受，不急着谈对错',
  },
  pretend_sleep: {
    id: 'pretend_sleep',
    name: '爱的时差型',
    tagline: '我们都在爱，只是时刻表不一样',
    blurb: '分数有落差，先开口的人先赢',
  },
  unspoken: {
    id: 'unspoken',
    name: '闷声守护型',
    tagline: '不说，不代表不在意——我用行动在爱',
    blurb: '信任在线，话还得补上',
  },
  party: {
    id: 'party',
    name: '快乐搭子型',
    tagline: '和你在一起，快乐是默认设置',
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