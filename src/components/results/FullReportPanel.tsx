import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ComparisonResults, SurveyResults } from '@/types'
import {
  ScoreComparison,
  RadarChart,
  DiscussionHighlight,
  SectionBreakdown,
  PersonalDetail,
  DetailedAnalysis,
} from './index'

interface FullReportPanelProps {
  comparison: ComparisonResults
  resultsA: SurveyResults
  resultsB: SurveyResults
  names: { a: string; b: string }
  open: boolean
  onClose: () => void
}

type ReportTab = 'overview' | 'analysis' | 'discussion' | 'personal'

// 完整报告：全屏抽屉，内部纵向滚动（收纳原 7 tab，内容零丢失）
export function FullReportPanel({
  comparison,
  resultsA,
  resultsB,
  names,
  open,
  onClose,
}: FullReportPanelProps) {
  const [tab, setTab] = useState<ReportTab>('overview')
  const [person, setPerson] = useState<'a' | 'b'>('a')

  const tabs: { id: ReportTab; label: string }[] = [
    { id: 'overview', label: '总览' },
    { id: 'analysis', label: '深度分析' },
    { id: 'discussion', label: '讨论指南' },
    { id: 'personal', label: '个人详情' },
  ]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          className="fixed inset-0 z-40 bg-slate-50 flex flex-col"
        >
          {/* 头部 */}
          <div className="shrink-0 bg-white border-b border-slate-200 px-4 pt-4 pb-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-slate-800">完整对比报告</h2>
              <button
                onClick={onClose}
                className="w-11 h-11 -mr-2 flex items-center justify-center text-slate-400 hover:text-slate-600 text-xl"
                aria-label="关闭报告"
              >
                ✕
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    tab === t.id
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* 内容：内部滚动 */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-6">
            <div className="max-w-md mx-auto">
              {tab === 'overview' && (
                <div className="space-y-5">
                  <ScoreComparison
                    resultsA={comparison.myResults}
                    resultsB={comparison.partnerResults}
                    labelA={names.a}
                    labelB={names.b}
                  />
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
                </div>
              )}

              {tab === 'analysis' && (
                <div className="space-y-6">
                  <DetailedAnalysis comparison={comparison} />
                  <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h2 className="font-semibold text-slate-800 mb-4 text-center">
                      五维度对比图
                    </h2>
                    <RadarChart
                      resultsA={comparison.myResults}
                      resultsB={comparison.partnerResults}
                    />
                  </div>
                  <SectionBreakdown
                    resultsA={comparison.myResults}
                    resultsB={comparison.partnerResults}
                  />
                </div>
              )}

              {tab === 'discussion' && (
                <DiscussionHighlight
                  items={comparison.discussionItems}
                  labelA={names.a}
                  labelB={names.b}
                />
              )}

              {tab === 'personal' && (
                <div>
                  <div className="flex gap-2 mb-5">
                    <button
                      onClick={() => setPerson('a')}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                        person === 'a'
                          ? 'bg-slate-800 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {names.a || 'A'}
                    </button>
                    <button
                      onClick={() => setPerson('b')}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                        person === 'b'
                          ? 'bg-slate-800 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {names.b || 'B'}
                    </button>
                  </div>
                  {person === 'a' ? (
                    <PersonalDetail results={resultsA} label={names.a || 'A'} />
                  ) : (
                    <PersonalDetail results={resultsB} label={names.b || 'B'} />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 底部：随时回到分享页 */}
          <div className="shrink-0 bg-white border-t border-slate-200 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button
              onClick={onClose}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-400 text-white font-semibold"
            >
              ← 回到分享页
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
