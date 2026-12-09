// 五个维度分类
export type SectionType =
  | 'emotional_foundation'    // 情感基础
  | 'communication_quality'   // 沟通质量
  | 'value_alignment'         // 价值观协调
  | 'trust_security'          // 信任与安全感
  | 'growth_future'           // 成长与未来

// 单个题目
export interface Question {
  id: number
  section: SectionType
  text: string
}

// 维度信息
export interface Section {
  id: SectionType
  name: string
  description: string
  questionIds: number[]
  maxScore: number
}

// 评分选项
export type Score = 1 | 2 | 3 | 4

// 答案
export interface Answer {
  questionId: number
  score: Score
}

// 评分说明
export interface ScoreLabel {
  score: Score
  /** 展示用字母：A=4 分，B=3 分，C=2 分，D=1 分 */
  letter: string
  label: string
  description: string
}

// 问卷状态
export interface SurveyState {
  currentQuestionIndex: number
  answers: Record<number, Score>
  isCompleted: boolean
  participant: 'A' | 'B' | null
}
