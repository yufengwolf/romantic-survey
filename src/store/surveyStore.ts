import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Score } from '@/types'

interface SurveyState {
  participant: 'A' | 'B' | null
  currentIndex: number
  answers: Record<number, Score>
  isCompleted: boolean
  /** persist hydration 是否完成（供 UI 等待再渲染） */
  _hasHydrated: boolean
}

interface SurveyActions {
  setParticipant: (p: 'A' | 'B') => void
  setAnswer: (questionId: number, score: Score) => void
  nextQuestion: () => void
  prevQuestion: () => void
  goToQuestion: (index: number) => void
  complete: () => void
  reset: () => void
  fullReset: () => void
}

type SurveyStore = SurveyState & SurveyActions

const initialState: SurveyState = {
  participant: null,
  currentIndex: 0,
  answers: {},
  isCompleted: false,
  _hasHydrated: false,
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
      // 只持久化业务字段，hydration 标志位不存
      partialize: (state) => ({
        participant: state.participant,
        currentIndex: state.currentIndex,
        answers: state.answers,
        isCompleted: state.isCompleted,
      }),
      onRehydrateStorage: () => (state) => {
        // localStorage 数据灌入完成后再置 true
        state && useSurveyStore.setState({ _hasHydrated: true })
      },
    }
  )
)
