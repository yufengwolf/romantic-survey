import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui'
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
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
      <div className="container mx-auto px-4 max-w-md text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* 加载动画 */}
          <div className="mb-8">
            <div className="w-20 h-20 mx-auto mb-6 relative">
              <motion.div
                className="absolute inset-0 border-4 border-slate-200 rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                className="absolute inset-2 border-4 border-t-slate-600 border-r-transparent border-b-transparent border-l-transparent rounded-full"
                animate={{ rotate: -360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-2xl">
                💭
              </div>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-3">
            等待对方完成
          </h1>
          <p className="text-slate-600 mb-8">
            你已经完成了答题，正在等待对方完成...
          </p>

          {/* 状态指示 */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 mb-8">
            <div className="flex items-center justify-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-emerald-500 rounded-full"></span>
                <span className="text-slate-600">你已完成</span>
              </div>
              <div className="w-px h-4 bg-slate-200"></div>
              <div className="flex items-center gap-2">
                <motion.span
                  className="w-3 h-3 bg-amber-400 rounded-full"
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                <span className="text-slate-600">对方进行中</span>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <Button
            variant="outline"
            onClick={() => navigate('/mode')}
          >
            返回首页
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
