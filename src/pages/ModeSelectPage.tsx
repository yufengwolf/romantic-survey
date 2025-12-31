import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useConnectionStore } from '@/store'

export default function ModeSelectPage() {
  const navigate = useNavigate()
  const setMode = useConnectionStore((s) => s.setMode)

  const handleLocalMode = () => {
    setMode('local')
    navigate('/local')
  }

  const handleCloudMode = () => {
    setMode('cloud')
    navigate('/create')
  }

  const handleLANMode = () => {
    setMode('lan')
    navigate('/lan')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* 返回按钮 */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-8"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回首页
        </motion.button>

        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
            选择测评模式
          </h1>
          <p className="text-slate-600">
            选择你们方便的答题方式
          </p>
        </motion.div>

        {/* 模式选项 */}
        <div className="space-y-4">
          {/* 本地同屏模式 */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            onClick={handleLocalMode}
            className="w-full text-left bg-white rounded-2xl border-2 border-slate-200 p-6 hover:border-slate-400 transition-all group"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-2xl group-hover:bg-slate-200 transition-colors">
                📱
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-slate-800 mb-1">
                  本地同屏模式
                </h2>
                <p className="text-slate-600 mb-3">
                  两人共用一台设备，轮流答题。无需网络连接，适合面对面场景。
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full">
                    推荐
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                    无需联网
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                    简单快捷
                  </span>
                </div>
              </div>
              <svg className="w-6 h-6 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </motion.button>

          {/* 局域网直连模式 */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            onClick={handleLANMode}
            className="w-full text-left bg-white rounded-2xl border-2 border-slate-200 p-6 hover:border-slate-400 transition-all group"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-2xl group-hover:bg-slate-200 transition-colors">
                📡
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-slate-800 mb-1">
                  局域网直连模式
                </h2>
                <p className="text-slate-600 mb-3">
                  两人在同一局域网内，通过连接码直接建立P2P连接，无需中间服务器。
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                    无需服务器
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                    各自设备
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                    数据安全
                  </span>
                </div>
              </div>
              <svg className="w-6 h-6 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </motion.button>

          {/* 云服务P2P模式 */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            onClick={handleCloudMode}
            className="w-full text-left bg-white rounded-2xl border-2 border-slate-200 p-6 hover:border-slate-400 transition-all group"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-2xl group-hover:bg-slate-200 transition-colors">
                🔗
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-slate-800 mb-1">
                  双人在线模式
                </h2>
                <p className="text-slate-600 mb-3">
                  两人各用自己的设备，通过房间码连接。适合异地或想保持答案私密性的场景。
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                    各自设备
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                    答案私密
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                    需要云服务
                  </span>
                </div>
              </div>
              <svg className="w-6 h-6 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </motion.button>
        </div>

        {/* 说明 */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="text-center text-sm text-slate-500 mt-8"
        >
          两种模式最终都会展示相同的对比分析结果
        </motion.p>
      </div>
    </div>
  )
}
