import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { HistorySnapshot, SurveyResults } from '@/types'
import { buildSnapshot } from '@/services/history'

/** 最多保留 12 次测评快照，够看趋势又不会撑爆 localStorage */
const MAX_SNAPSHOTS = 12

interface HistoryState {
  snapshots: HistorySnapshot[]
}

interface HistoryActions {
  /**
   * 双人结果齐全时记录一次。
   * 同一份答案（指纹相同）只更新昵称、不新增快照，避免重进结果页产生重复记录。
   * @returns 当前快照 id，供行动卡勾选使用
   */
  recordSnapshot: (
    names: { a: string; b: string },
    resultsA: SurveyResults,
    resultsB: SurveyResults
  ) => string
  toggleAction: (snapshotId: string, actionId: string) => void
  clear: () => void
}

type HistoryStore = HistoryState & HistoryActions

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      snapshots: [],

      recordSnapshot: (names, resultsA, resultsB) => {
        const incoming = buildSnapshot(names, resultsA, resultsB)
        const { snapshots } = get()
        const latest = snapshots[snapshots.length - 1]

        if (latest && latest.id === incoming.id) {
          // 同一份结果：只同步昵称，保留已有的行动卡完成状态
          set({
            snapshots: [
              ...snapshots.slice(0, -1),
              { ...latest, names: incoming.names },
            ],
          })
          return latest.id
        }

        const next = [...snapshots, incoming].slice(-MAX_SNAPSHOTS)
        set({ snapshots: next })
        return incoming.id
      },

      toggleAction: (snapshotId, actionId) =>
        set((state) => ({
          snapshots: state.snapshots.map((s) =>
            s.id === snapshotId
              ? {
                  ...s,
                  actionDone: {
                    ...s.actionDone,
                    [actionId]: !s.actionDone[actionId],
                  },
                }
              : s
          ),
        })),

      clear: () => set({ snapshots: [] }),
    }),
    {
      // 独立 key：resultsStore.reset() 不会清掉历史，重测才能做对比
      name: 'companion-history-storage',
      partialize: (state) => ({ snapshots: state.snapshots }),
    }
  )
)
