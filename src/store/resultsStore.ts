import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SurveyResults, ComparisonResults } from '@/types'
import { calculateComparison } from '@/services/survey/ScoreCalculator'

interface ResultsState {
  // A 的结果
  resultsA: SurveyResults | null
  // B 的结果
  resultsB: SurveyResults | null
}

interface ResultsActions {
  setResultsA: (results: SurveyResults) => void
  setResultsB: (results: SurveyResults) => void
  getComparison: () => ComparisonResults | null
  hasAllResults: () => boolean
  reset: () => void
}

type ResultsStore = ResultsState & ResultsActions

const initialState: ResultsState = {
  resultsA: null,
  resultsB: null,
}

export const useResultsStore = create<ResultsStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setResultsA: (results) => set({ resultsA: results }),

      setResultsB: (results) => set({ resultsB: results }),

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
      }),
    }
  )
)
