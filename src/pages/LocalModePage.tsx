import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui'
import { useSurveyStore, useResultsStore } from '@/store'

export default function LocalModePage() {
  const navigate = useNavigate()
  const { setParticipant, reset, fullReset } = useSurveyStore()
  const resultsReset = useResultsStore((s) => s.reset)
  const resultsA = useResultsStore((s) => s.resultsA)

  const handleStartA = () => {
    fullReset()
    resultsReset()
    setParticipant('A')
    navigate('/survey')
  }

  const handleStartB = () => {
    reset()
    setParticipant('B')
    navigate('/survey')
  }

  const handleRestart = () => {
    fullReset()
    resultsReset()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* 返回按钮 */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate('/mode')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-8"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回选择
        </motion.button>

        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
            本地同屏模式
          </h1>
          <p className="text-slate-600">
            两人轮流使用同一设备答题
          </p>
        </motion.div>

        {/* 流程说明 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl border border-slate-200 p-6 mb-8"
        >
          <h2 className="font-semibold text-slate-800 mb-4">答题流程</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-medium shrink-0">
                1
              </div>
              <div>
                <div className="font-medium text-slate-700">第一位（A）先答题</div>
                <div className="text-sm text-slate-500">完成全部25题后，设备交给对方</div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-medium shrink-0">
                2
              </div>
              <div>
                <div className="font-medium text-slate-700">第二位（B）答题</div>
                <div className="text-sm text-slate-500">接过设备后独立完成答题</div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-medium shrink-0">
                3
              </div>
              <div>
                <div className="font-medium text-slate-700">查看对比结果</div>
                <div className="text-sm text-slate-500">系统自动分析并展示双方答案差异</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 开始按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          {!resultsA ? (
            // A 还没有完成
            <Button size="lg" fullWidth onClick={handleStartA}>
              A 开始答题
            </Button>
          ) : (
            // A 已完成，等待 B
            <>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                <div className="text-emerald-600 font-medium mb-1">
                  ✓ A 已完成答题
                </div>
                <p className="text-sm text-emerald-700">
                  请将设备交给 B，让 B 独立完成答题
                </p>
              </div>
              <Button size="lg" fullWidth onClick={handleStartB}>
                B 开始答题
              </Button>
              <Button
                size="lg"
                fullWidth
                variant="outline"
                onClick={handleRestart}
              >
                重新开始（两人都重来）
              </Button>
            </>
          )}
        </motion.div>

        {/* 隐私提示 */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center text-sm text-slate-500 mt-8"
        >
          请确保在对方答题时不要偷看答案
        </motion.p>
      </div>
    </div>
  )
}
