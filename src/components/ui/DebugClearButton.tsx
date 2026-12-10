import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAllLocalData } from '@/services/localData'

/**
 * 调试用「清空本机数据」入口。
 *
 * 只在 URL 带 ?debug=1 时显示，且放在画布左上角的极不显眼位置（小、半透明）。
 * 普通用户用首页的「清空本机数据」按钮；这里是调试/自测的快捷入口。
 * 两者共用 clearAllLocalData。
 */
export function DebugClearButton() {
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [done, setDone] = useState(false)

  const debug = new URLSearchParams(window.location.search).get('debug') === '1'
  if (!debug) return null

  const handleClear = () => {
    clearAllLocalData()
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
