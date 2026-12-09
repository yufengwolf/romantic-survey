import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SurveyResults, ComparisonResults } from '@/types'
import { calculateComparison } from '@/services/survey/ScoreCalculator'

// 海报/页面主题
export type PosterThemeId = 'cream' | 'starry'

interface ResultsState {
  // A 的结果
  resultsA: SurveyResults | null
  // B 的结果
  resultsB: SurveyResults | null
  // 双方昵称（结果页就地填写）
  names: { a: string; b: string }
  // 当前主题
  theme: PosterThemeId
}

interface ResultsActions {
  setResultsA: (results: SurveyResults) => void
  setResultsB: (results: SurveyResults) => void
  setNames: (names: { a: string; b: string }) => void
  setTheme: (theme: PosterThemeId) => void
  getComparison: () => ComparisonResults | null
  hasAllResults: () => boolean
  reset: () => void
}

type ResultsStore = ResultsState & ResultsActions

const initialState: ResultsState = {
  resultsA: null,
  resultsB: null,
  names: { a: '男生', b: '女生' },
  theme: 'cream',
}

export const useResultsStore = create<ResultsStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setResultsA: (results) => set({ resultsA: results }),

      setResultsB: (results) => set({ resultsB: results }),

      setNames: (names) => set({ names }),

      setTheme: (theme) => set({ theme }),

      getComparison: () => {
        const { resultsA, resultsB } = get()
        if (!resultsA || !resultsB) return null
        return calculateComparison(resultsA, resultsB)
      },

      hasAllResults: () => {
        const { resultsA, resultsB } = get()
        return resultsA !== null && resultsB !== null
      },

      reset: () => set(initialState),
    }),
    {
      name: 'results-storage',
      partialize: (state) => ({
        resultsA: state.resultsA,
        resultsB: state.resultsB,
        names: state.names,
        theme: state.theme,
      }),
    }
  )
)
