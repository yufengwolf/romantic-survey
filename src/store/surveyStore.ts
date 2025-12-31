import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Score } from '@/types'

interface SurveyState {
  // 当前参与者 A 或 B
  participant: 'A' | 'B' | null
  // 当前题目索引
  currentIndex: number
  // 答案记录 (questionId -> score)
  answers: Record<number, Score>
  // 是否已完成
  isCompleted: boolean
}

interface SurveyActions {
  // 设置当前参与者
  setParticipant: (p: 'A' | 'B') => void
  // 设置答案
  setAnswer: (questionId: number, score: Score) => void
  // 下一题
  nextQuestion: () => void
  // 上一题
  prevQuestion: () => void
  // 跳转到指定题目
  goToQuestion: (index: number) => void
  // 标记完成
  complete: () => void
  // 重置当前参与者的答题
  reset: () => void
  // 完全重置（两人都重置）
  fullReset: () => void
}

type SurveyStore = SurveyState & SurveyActions

const initialState: SurveyState = {
  participant: null,
  currentIndex: 0,
  answers: {},
  isCompleted: false,
}

export const useSurveyStore = create<SurveyStore>()(
  persist(
    (set) => ({
      ...initialState,

      setParticipant: (p) => set({ participant: p }),

      setAnswer: (questionId, score) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: score },
        })),

      nextQuestion: () =>
        set((state) => ({
          currentIndex: Math.min(state.currentIndex + 1, 24),
        })),

      prevQuestion: () =>
        set((state) => ({
          currentIndex: Math.max(state.currentIndex - 1, 0),
        })),

      goToQuestion: (index) =>
        set({
          currentIndex: Math.max(0, Math.min(index, 24)),
        }),

      complete: () => set({ isCompleted: true }),

      reset: () =>
        set({
          currentIndex: 0,
          answers: {},
          isCompleted: false,
        }),

      fullReset: () => set(initialState),
    }),
    {
      name: 'survey-storage',
      partialize: (state) => ({
        participant: state.participant,
        currentIndex: state.currentIndex,
        answers: state.answers,
        isCompleted: state.isCompleted,
      }),
    }
  )
)
