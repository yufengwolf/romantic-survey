import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui'
import { QuestionCard, MiniProgress } from '@/components/survey'
import { useSurveyStore, useResultsStore, useConnectionStore } from '@/store'
import { questions } from '@/data/questions'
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

  const { setResultsA, setResultsB } = useResultsStore()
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

  const handleSelectScore = (score: Score) => {
    setAnswer(currentQuestion.id, score)
  }

  const handleNext = () => {
    if (isLastQuestion) {
      handleComplete()
    } else {
      nextQuestion()
    }
  }

  const handleComplete = () => {
    if (!isAllAnswered(answers)) {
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
      // 本地模式：返回让 B 答题
      if (mode === 'local') {
        navigate('/local')
      } else {
        // 云服务模式：等待对方
        navigate('/waiting')
      }
    } else {
      setResultsB(results)
      // B 完成后直接查看结果
      navigate('/results')
    }
  }

  if (!currentQuestion) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* 顶部进度条 */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-500">
              {participant} 正在答题
            </span>
            <button
              onClick={() => navigate(mode === 'local' ? '/local' : '/mode')}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              退出
            </button>
          </div>
          <MiniProgress
            currentIndex={currentIndex}
            total={questions.length}
          />
        </div>

        {/* 题目区域 */}
        <div className="mb-8">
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

        {/* 导航按钮 */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            size="lg"
            onClick={prevQuestion}
            disabled={currentIndex === 0}
            className="flex-1"
          >
            上一题
          </Button>
          <Button
            size="lg"
            onClick={handleNext}
            disabled={!canGoNext}
            className="flex-1"
          >
            {isLastQuestion ? '完成答题' : '下一题'}
          </Button>
        </div>

        {/* 快捷键提示 */}
        <p className="text-center text-xs text-slate-400 mt-6">
          提示：按数字键 1-4 可快速选择评分
        </p>
      </div>
    </div>
  )
}
