import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import type { SurveyResults, HealthRating } from '@/types'
import { questions, sections, healthRatingConfigs, getHealthRating, sectionNames } from '@/data/questions'

interface PersonalDetailProps {
  results: SurveyResults
  label: string
}

export function PersonalDetail({ results, label }: PersonalDetailProps) {
  const healthRating = getHealthRating(results.totalScore)
  const config = healthRatingConfigs[healthRating]

  // 找出低分项（≤2分的题目）
  const lowScoreItems = questions.filter((q) => results.answers[q.id] <= 2)

  // 找出高分项（=4分的题目）
  const highScoreItems = questions.filter((q) => results.answers[q.id] === 4)

  // 找出最弱维度
  const weakestSection = sections.reduce((prev, curr) =>
    results.sectionScores[curr.id] < results.sectionScores[prev.id] ? curr : prev
  )

  // 找出最强维度
  const strongestSection = sections.reduce((prev, curr) =>
    results.sectionScores[curr.id] > results.sectionScores[prev.id] ? curr : prev
  )

  return (
    <div className="space-y-6">
      {/* 总分和评级 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={clsx(
          'rounded-2xl border p-6 text-center',
          config.bgColor,
          config.borderColor
        )}
      >
        <div className="text-sm text-slate-500 mb-2">{label} 的总分</div>
        <div className="text-5xl font-bold text-slate-800 mb-2">
          {results.totalScore}
          <span className="text-xl font-normal text-slate-400">/100</span>
        </div>
        <div className={clsx('text-xl font-semibold', config.color)}>
          {config.label}
        </div>
      </motion.div>

      {/* 维度得分 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-slate-200 p-6"
      >
        <h3 className="font-semibold text-slate-800 mb-4">各维度得分</h3>
        <div className="space-y-3">
          {sections.map((section) => {
            const score = results.sectionScores[section.id]
            const percent = (score / section.maxScore) * 100
            const isWeak = section.id === weakestSection.id
            const isStrong = section.id === strongestSection.id

            return (
              <div key={section.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">
                    {section.name}
                    {isWeak && (
                      <span className="ml-2 text-xs text-amber-600">待提升</span>
                    )}
                    {isStrong && (
                      <span className="ml-2 text-xs text-emerald-600">优势</span>
                    )}
                  </span>
                  <span className="font-medium text-slate-800">
                    {score}/{section.maxScore}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className={clsx(
                      'h-full rounded-full',
                      isWeak ? 'bg-amber-500' : isStrong ? 'bg-emerald-500' : 'bg-slate-600'
                    )}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* 个人评估 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl border border-slate-200 p-6"
      >
        <h3 className="font-semibold text-slate-800 mb-4">个人评估</h3>
        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            <strong className="text-slate-800">总体状态：</strong>
            {getPersonalSummary(results.totalScore, healthRating)}
          </p>

          <p>
            <strong className="text-slate-800">优势领域：</strong>
            你在「{strongestSection.name}」维度表现最好
            （{results.sectionScores[strongestSection.id]}/{strongestSection.maxScore}分），
            {getStrengthDescription(strongestSection.id)}
          </p>

          <p>
            <strong className="text-slate-800">待提升领域：</strong>
            「{weakestSection.name}」是你得分最低的维度
            （{results.sectionScores[weakestSection.id]}/{weakestSection.maxScore}分），
            {getWeaknessDescription(weakestSection.id)}
          </p>
        </div>
      </motion.div>

      {/* 低分题目 */}
      {lowScoreItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-amber-50 rounded-2xl border border-amber-200 p-6"
        >
          <h3 className="font-semibold text-amber-800 mb-4">
            需要关注的方面（{lowScoreItems.length}项）
          </h3>
          <div className="space-y-3">
            {lowScoreItems.map((q) => (
              <div
                key={q.id}
                className="bg-white rounded-xl p-3 border border-amber-100"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs text-amber-600 mb-1 block">
                      {sectionNames[q.section]}
                    </span>
                    <p className="text-sm text-slate-700">{q.text}</p>
                  </div>
                  <span className="shrink-0 w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-semibold">
                    {results.answers[q.id]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 高分题目 */}
      {highScoreItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6"
        >
          <h3 className="font-semibold text-emerald-800 mb-4">
            做得很好的方面（{highScoreItems.length}项）
          </h3>
          <div className="space-y-2">
            {highScoreItems.slice(0, 5).map((q) => (
              <div
                key={q.id}
                className="flex items-center gap-2 text-sm text-emerald-700"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{q.text}</span>
              </div>
            ))}
            {highScoreItems.length > 5 && (
              <p className="text-xs text-emerald-600 mt-2">
                还有 {highScoreItems.length - 5} 项表现优秀...
              </p>
            )}
          </div>
        </motion.div>
      )}

      {/* 所有题目答案 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl border border-slate-200 p-6"
      >
        <h3 className="font-semibold text-slate-800 mb-4">全部答案</h3>
        <div className="space-y-4">
          {sections.map((section) => (
            <div key={section.id}>
              <h4 className="text-sm font-medium text-slate-500 mb-2">
                {section.name}
              </h4>
              <div className="space-y-2">
                {section.questionIds.map((qId) => {
                  const question = questions.find((q) => q.id === qId)!
                  const score = results.answers[qId]
                  return (
                    <div
                      key={qId}
                      className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0"
                    >
                      <span className="text-sm text-slate-600 flex-1">
                        {question.text}
                      </span>
                      <span
                        className={clsx(
                          'shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm font-medium',
                          score >= 3
                            ? 'bg-emerald-100 text-emerald-700'
                            : score === 2
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-amber-100 text-amber-700'
                        )}
                      >
                        {score}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

function getPersonalSummary(_score: number, rating: HealthRating): string {
  switch (rating) {
    case 'critical':
      return '你对这段关系的整体感受较为消极，可能存在一些深层次的问题需要正视和解决。'
    case 'warning':
      return '你对关系的感受中等偏下，有些方面让你感到不够满意，值得认真思考和沟通。'
    case 'healthy':
      return '你对这段关系整体感受良好，虽然有些小问题，但基本面是积极的。'
    case 'excellent':
      return '你对这段关系非常满意，在大多数方面都感到幸福和安全。'
  }
}

function getStrengthDescription(sectionId: string): string {
  const descriptions: Record<string, string> = {
    emotional_foundation: '说明你们之间有较好的情感支持和安全感基础。',
    communication_quality: '说明你们的日常沟通比较顺畅，能较好地处理分歧。',
    value_alignment: '说明你们在重要的人生议题上比较一致。',
    trust_security: '说明你对这段关系有较强的信任感和安全感。',
    growth_future: '说明你对关系的未来发展持乐观态度。',
  }
  return descriptions[sectionId] || ''
}

function getWeaknessDescription(sectionId: string): string {
  const descriptions: Record<string, string> = {
    emotional_foundation: '建议多创造高质量的相处时间，学习更好地表达和接受情感支持。',
    communication_quality: '建议学习积极倾听技巧，尝试用"我"的陈述方式表达感受。',
    value_alignment: '建议找时间深入讨论彼此的期望和计划，寻求共识。',
    trust_security: '建议通过小事建立信任，保持诚实透明的沟通。',
    growth_future: '建议一起设定共同目标，创造新的共同体验。',
  }
  return descriptions[sectionId] || ''
}
