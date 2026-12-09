import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSurveyStore, useResultsStore } from '@/store'

export default function LocalModePage() {
  const navigate = useNavigate()
  const { setParticipant, reset, fullReset } = useSurveyStore()
  const resultsReset = useResultsStore((s) => s.reset)
  const resultsA = useResultsStore((s) => s.resultsA)
  const resultsB = useResultsStore((s) => s.resultsB)
  const names = useResultsStore((s) => s.names)

  // 谁先答都可以：清空后由所选身份开始
  const handleStartFirst = (who: 'A' | 'B') => {
    fullReset()
    resultsReset()
    setParticipant(who)
    navigate('/survey')
  }

  const handleStartSecond = (who: 'A' | 'B') => {
    reset()
    setParticipant(who)
    navigate('/survey')
  }

  const handleRestart = () => {
    fullReset()
    resultsReset()
  }

  // 状态判定：0 人都没答 / 'A'|'B' 已完成一方
  const doneWho = resultsA ? 'A' : resultsB ? 'B' : null
  const secondWho: 'A' | 'B' = doneWho === 'A' ? 'B' : 'A'
  const labelOf = (who: 'A' | 'B') => (who === 'A' ? names.a : names.b)

  return (
    <div className="h-[100dvh] overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex flex-col justify-center px-6">
      <div className="w-full max-w-sm mx-auto">
        <button
          onClick={() => navigate('/mode')}
          className="flex items-center gap-1 text-sm text-rose-400 mb-6 min-h-[44px]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          换个方式
        </button>

        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl font-bold text-rose-950 mb-1">本地同屏模式</h1>
          <p className="text-sm text-rose-400">两人轮流用这台手机答题</p>
        </motion.div>

        {/* 三步流程：横向紧凑 */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/85 backdrop-blur-sm border border-rose-100 rounded-2xl p-4 mb-8"
        >
          <div className="flex items-center justify-between">
            {[
              { n: 1, t: '先答一位', s: '25 题' },
              { n: 2, t: '交给 TA', s: '独立答' },
              { n: 3, t: '看结果', s: '自动对比' },
            ].map((step, i) => (
              <div key={step.n} className="flex items-center flex-1 last:flex-none">
                <div className="text-center">
                  <div className="mx-auto w-9 h-9 rounded-full bg-rose-100 text-rose-600 font-semibold flex items-center justify-center text-sm">
                    {step.n}
                  </div>
                  <div className="text-xs font-medium text-rose-950 mt-1.5">{step.t}</div>
                  <div className="text-[10px] text-rose-400">{step.s}</div>
                </div>
                {i < 2 && <div className="flex-1 h-px bg-rose-200 mx-2 -mt-4" />}
              </div>
            ))}
          </div>
        </motion.div>

        {/* 操作区 */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          {!doneWho ? (
            // 谁先答都可以
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleStartFirst('A')}
                className="h-14 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-400 text-white font-semibold shadow-lg shadow-rose-200"
              >
                {labelOf('A')} 先答
              </button>
              <button
                onClick={() => handleStartFirst('B')}
                className="h-14 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-400 text-white font-semibold shadow-lg shadow-sky-200"
              >
                {labelOf('B')} 先答
              </button>
              <p className="col-span-2 text-center text-xs text-rose-400">
                谁先拿手机都可以，另一位接着答
              </p>
            </div>
          ) : (
            <>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-center text-sm text-emerald-700">
                ✓ {labelOf(doneWho)} 已完成 · 请把手机交给 {labelOf(secondWho)}
              </div>
              <button
                onClick={() => handleStartSecond(secondWho)}
                className={`w-full h-14 rounded-2xl text-white text-lg font-semibold shadow-lg ${
                  secondWho === 'A'
                    ? 'bg-gradient-to-r from-rose-400 to-pink-400 shadow-rose-200'
                    : 'bg-gradient-to-r from-sky-400 to-indigo-400 shadow-sky-200'
                }`}
              >
                {labelOf(secondWho)} 开始答题
              </button>
              <button
                onClick={handleRestart}
                className="w-full text-center text-sm text-rose-400 min-h-[44px]"
              >
                重新开始（两人都重来）
              </button>
            </>
          )}
        </motion.div>

        <p className="text-center text-xs text-rose-300 mt-8">
          答题时别看对方的屏幕哦
        </p>
      </div>
    </div>
  )
}
