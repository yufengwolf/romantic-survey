import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSurveyStore, useResultsStore } from '@/store'
import type { Gender } from '@/services/url/inviteCodec'
import { buildSoloReport, buildSoloShareText } from '@/services/solo'
import { SoloReportCard } from '@/components/solo'
import { useCopyText } from '@/components/results/share'
import { FitHeight } from '@/components/ui'
import { SHARE_BRAND, siteUrl } from '@/services/story'

export default function LocalModePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const doneWho = useResultsStore((s) => (s.resultsA ? 'A' : s.resultsB ? 'B' : null))
  const secondWho: Gender | null = doneWho === 'A' ? 'B' : doneWho === 'B' ? 'A' : null
  const names = useResultsStore((s) => s.names)
  const doneResults = useResultsStore((s) => s.resultsA ?? s.resultsB)
  const { reset } = useSurveyStore()
  const { copied, copy } = useCopyText()

  const report = doneResults ? buildSoloReport(doneResults) : null

  // 从 ModeSelectPage 进来（带 state.gender）→ 直接进答题
  const stateGender = (location.state as { gender?: Gender } | null)?.gender
  useEffect(() => {
    if (stateGender) {
      navigate('/survey', { replace: true })
      return
    }
    // 没有上下文也没人答过 → 回模式选择
    if (!doneWho) {
      navigate('/mode', { replace: true })
    }
  }, [stateGender, doneWho, navigate])

  if (!doneWho || !secondWho) return null

  const labelOf = (who: Gender) => (who === 'A' ? names.a : names.b)

  const handleStartSecond = () => {
    reset()
    useSurveyStore.getState().setParticipant(secondWho)
    navigate('/survey')
  }

  const handleCopySolo = () => {
    if (!report) return
    copy(
      buildSoloShareText(
        report,
        labelOf(doneWho),
        labelOf(secondWho),
        siteUrl(SHARE_BRAND)
      )
    )
  }

  const handleRestart = () => {
    useSurveyStore.getState().fullReset()
    useResultsStore.getState().reset()
    navigate('/mode')
  }

  return (
    <div className="h-full overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex flex-col px-6 py-6">
      <FitHeight className="w-full flex-1">
      <div className="w-full max-w-sm mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {/* 完成提示（按先答者主题色） */}
          <div
            className={`rounded-2xl px-5 py-4 text-center ${
              doneWho === 'A'
                ? 'bg-sky-50 border border-sky-200 text-sky-800'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            <div className="text-2xl mb-1">✓</div>
            <div className="font-semibold text-sm">
              {labelOf(doneWho)} 已完成 25 题
            </div>
            <div className="text-xs opacity-80 mt-1">
              先看看你的名片，再交给 {labelOf(secondWho)}
            </div>
          </div>

          {report && (
            <div className="pt-2">
              <SoloReportCard report={report} selfName={labelOf(doneWho)} />
            </div>
          )}

          <button
            onClick={handleCopySolo}
            className="w-full h-11 rounded-2xl border border-rose-200 bg-white/85 text-sm font-medium text-rose-500"
          >
            {copied ? '名片已复制 ✓' : '复制我的关系名片'}
          </button>

          {/* 继续答题按钮（按后答者主题色） */}
          <button
            onClick={handleStartSecond}
            className={`w-full h-14 rounded-2xl text-white text-lg font-semibold shadow-lg ${
              secondWho === 'A'
                ? 'bg-gradient-to-r from-sky-400 to-indigo-400 shadow-sky-200'
                : 'bg-gradient-to-r from-rose-400 to-pink-400 shadow-rose-200'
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
        </motion.div>
      </div>
      </FitHeight>
    </div>
  )
}
