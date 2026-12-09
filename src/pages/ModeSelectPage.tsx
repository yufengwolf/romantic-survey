import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useConnectionStore, useSurveyStore, useResultsStore } from '@/store'
import type { Gender } from '@/services/url/inviteCodec'

export default function ModeSelectPage() {
  const navigate = useNavigate()
  const setMode = useConnectionStore((s) => s.setMode)

  // 身份选择面板：三种模式都弹
  const [pickingGender, setPickingGender] = useState<'local' | 'lan' | 'cloud' | null>(null)

  const startSurveyAs = (mode: 'local' | 'lan' | 'cloud', gender: Gender) => {
    useSurveyStore.getState().fullReset()
    useResultsStore.getState().reset()
    setMode(mode)
    useSurveyStore.getState().setParticipant(gender)
    setPickingGender(null)
    // local 模式需要 navigate('/local') 以便一方答完后进换人中间态
    // lan/cloud 直接进 /survey，答完进 InvitePage
    const path = mode === 'local' ? '/local' : '/survey'
    navigate(path, { state: { gender } })
  }

  const modes = [
    {
      key: 'local',
      icon: '📱',
      title: '本地同屏',
      desc: '共用一台手机，轮流答题',
      badge: '推荐',
      badgeCls: 'bg-rose-100 text-rose-600',
      onClick: () => setPickingGender('local'),
    },
    {
      key: 'lan',
      icon: '📡',
      title: '局域网直连',
      desc: '同一 WiFi 下 A 答完生成链接，B 扫码接力',
      badge: '同 WiFi',
      badgeCls: 'bg-sky-100 text-sky-600',
      onClick: () => setPickingGender('lan'),
    },
    {
      key: 'cloud',
      icon: '🔗',
      title: '邀请链接接力',
      desc: 'A 答完自动生成链接，发给 B 接力作答',
      badge: '异地情侣',
      badgeCls: 'bg-violet-100 text-violet-600',
      onClick: () => setPickingGender('cloud'),
    },
  ]

  return (
    <div className="h-[100dvh] overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex flex-col justify-center px-6 relative">
      <div className="w-full max-w-sm mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-rose-950 mb-1 text-center"
        >
          选择答题方式
        </motion.h1>
        <p className="text-sm text-rose-400 mb-8 text-center">三种方式的结果分析完全一致</p>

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

      {/* 身份选择面板：三种模式都弹 */}
      <AnimatePresence>
        {pickingGender && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-end sm:items-center justify-center bg-black/40"
            onClick={() => setPickingGender(null)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 24 }}
              className="w-full max-w-sm bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-semibold text-slate-900">
                  谁先拿手机答题？
                </h3>
                <button
                  onClick={() => setPickingGender(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg leading-none"
                >
                  ×
                </button>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                选好后另一方会自动走相反身份，不用再选一次
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => startSurveyAs(pickingGender, 'A')}
                  className="h-16 rounded-2xl bg-gradient-to-br from-sky-100 to-indigo-100 border border-sky-200 hover:border-sky-400 flex flex-col items-center justify-center"
                >
                  <div className="text-2xl mb-1">💙</div>
                  <div className="text-xs font-medium text-sky-700">我是男生，先答</div>
                </button>
                <button
                  onClick={() => startSurveyAs(pickingGender, 'B')}
                  className="h-16 rounded-2xl bg-gradient-to-br from-rose-100 to-pink-100 border border-rose-200 hover:border-rose-400 flex flex-col items-center justify-center"
                >
                  <div className="text-2xl mb-1">💗</div>
                  <div className="text-xs font-medium text-rose-700">我是女生，先答</div>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
