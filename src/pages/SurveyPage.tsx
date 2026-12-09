import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { QuestionCard, MiniProgress } from '@/components/survey'
import type { ThemeVariant } from '@/components/survey/QuestionCard'
import { useSurveyStore, useResultsStore, useConnectionStore } from '@/store'
import { questions, getSectionByQuestionId } from '@/data/questions'
import { calculateResults, isAllAnswered } from '@/services/survey/ScoreCalculator'
import { decodeInviteFromSearch, type Gender } from '@/services/url/inviteCodec'
import type { Score } from '@/types'

export default function SurveyPage() {
  const navigate = useNavigate()
  const location = useLocation()
  // 发起方从 ModeSelectPage 进来时，navigate state 里带了 gender
  const stateGender = (location.state as { gender?: Gender } | null)?.gender
  const {
    participant,
    currentIndex,
    answers,
    setAnswer,
    nextQuestion,
    prevQuestion,
  } = useSurveyStore()

  const { setResultsA, setResultsB, resultsA, resultsB, setNames, names } = useResultsStore()
  const { setMode } = useConnectionStore()
  const mode = useConnectionStore((s) => s.mode)

  const [inviteError, setInviteError] = useState<string | null>(null)

  // Zustand persist 需要异步从 localStorage 把旧数据灌回来，
  // 在此之前 participant/answers 都是初始值 null / {}，
  // 贸然执行 redirect 或 URL invite 检测会误判。
  // 用 persist 内置 API 等它真正完成。
  const [hydrated, setHydrated] = useState(() =>
    useSurveyStore.persist.hasHydrated(),
  )
  useEffect(() => {
    if (hydrated) return
    const unsub = useSurveyStore.persist.onFinishHydration(() =>
      setHydrated(true),
    )
    // 兜底：有的场景下 hydration 可能已经同步完成
    if (useSurveyStore.persist.hasHydrated()) setHydrated(true)
    return unsub
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ═══════════════════════════════════════════════════════════════════════
  // 邀请链接检测：打开 /survey?a=xxx 时自动带入 A 的答案，切换为 B 身份
  // ═══════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!hydrated) return

    const decoded = decodeInviteFromSearch(window.location.search)
    if (!decoded) return

    if (resultsA) {
      const url = new URL(window.location.href)
      url.searchParams.delete('a')
      window.history.replaceState({}, '', url.pathname)
      return
    }

    const resultsFromA = calculateResults(decoded.answers)
    setResultsA(resultsFromA)
    // 从 URL 参数读取来源模式（lan=同 WiFi 免费 / cloud=异地接力）
    setMode(decoded.mode)
    if (decoded.nicknameA && decoded.nicknameA !== 'A') {
      setNames({ ...names, a: decoded.nicknameA })
    }

    useSurveyStore.getState().fullReset()
    // 发起方是 A 就自动走 B，发起方是 B 就自动走 A
    useSurveyStore.getState().setParticipant(decoded.receiverGender)

    const url = new URL(window.location.href)
    url.searchParams.delete('a')
    window.history.replaceState({}, '', url.pathname)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated])

  // 邀请链接格式校验（上面成功时 replaceState 清掉，这里只在真正失败时触发）
  useEffect(() => {
    if (!hydrated) return
    const params = new URLSearchParams(window.location.search)
    if (!params.has('a')) return
    const d = decodeInviteFromSearch(window.location.search)
    if (!d) setInviteError('邀请链接已失效或格式错误')
  }, [hydrated])

  // 没 participant 也没被 URL 邀请参数接管 → 根据 mode 决定
  useEffect(() => {
    if (!hydrated) return
    if (inviteError) return
    if (!participant) {
      // 有 mode 说明从 ModeSelectPage 进来 → setParticipant 大概率被 persist hydration 覆盖了
      if (mode === 'local' || mode === 'lan' || mode === 'cloud') {
        useSurveyStore.getState().setParticipant(stateGender ?? 'A')
        return
      }
      navigate('/mode')
    }
  }, [hydrated, inviteError, participant, mode, stateGender, navigate])

  // ═══ 主题：A=男生蓝 / B=女生粉 ═══
  const variant: ThemeVariant = participant === 'A' ? 'male' : 'female'
  const theme = variant === 'male'
    ? {
        bg: 'bg-gradient-to-b from-sky-50 via-indigo-50 to-sky-100',
        textSoft: 'text-sky-500',
        textMuted: 'text-sky-400',
        textDim: 'text-sky-300',
        badgeBg: 'bg-sky-100 text-sky-600',
        btnPrimary: 'from-sky-400 to-indigo-400 text-white shadow-sky-200',
        btnSecondary: 'border-2 border-sky-200 text-sky-500',
      }
    : {
        bg: 'bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100',
        textSoft: 'text-rose-500',
        textMuted: 'text-rose-400',
        textDim: 'text-rose-300',
        badgeBg: 'bg-rose-100 text-rose-600',
        btnPrimary: 'from-rose-400 to-pink-400 text-white shadow-rose-200',
        btnSecondary: 'border-2 border-rose-200 text-rose-500',
      }

  const currentQuestion = questions[currentIndex]
  const currentAnswer = answers[currentQuestion?.id] as Score | undefined
  const isLastQuestion = currentIndex === questions.length - 1
  const canGoNext = currentAnswer !== undefined
  const currentSection = currentQuestion
    ? getSectionByQuestionId(currentQuestion.id)
    : undefined

  // 选中后自动跳下一题的定时器（快速改选时取消重排）
  const advanceTimer = useRef<number | null>(null)
  const clearAdvance = () => {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
  }
  useEffect(() => clearAdvance, [currentIndex])

  const handleSelectScore = (score: Score) => {
    setAnswer(currentQuestion.id, score)
    clearAdvance()
    if (!isLastQuestion) {
      advanceTimer.current = window.setTimeout(() => nextQuestion(), 350)
    }
  }

  // 桌面端数字键 1-4 快捷作答
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key < '1' || e.key > '4') return
      if (!currentQuestion) return
      const score = Number(e.key) as Score
      setAnswer(currentQuestion.id, score)
      clearAdvance()
      if (!isLastQuestion) {
        advanceTimer.current = window.setTimeout(() => nextQuestion(), 350)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, isLastQuestion])

  const handleNext = () => {
    clearAdvance()
    if (isLastQuestion) {
      handleComplete()
    } else {
      nextQuestion()
    }
  }

  const handleComplete = () => {
    if (!isAllAnswered(answers)) {
      const firstUnanswered = questions.findIndex((q) => !answers[q.id])
      if (firstUnanswered !== -1) {
        useSurveyStore.getState().goToQuestion(firstUnanswered)
        return
      }
    }

    const results = calculateResults(answers)
    const isLocal = mode === 'local'

    if (participant === 'A') {
      setResultsA(results)
      if (isLocal) {
        navigate(resultsB ? '/results' : '/local')
      } else {
        // 邀请接力：A 先答完 → 进 InvitePage 生成链接发给 B
        navigate('/invite')
      }
    } else {
      setResultsB(results)
      if (isLocal) {
        // 本地换人模式：A 的 results 已存在 → 直接看结果
        navigate(resultsA ? '/results' : '/local')
      } else {
        // 邀请接力：B 答完
        if (resultsA) {
          // A 已经答完 → 直接生成结果
          navigate('/results')
        } else {
          // 极少情况：B 先发起了邀请（理论上谁都可以先答）→ 生成链接发给 A
          navigate('/invite')
        }
      }
    }
  }

  // ═══ hydration 或错误处理占位 ═══
  if (!hydrated) {
    return (
      <div className="h-[100dvh] flex items-center justify-center bg-gradient-to-b from-rose-50 to-rose-100">
        <div className="text-sm text-rose-400">加载中…</div>
      </div>
    )
  }

  if (inviteError) {
    return (
      <div className="h-[100dvh] flex items-center justify-center bg-gradient-to-b from-rose-50 to-rose-100 px-6">
        <div className="text-center">
          <div className="text-4xl mb-3">😿</div>
          <p className="text-rose-950 font-medium mb-1">链接无效</p>
          <p className="text-sm text-rose-400 mb-6">{inviteError}</p>
          <button
            onClick={() => navigate('/mode')}
            className="h-12 px-8 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-400 text-white font-semibold"
          >
            重新开始
          </button>
        </div>
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="h-[100dvh] flex items-center justify-center bg-gradient-to-b from-rose-50 to-rose-100 px-6">
        <div className="text-center">
          <div className="text-4xl mb-3">🌸</div>
          <p className="text-rose-950 font-medium mb-1">没有找到题目</p>
          <p className="text-sm text-rose-400 mb-6">可能是答题记录已失效，重新开始吧</p>
          <button
            onClick={() => navigate('/mode')}
            className="h-12 px-8 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-400 text-white font-semibold"
          >
            重新开始
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`h-[100dvh] overflow-hidden ${theme.bg} flex flex-col`}>
      <div className="flex-1 min-h-0 w-full max-w-md mx-auto px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col">
        {/* 顶部：身份 + 当前维度 + 退出 + 进度 */}
        <div className="shrink-0 mb-4">
          {/* 给 MusicControl（fixed top-4 right-4 z-50）留空间，防止退出按钮被挡住 */}
          <div className="flex items-center justify-between mb-3 pr-12">
            <span className={`text-sm font-medium ${theme.textSoft}`}>
              {participant === 'A' ? names.a : names.b} 正在答题
              {participant === 'B' && resultsA && (
                <span className="ml-1 text-[11px] text-violet-400">
                  （{names.a} 已答完）
                </span>
              )}
            </span>
            <button
              onClick={() =>
                navigate(mode === 'local' ? '/local' : '/mode')
              }
              className={`text-sm min-h-[44px] px-1 -mr-1 ${theme.textMuted}`}
            >
              退出
            </button>
          </div>
          {currentSection && (
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${theme.badgeBg}`}>
                维度 {currentSection.name}
              </span>
              <span className={`text-[11px] ${theme.textDim}`}>
                {currentSection.description}
              </span>
            </div>
          )}
          <MiniProgress currentIndex={currentIndex} total={questions.length} />
        </div>

        {/* 题目区域 */}
        <div className="flex-1 min-h-0 flex flex-col">
          <AnimatePresence mode="wait">
            <QuestionCard
              key={currentQuestion.id}
              question={currentQuestion}
              questionNumber={currentIndex + 1}
              totalQuestions={questions.length}
              selectedScore={currentAnswer}
              onSelectScore={handleSelectScore}
              variant={variant}
            />
          </AnimatePresence>
        </div>

        {/* 底部导航：上一题 + 下一题/完成 */}
        <div className="shrink-0 flex gap-3 mt-4">
          <button
            onClick={() => {
              clearAdvance()
              prevQuestion()
            }}
            disabled={currentIndex === 0}
            className={`flex-1 h-12 rounded-2xl font-medium disabled:opacity-40 ${theme.btnSecondary}`}
          >
            上一题
          </button>
          <button
            onClick={handleNext}
            disabled={!canGoNext}
            className={`flex-1 h-12 rounded-2xl bg-gradient-to-r font-semibold disabled:opacity-40 shadow-lg ${theme.btnPrimary}`}
          >
            {isLastQuestion ? '完成答题' : '下一题'}
          </button>
        </div>

        {/* 桌面快捷键提示 */}
        <p className={`hidden md:block shrink-0 text-center text-xs mt-3 ${theme.textDim}`}>
          提示：点击选项会自动进入下一题；按数字键 1-4 可快速选择评分
        </p>
      </div>
    </div>
  )
}
