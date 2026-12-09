import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { QuestionCard, MiniProgress } from '@/components/survey'
import { useSurveyStore, useResultsStore, useConnectionStore } from '@/store'
import { questions, getSectionByQuestionId } from '@/data/questions'
import { calculateResults, isAllAnswered } from '@/services/survey/ScoreCalculator'
import type { Score } from '@/types'

export default function SurveyPage() {
  const navigate = useNavigate()
  const {
    participant,
    currentIndex,
    answers,
    setAnswer,
    nextQuestion,
    prevQuestion,
  } = useSurveyStore()

  const { setResultsA, setResultsB, resultsA, resultsB, names } = useResultsStore()
  const mode = useConnectionStore((s) => s.mode)

  // 如果没有选择参与者身份，重定向
  useEffect(() => {
    if (!participant) {
      navigate('/mode')
    }
  }, [participant, navigate])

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

  const handleComplete = () => {    if (!isAllAnswered(answers)) {
      // 找到第一个未回答的题目
      const firstUnanswered = questions.findIndex((q) => !answers[q.id])
      if (firstUnanswered !== -1) {
        useSurveyStore.getState().goToQuestion(firstUnanswered)
        return
      }
    }

    // 计算结果
    const results = calculateResults(answers)

    if (participant === 'A') {
      setResultsA(results)
      // 本地模式：若另一方还没答，返回换人；都答完直接看结果
      if (mode === 'local') {
        navigate(resultsB ? '/results' : '/local')
      } else {
        // 云服务模式：等待对方
        navigate('/waiting')
      }
    } else {
      setResultsB(results)
      // 另一方已完成 → 直接看结果；否则回到换人页
      if (mode === 'local' && !resultsA) {
        navigate('/local')
      } else {
        navigate('/results')
      }
    }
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
    <div className="h-[100dvh] overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex flex-col">
      <div className="flex-1 min-h-0 w-full max-w-md mx-auto px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col">
        {/* 顶部：身份 + 当前维度 + 退出 + 进度 */}
        <div className="shrink-0 mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-rose-500 font-medium">
              {participant === 'A' ? names.a : names.b} 正在答题
            </span>
            <button
              onClick={() => navigate(mode === 'local' ? '/local' : '/mode')}
              className="text-sm text-rose-400 min-h-[44px] px-1 -mr-1"
            >
              退出
            </button>
          </div>
          {currentSection && (
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600">
                维度 {currentSection.name}
              </span>
              <span className="text-[11px] text-rose-300">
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
            className="flex-1 h-12 rounded-2xl border-2 border-rose-200 text-rose-500 font-medium disabled:opacity-40"
          >
            上一题
          </button>
          <button
            onClick={handleNext}
            disabled={!canGoNext}
            className="flex-1 h-12 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-400 text-white font-semibold disabled:opacity-40"
          >
            {isLastQuestion ? '完成答题' : '下一题'}
          </button>
        </div>

        {/* 桌面快捷键提示 */}
        <p className="hidden md:block shrink-0 text-center text-xs text-rose-300 mt-3">
          提示：点击选项会自动进入下一题；按数字键 1-4 可快速选择评分
        </p>
      </div>
    </div>
  )
}
