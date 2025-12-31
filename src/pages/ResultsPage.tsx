import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui'
import {
  ScoreComparison,
  RadarChart,
  DiscussionHighlight,
  SectionBreakdown,
  PersonalDetail,
  DetailedAnalysis,
} from '@/components/results'
import { useResultsStore, useSurveyStore, useConnectionStore } from '@/store'

type TabType = 'overview' | 'analysis' | 'radar' | 'sections' | 'discussion' | 'person-a' | 'person-b'

export default function ResultsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabType>('overview')

  const { resultsA, resultsB, getComparison, reset: resetResults } = useResultsStore()
  const fullReset = useSurveyStore((s) => s.fullReset)
  const resetConnection = useConnectionStore((s) => s.reset)

  const comparison = getComparison()

  // 如果没有结果，重定向
  useEffect(() => {
    if (!resultsA || !resultsB) {
      navigate('/mode')
    }
  }, [resultsA, resultsB, navigate])

  if (!comparison || !resultsA || !resultsB) {
    return null
  }

  const handleRestart = () => {
    fullReset()
    resetResults()
    resetConnection()
    navigate('/')
  }

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: '总览' },
    { id: 'analysis', label: '综合评估' },
    { id: 'radar', label: '雷达图' },
    { id: 'sections', label: '维度分析' },
    { id: 'discussion', label: '讨论项' },
    { id: 'person-a', label: 'A 详情' },
    { id: 'person-b', label: 'B 详情' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
            测评结果
          </h1>
          <p className="text-slate-600">
            以下是你们的答题对比分析
          </p>
        </motion.div>

        {/* Tab 切换 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex gap-2 mb-6 overflow-x-auto pb-2 -mx-4 px-4"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* 内容区域 */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 分数对比 */}
              <ScoreComparison
                resultsA={comparison.myResults}
                resultsB={comparison.partnerResults}
              />

              {/* 快速统计 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
                  <div className="text-3xl font-bold text-slate-800">
                    {comparison.discussionItems.length}
                  </div>
                  <div className="text-sm text-slate-500">需要讨论的题目</div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
                  <div className="text-3xl font-bold text-slate-800">
                    {comparison.totalDifference}
                  </div>
                  <div className="text-sm text-slate-500">总分差距</div>
                </div>
              </div>

              {/* 快捷入口 */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="font-medium text-slate-700 mb-3">快速导航</h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setActiveTab('analysis')}
                    className="text-left p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className="text-sm font-medium text-slate-800">综合评估</div>
                    <div className="text-xs text-slate-500">详细分析和建议</div>
                  </button>
                  <button
                    onClick={() => setActiveTab('discussion')}
                    className="text-left p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className="text-sm font-medium text-slate-800">讨论指南</div>
                    <div className="text-xs text-slate-500">分歧话题和提示</div>
                  </button>
                  <button
                    onClick={() => setActiveTab('person-a')}
                    className="text-left p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className="text-sm font-medium text-slate-800">A 的详情</div>
                    <div className="text-xs text-slate-500">查看 A 的全部答案</div>
                  </button>
                  <button
                    onClick={() => setActiveTab('person-b')}
                    className="text-left p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className="text-sm font-medium text-slate-800">B 的详情</div>
                    <div className="text-xs text-slate-500">查看 B 的全部答案</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analysis' && (
            <DetailedAnalysis comparison={comparison} />
          )}

          {activeTab === 'radar' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-800 mb-4 text-center">
                五维度对比图
              </h2>
              <RadarChart
                resultsA={comparison.myResults}
                resultsB={comparison.partnerResults}
              />
            </div>
          )}

          {activeTab === 'sections' && (
            <SectionBreakdown
              resultsA={comparison.myResults}
              resultsB={comparison.partnerResults}
            />
          )}

          {activeTab === 'discussion' && (
            <DiscussionHighlight items={comparison.discussionItems} />
          )}

          {activeTab === 'person-a' && (
            <PersonalDetail results={resultsA} label="A" />
          )}

          {activeTab === 'person-b' && (
            <PersonalDetail results={resultsB} label="B" />
          )}
        </motion.div>

        {/* 操作按钮 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Button size="lg" fullWidth onClick={handleRestart}>
            重新开始
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
