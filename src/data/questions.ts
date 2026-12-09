import type { Question, Section, SectionType, ScoreLabel } from '@/types'
import type { HealthRating, HealthRatingConfig } from '@/types'

// 五个维度定义
export const sections: Section[] = [
  {
    id: 'emotional_foundation',
    name: '情感基础',
    description: '评估你们之间的情感支持、表达安全感和相处质量',
    questionIds: [1, 2, 3, 4, 5],
    maxScore: 20,
  },
  {
    id: 'communication_quality',
    name: '沟通质量',
    description: '评估你们的日常沟通、冲突处理和倾听能力',
    questionIds: [6, 7, 8, 9, 10],
    maxScore: 20,
  },
  {
    id: 'value_alignment',
    name: '价值观协调',
    description: '评估你们在重要人生议题上的一致性和协调程度',
    questionIds: [11, 12, 13, 14, 15],
    maxScore: 20,
  },
  {
    id: 'trust_security',
    name: '信任与安全感',
    description: '评估你们关系中的信任程度、真实自我和安全感',
    questionIds: [16, 17, 18, 19, 20],
    maxScore: 20,
  },
  {
    id: 'growth_future',
    name: '成长与未来',
    description: '评估你们共同成长的意愿和对未来的规划期待',
    questionIds: [21, 22, 23, 24, 25],
    maxScore: 20,
  },
]

// 25道题目（用户提供的原版）
export const questions: Question[] = [
  // 第一部分：情感基础（1-5）
  {
    id: 1,
    section: 'emotional_foundation',
    text: '在压力大时，我们能相互支持而非相互指责',
  },
  {
    id: 2,
    section: 'emotional_foundation',
    text: '我的重要感受和需求，能够安全地向伴侣表达',
  },
  {
    id: 3,
    section: 'emotional_foundation',
    text: '伴侣了解我现阶段最重要的三个目标',
  },
  {
    id: 4,
    section: 'emotional_foundation',
    text: '我们平均每周有≥5小时专注的高质量相处时间',
  },
  {
    id: 5,
    section: 'emotional_foundation',
    text: '当我需要个人空间时，能得到对方的理解和尊重',
  },

  // 第二部分：沟通质量（6-10）
  {
    id: 6,
    section: 'communication_quality',
    text: '我们的分歧通常能在24小时内得到妥善处理',
  },
  {
    id: 7,
    section: 'communication_quality',
    text: '讨论严肃话题（财务、家庭等）时，我们能保持理性',
  },
  {
    id: 8,
    section: 'communication_quality',
    text: '我们不会反复为同一问题无休止争吵',
  },
  {
    id: 9,
    section: 'communication_quality',
    text: '对方认真倾听时，我能感受到真正的关注',
  },
  {
    id: 10,
    section: 'communication_quality',
    text: '我们至少有一个共同的兴趣或精神话题',
  },

  // 第三部分：价值观协调（11-15）
  {
    id: 11,
    section: 'value_alignment',
    text: '我们对未来2-3年的生活愿景基本一致',
  },
  {
    id: 12,
    section: 'value_alignment',
    text: '在消费和储蓄习惯上，我们能达成共识',
  },
  {
    id: 13,
    section: 'value_alignment',
    text: '家务和责任分担相对公平，很少因此积怨',
  },
  {
    id: 14,
    section: 'value_alignment',
    text: '我们尊重彼此与亲友的合理界限',
  },
  {
    id: 15,
    section: 'value_alignment',
    text: '在亲密需求上（情感与身体），我们的匹配度良好',
  },

  // 第四部分：信任与安全感（16-20）
  {
    id: 16,
    section: 'trust_security',
    text: '我相信伴侣在重要事情上会对我说实话',
  },
  {
    id: 17,
    section: 'trust_security',
    text: '当我们暂时分开时，我有基本的安全感',
  },
  {
    id: 18,
    section: 'trust_security',
    text: '在这段关系中，我能够做真实的自己',
  },
  {
    id: 19,
    section: 'trust_security',
    text: '我们的关系中，没有我不能触碰的"绝对禁区"',
  },
  {
    id: 20,
    section: 'trust_security',
    text: '犯错误时，我们能道歉并真正改进',
  },

  // 第五部分：成长与未来（21-25）
  {
    id: 21,
    section: 'growth_future',
    text: '这段关系让我成为了更好的人',
  },
  {
    id: 22,
    section: 'growth_future',
    text: '在职业发展上，我们更多是相互支持而非竞争',
  },
  {
    id: 23,
    section: 'growth_future',
    text: '我们能够一起尝试新事物，创造新鲜感',
  },
  {
    id: 24,
    section: 'growth_future',
    text: '我们对是否/如何养育子女的看法基本一致',
  },
  {
    id: 25,
    section: 'growth_future',
    text: '展望明年，我对我们的关系抱有积极期待',
  },
]

// 评分选项：展示 A-D，内部仍按 1-4 存储
export const scoreLabels: ScoreLabel[] = [
  { score: 4, letter: 'A', label: '非常符合', description: '总是如此' },
  { score: 3, letter: 'B', label: '比较符合', description: '经常如此' },
  { score: 2, letter: 'C', label: '一般', description: '有时如此' },
  { score: 1, letter: 'D', label: '很少', description: '几乎从不' },
]

// 健康度评级配置
export const healthRatingConfigs: Record<HealthRating, HealthRatingConfig> = {
  critical: {
    label: '需要优先照顾',
    description: '关系里有几件事已经影响到了彼此的感受，值得被优先照顾。先别急着评判对错，把最在意的一件事说清楚；如果很难开口，寻求专业咨询也是勇敢的选择。',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
  },
  warning: {
    label: '观察区',
    description: '关系基础存在但较脆弱。有1-2个维度存在明显短板，已影响到整体满意度。需要立即针对低分项制定改善计划，给予3个月密集修复期。',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
  },
  healthy: {
    label: '健康区',
    description: '关系基本面良好，具备持续发展的基础。存在可优化的方面，但核心联结稳固。建议每季度进行一次简易版检查，保持良性发展。',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
  },
  excellent: {
    label: '优质区',
    description: '你们的关系质量较高，表现出健康的互动模式和深厚的情感联结。重点是维持现状并预防"情感倦怠"，可设定更高阶的共同目标。',
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
    borderColor: 'border-violet-200',
  },
}

// 根据分数获取健康评级
export function getHealthRating(score: number): HealthRating {
  if (score <= 40) return 'critical'
  if (score <= 60) return 'warning'
  if (score <= 80) return 'healthy'
  return 'excellent'
}

// 根据题目ID获取所属维度
export function getSectionByQuestionId(questionId: number): Section | undefined {
  return sections.find((s) => s.questionIds.includes(questionId))
}

// 根据题目ID获取题目
export function getQuestionById(questionId: number): Question | undefined {
  return questions.find((q) => q.id === questionId)
}

// 获取维度名称
export const sectionNames: Record<SectionType, string> = {
  emotional_foundation: '情感基础',
  communication_quality: '沟通质量',
  value_alignment: '价值观协调',
  trust_security: '信任与安全感',
  growth_future: '成长与未来',
}
