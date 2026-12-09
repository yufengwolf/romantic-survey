import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useResultsStore, useConnectionStore } from '@/store'

export default function WaitingPage() {
  const navigate = useNavigate()
  const hasAllResults = useResultsStore((s) => s.hasAllResults())
  const peerCompleted = useConnectionStore((s) => s.peerCompleted)

  // 双方都完成时自动跳转
  useEffect(() => {
    if (hasAllResults || peerCompleted) {
      navigate('/results')
    }
  }, [hasAllResults, peerCompleted, navigate])

  return (
    <div className="h-[100dvh] overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm text-center"
      >
        {/* 心跳动画 */}
        <div className="mb-8">
          <motion.div
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-rose-400 to-pink-300 shadow-lg shadow-rose-200 flex items-center justify-center text-3xl"
          >
            💗
          </motion.div>
        </div>

        <h1 className="text-2xl font-bold text-rose-950 mb-2">
          等待 TA 完成答题
        </h1>
        <p className="text-sm text-rose-400 mb-10">
          你已经答完了，正在等对方的 25 个回答…
        </p>

        {/* 状态指示 */}
        <div className="bg-white/85 backdrop-blur-sm border border-rose-100 rounded-2xl p-4 mb-10">
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-emerald-500 rounded-full"></span>
              <span className="text-sm text-rose-950">你已完成</span>
            </div>
            <div className="w-px h-4 bg-rose-200"></div>
            <div className="flex items-center gap-2">
              <motion.span
                className="w-3 h-3 bg-rose-400 rounded-full"
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <span className="text-sm text-rose-950">对方进行中</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate('/mode')}
          className="text-sm text-rose-400 underline min-h-[44px]"
        >
          返回首页
        </button>
      </motion.div>
    </div>
  )
}
