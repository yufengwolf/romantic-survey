import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSurveyStore, useResultsStore, useConnectionStore, useHistoryStore, useAudioStore } from '@/store'

/** 需要清空的持久化键，与 store 里的 persist name 保持一致 */
const STORAGE_KEYS = [
  'survey-storage',
  'results-storage',
  'companion-history-storage',
  'audio-settings',
]

/**
 * 调试用「清空本机数据」入口。
 *
 * 只在 URL 带 ?debug=1 时显示，且放在画布左上角的极不显眼位置（小、半透明）。
 * 普通用户永远看不到；调试/自测时可一键清掉所有旧答题、历史、昵称数据，
 * 解决「旧数据清不掉、一直显示保存」的问题。
 */
export function DebugClearButton() {
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [done, setDone] = useState(false)

  const debug = new URLSearchParams(window.location.search).get('debug') === '1'
  if (!debug) return null

  const handleClear = () => {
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
    setConfirming(false)
    setDone(true)
    navigate('/', { replace: true })
    window.setTimeout(() => window.location.reload(), 300)
  }

  return (
    <div className="absolute top-1 left-1 z-[100]">
      {done ? (
        <span className="text-[9px] text-rose-400/70">已清空</span>
      ) : confirming ? (
        <div className="flex items-center gap-1 rounded bg-white/95 px-1.5 py-1 shadow border border-rose-200">
          <span className="text-[9px] text-rose-700">清空全部本机数据？</span>
          <button
            onClick={handleClear}
            className="text-[9px] px-1 rounded bg-rose-500 text-white leading-4"
          >
            确认
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="text-[9px] px-1 rounded bg-slate-100 text-slate-600 leading-4"
          >
            取消
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="text-[9px] text-rose-300/50 hover:text-rose-400 leading-4"
          title="调试：清空本机旧数据"
        >
          清数据
        </button>
      )}
    </div>
  )
}
