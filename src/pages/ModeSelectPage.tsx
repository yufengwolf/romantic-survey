import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useConnectionStore, useSurveyStore, useResultsStore } from '@/store'

export default function ModeSelectPage() {
  const navigate = useNavigate()
  const setMode = useConnectionStore((s) => s.setMode)

  const startSurveyAsA = (mode: 'lan' | 'cloud') => {
    // 清空残留状态 → 设模式 → 设身份 A → 进答题
    useSurveyStore.getState().fullReset()
    useResultsStore.getState().reset()
    setMode(mode)
    useSurveyStore.getState().setParticipant('A')
    navigate('/survey')
  }

  const modes = [
    {
      key: 'local',
      icon: '📱',
      title: '本地同屏',
      desc: '共用一台手机，轮流答题',
      badge: '推荐',
      badgeCls: 'bg-rose-100 text-rose-600',
      onClick: () => {
        setMode('local')
        navigate('/local')
      },
    },
    {
      key: 'lan',
      icon: '📡',
      title: '局域网直连',
      desc: '同一 WiFi 下 A 答完生成链接，B 扫码接力',
      badge: '同 WiFi',
      badgeCls: 'bg-sky-100 text-sky-600',
      onClick: () => startSurveyAsA('lan'),
    },
    {
      key: 'cloud',
      icon: '🔗',
      title: '邀请链接接力',
      desc: 'A 答完自动生成链接，发给 B 接力作答',
      badge: '异地情侣',
      badgeCls: 'bg-violet-100 text-violet-600',
      onClick: () => startSurveyAsA('cloud'),
    },
  ]

  return (
    <div className="h-[100dvh] overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex flex-col justify-center px-6">
      <div className="w-full max-w-sm mx-auto">
        {/* 返回 */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1 text-sm text-rose-400 mb-6 min-h-[44px]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回
        </button>

        <motion.h1
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-rose-950 mb-1"
        >
          选择答题方式
        </motion.h1>
        <p className="text-sm text-rose-400 mb-8">三种方式的结果分析完全一致</p>

        <div className="space-y-4">
          {modes.map((m, i) => (
            <motion.button
              key={m.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1 }}
              whileTap={{ scale: 0.97 }}
              onClick={m.onClick}
              className="w-full text-left bg-white/85 backdrop-blur-sm border border-rose-100 rounded-2xl p-4 flex items-center gap-4 shadow-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-2xl shrink-0">
                {m.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-rose-950">{m.title}</h2>
                  <span className={`px-2 py-0.5 text-[10px] rounded-full ${m.badgeCls}`}>
                    {m.badge}
                  </span>
                </div>
                <p className="text-xs text-rose-400 mt-1 truncate">{m.desc}</p>
              </div>
              <svg className="w-5 h-5 text-rose-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
