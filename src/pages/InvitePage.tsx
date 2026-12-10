import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { useSurveyStore, useResultsStore, useConnectionStore } from '@/store'
import { buildInviteUrl } from '@/services/url/inviteCodec'
import { isAllAnswered } from '@/services/survey/ScoreCalculator'
import { buildSoloReport, buildSoloShareText } from '@/services/solo'
import { SoloReportCard } from '@/components/solo'
import { FitHeight } from '@/components/ui'
import { SHARE_BRAND, siteUrl } from '@/services/story'

export default function InvitePage() {
  const navigate = useNavigate()
  const answers = useSurveyStore((s) => s.answers)
  const participant = useSurveyStore((s) => s.participant)
  const names = useResultsStore((s) => s.names)
  const resultsA = useResultsStore((s) => s.resultsA)
  const resultsB = useResultsStore((s) => s.resultsB)
  const mode = useConnectionStore((s) => s.mode)

  const [copied, setCopied] = useState(false)
  const [shareTip, setShareTip] = useState<string | null>(null)

  // Zustand persist 异步 hydration，等它完成再判断状态
  const [hydrated, setHydrated] = useState(() =>
    useSurveyStore.persist.hasHydrated(),
  )
  useEffect(() => {
    if (hydrated) return
    const unsub = useSurveyStore.persist.onFinishHydration(() =>
      setHydrated(true),
    )
    if (useSurveyStore.persist.hasHydrated()) setHydrated(true)
    return unsub
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 防御：没答完 或 没邀请接力的 mode → 踢回 mode 选择
  useEffect(() => {
    if (!hydrated) return
    const isInviteMode = mode === 'lan' || mode === 'cloud'
    if (!participant || !isAllAnswered(answers) || !isInviteMode) {
      navigate('/mode', { replace: true })
    }
  }, [hydrated, participant, answers, mode, navigate])

  const inviteUrl = useMemo(() => {
    if (!isAllAnswered(answers) || !participant) return ''
    // 只有 lan/cloud 会进 InvitePage（local 跳 LocalModePage）
    const m = mode === 'lan' ? 'lan' : 'cloud'
    // participant 就是发起方身份 → 昵称按 A/B 对应取，不再固定用 names.a
    const initiatorName = participant === 'A' ? names.a : names.b
    return buildInviteUrl(answers, initiatorName, m, participant)
  }, [answers, names.a, names.b, mode, participant])

  // 先给答完的人一份个人结论，再邀请对方解锁合盘
  const selfResults = participant === 'A' ? resultsA : resultsB
  const report = useMemo(
    () => (selfResults ? buildSoloReport(selfResults) : null),
    [selfResults]
  )

  if (!hydrated) {
    return (
      <div className="h-[100dvh] flex items-center justify-center bg-gradient-to-b from-rose-50 to-rose-100">
        <div className="text-sm text-rose-400">加载中…</div>
      </div>
    )
  }

  // 通用：把文本塞到隐藏 textarea 用 execCommand 复制
  // navigator.clipboard 在 http + 非 localhost 下会被浏览器静默拒绝
  const copyFallback = (text: string): boolean => {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.top = '0'
      ta.style.left = '0'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      ta.setSelectionRange(0, ta.value.length)
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch {
      return false
    }
  }

  const handleCopy = async () => {
    if (!inviteUrl) return
    let ok = false
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(inviteUrl)
        ok = true
      }
    } catch {
      ok = false
    }
    if (!ok) ok = copyFallback(inviteUrl)
    setCopied(ok)
    setTimeout(() => setCopied(false), 1800)
  }

  const handleShare = async () => {
    if (!inviteUrl) return
    const selfName = participant === 'A' ? names.a : names.b
    const partnerName = participant === 'A' ? names.b : names.a
    const text = report
      ? buildSoloShareText(report, selfName, partnerName, siteUrl(SHARE_BRAND))
      : `${selfName}答完了，打开链接 TA 来接着答：`
    const fullText = report ? `${text}\n${inviteUrl}` : `${text} ${inviteUrl}`
    let shared = false
    try {
      if (navigator.share) {
        await navigator.share({ title: '我的关系名片', text, url: inviteUrl })
        shared = true
      }
    } catch {
      // 用户取消 / 环境不支持 → 走兜底
      shared = false
    }
    if (!shared) {
      const ok = copyFallback(fullText)
      setShareTip(ok ? '名片和链接已复制，发给 TA 解锁你们的合盘结果' : '复制失败，请手动长按下方链接')
      setTimeout(() => setShareTip(null), 3000)
    }
  }

  const handleRestart = () => {
    // 次要功能：重新答题（清空状态回到 mode 选择 cloud 再来一次）
    useSurveyStore.getState().fullReset()
    useResultsStore.getState().reset()
    useConnectionStore.getState().reset()
    useConnectionStore.getState().setMode('cloud')
    navigate('/survey')
  }

  const handleQuit = () => {
    useSurveyStore.getState().fullReset()
    useResultsStore.getState().reset()
    useConnectionStore.getState().reset()
    navigate('/')
  }

  if (!inviteUrl) return null

  return (
    <div className="h-full overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex flex-col px-6 py-4">
      {/* 本页内容较多（名片+二维码+操作），允许更低缩放兜底，避免矮屏裁切 */}
      <FitHeight className="w-full flex-1" minScale={0.5}>
      <div className="w-full max-w-sm mx-auto flex flex-col">
        {/* 标题区 */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-4"
        >
          {mode === 'lan' ? (
            <>
              <div className="text-3xl mb-2">📡</div>
              <h1 className="text-2xl font-bold text-rose-950 mb-1">
                同 WiFi 下，叫 TA 扫一下就能接力
              </h1>
              <p className="text-sm text-rose-400">
                你的个人名片已生成，叫 TA 扫码接力解锁合盘
              </p>
            </>
          ) : (
            <>
              <div className="text-3xl mb-2">💗</div>
              <h1 className="text-2xl font-bold text-rose-950 mb-1">
                完成啦，先看看你是哪一种
              </h1>
              <p className="text-sm text-rose-400">
                你的 25 题答案已经变成一张个人关系名片
              </p>
            </>
          )}
        </motion.div>

        {report && (
          <div className="mb-4">
            <SoloReportCard
              report={report}
              selfName={participant === 'A' ? names.a : names.b}
            />
          </div>
        )}

        {/* 二维码卡 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white/90 backdrop-blur-sm border border-rose-100 rounded-3xl p-5 mb-4 flex flex-col items-center shadow-[0_20px_44px_-22px_rgba(190,24,93,0.4)]"
        >
          <div className="bg-white rounded-2xl p-2.5 border border-rose-50 shadow-sm mb-3">
            <QRCodeSVG
              value={inviteUrl}
              size={150}
              level="M"
              includeMargin={false}
              fgColor="#5C4033"
            />
          </div>
          <p className="text-xs text-rose-400 text-center">
            把名片和链接发给 TA，一起解锁你们的合盘结果
          </p>
        </motion.div>

        {/* 操作按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <button
            onClick={handleShare}
            className="w-full h-14 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-400 text-white text-lg font-semibold shadow-lg shadow-rose-200"
          >
            发名片给 TA
          </button>

          <button
            onClick={handleCopy}
            className="w-full h-12 rounded-2xl bg-white/85 border border-rose-100 text-rose-600 font-medium"
          >
            {copied ? '✓ 链接已复制' : '复制邀请链接'}
          </button>

          {/* 链接预览（可长按复制）；极矮屏隐藏，靠复制按钮即可 */}
          <div className="bg-white/70 rounded-xl p-3 border border-rose-50 [@media(max-height:650px)]:hidden">
            <p className="text-[11px] text-rose-300 mb-1">邀请链接</p>
            <p className="text-[11px] text-rose-600 break-all select-all">
              {inviteUrl}
            </p>
          </div>

          <div className="h-4 text-center">
            {shareTip && (
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-emerald-600"
              >
                {shareTip}
              </motion.span>
            )}
          </div>
        </motion.div>

        {/* 次要操作：合并为一行，节省矮屏空间 */}
        <div className="mt-auto pt-2 flex items-center justify-center gap-3">
          <button
            onClick={handleRestart}
            className="text-xs text-rose-300 min-h-[34px]"
          >
            重新答 →
          </button>
          <span className="text-rose-200">·</span>
          <button
            onClick={handleQuit}
            className="text-xs text-rose-300 min-h-[34px]"
          >
            先离开 →
          </button>
        </div>
      </div>
      </FitHeight>
    </div>
  )
}
