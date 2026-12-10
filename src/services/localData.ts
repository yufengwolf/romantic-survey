import {
  useSurveyStore,
  useResultsStore,
  useConnectionStore,
  useHistoryStore,
  useAudioStore,
} from '@/store'

/** 需要清空的持久化键，与 store 里的 persist name 保持一致 */
export const STORAGE_KEYS = [
  'survey-storage',
  'results-storage',
  'companion-history-storage',
  'audio-settings',
]

/**
 * 清空全部本机数据：localStorage 持久化键 + Zustand 内存态。
 * 与具体 UI 无关；调试入口（?debug=1）和首页「清空本机数据」共用同一套逻辑。
 */
export function clearAllLocalData() {
  STORAGE_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key)
    } catch {
      // 隐私模式下 localStorage 可能不可写，忽略
    }
  })
  // 同步清空内存态，避免未 reload 前残留
  useSurveyStore.getState().fullReset()
  useResultsStore.getState().reset()
  useConnectionStore.getState().reset()
  useHistoryStore.getState().clear()
  useAudioStore.getState().setPlaying(false)
}
