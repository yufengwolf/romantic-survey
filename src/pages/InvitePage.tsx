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
      setShareTip(ok ? '名片和链接已复制，发给 TA 解锁你们的合盘结果' : '复制失败，请重试')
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

  // 配色按发起方性别：男生(A)=蓝，女生(B)=粉
  const isMale = participant === 'A'
  const theme = isMale
    ? {
        bg: 'bg-gradient-to-b from-sky-50 via-indigo-50 to-sky-100',
        title: 'text-sky-950',
        sub: 'text-sky-500',
        card: 'border-sky-100 shadow-[0_20px_44px_-22px_rgba(37,99,235,0.4)]',
        qrBorder: 'border-sky-50',
        cardTitle: 'text-sky-900',
        cardSub: 'text-sky-500',
        primary: 'bg-gradient-to-r from-sky-400 to-indigo-400 shadow-sky-200',
        secondary: 'border-sky-100 text-sky-600',
        dim: 'text-sky-400',
        dot: 'text-sky-300',
      }
    : {
        bg: 'bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100',
        title: 'text-rose-950',
        sub: 'text-rose-400',
        card: 'border-rose-100 shadow-[0_20px_44px_-22px_rgba(190,24,93,0.4)]',
        qrBorder: 'border-rose-50',
        cardTitle: 'text-rose-900',
        cardSub: 'text-rose-400',
        primary: 'bg-gradient-to-r from-rose-400 to-pink-400 shadow-rose-200',
        secondary: 'border-rose-100 text-rose-600',
        dim: 'text-rose-300',
        dot: 'text-rose-200',
      }

  return (
    <div className={`h-full overflow-hidden ${theme.bg} flex flex-col px-5 py-3`}>
      <FitHeight className="w-full flex-1" minScale={0.7}>
      <div className="w-full flex flex-col gap-3">
        {/* 标题：一行说清，字号克制 */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className={`text-lg font-bold ${theme.title}`}>
            {mode === 'lan' ? '📡 扫码接力，解锁合盘' : '💗 答完了，邀请 TA 接力'}
          </h1>
          <p className={`mt-0.5 text-xs ${theme.sub}`}>先看看你的名片，再叫 TA 来答</p>
        </motion.div>

        {report && (
          <SoloReportCard
            report={report}
            selfName={participant === 'A' ? names.a : names.b}
          />
        )}

        {/* 二维码 + 说明：左右并列，压缩高度 */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`bg-white/90 backdrop-blur-sm border ${theme.card} rounded-2xl p-3 flex items-center gap-3`}
        >
          <div className={`shrink-0 bg-white rounded-lg p-1.5 border ${theme.qrBorder}`}>
            <QRCodeSVG
              value={inviteUrl}
              size={92}
              level="M"
              includeMargin={false}
              fgColor="#5C4033"
            />
          </div>
          <div className="min-w-0">
            <div className={`text-sm font-semibold ${theme.cardTitle}`}>让 TA 扫一下</div>
            <p className={`mt-1 text-[11px] leading-snug ${theme.cardSub}`}>
              扫码接力答题，答完就能解锁你们的合盘结果
            </p>
          </div>
        </motion.div>

        {/* 操作按钮：两大操作并列 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={handleShare}
              className={`h-12 rounded-xl ${theme.primary} text-white text-sm font-semibold shadow-lg`}
            >
              发名片给 TA
            </button>
            <button
              onClick={handleCopy}
              className={`h-12 rounded-xl bg-white/85 border ${theme.secondary} text-sm font-medium`}
            >
              {copied ? '✓ 链接已复制' : '复制邀请链接'}
            </button>
          </div>
          <div className="h-4 mt-1 text-center">
            {shareTip && (
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[11px] text-emerald-600"
              >
                {shareTip}
              </motion.span>
            )}
          </div>
        </motion.div>

        {/* 次要操作 */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={handleRestart}
            className={`text-[11px] ${theme.dim} min-h-[30px]`}
          >
            重新答 →
          </button>
          <span className={theme.dot}>·</span>
          <button
            onClick={handleQuit}
            className={`text-[11px] ${theme.dim} min-h-[30px]`}
          >
            先离开 →
          </button>
        </div>
      </div>
      </FitHeight>
    </div>
  )
}
