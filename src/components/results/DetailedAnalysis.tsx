import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import type { ComparisonResults } from '@/types'
import { sections, healthRatingConfigs } from '@/data/questions'

interface DetailedAnalysisProps {
  comparison: ComparisonResults
}

export function DetailedAnalysis({ comparison }: DetailedAnalysisProps) {
  const config = healthRatingConfigs[comparison.averageHealthRating]

  // 找出差异最大的维度
  const sortedSections = [...sections].sort(
    (a, b) =>
      comparison.sectionDifferences[b.id] - comparison.sectionDifferences[a.id]
  )
  const biggestDiffSection = sortedSections[0]
  const smallestDiffSection = sortedSections[sortedSections.length - 1]

  // 找出双方都低分的维度
  const bothLowSections = sections.filter(
    (s) =>
      comparison.myResults.sectionScores[s.id] <= 10 &&
      comparison.partnerResults.sectionScores[s.id] <= 10
  )

  // 找出双方都高分的维度
  const bothHighSections = sections.filter(
    (s) =>
      comparison.myResults.sectionScores[s.id] >= 16 &&
      comparison.partnerResults.sectionScores[s.id] >= 16
  )

  return (
    <div className="space-y-6">
      {/* 综合评级 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={clsx(
          'rounded-2xl border p-6',
          config.bgColor,
          config.borderColor
        )}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className={clsx('text-3xl font-bold', config.color)}>
            {config.label}
          </div>
          <div className="text-slate-500">
            平均 {Math.round(comparison.averageScore)} 分
          </div>
        </div>
        <p className="text-slate-700 leading-relaxed">{config.description}</p>
      </motion.div>

      {/* 关系概况 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-slate-200 p-6"
      >
        <h3 className="font-semibold text-slate-800 mb-4">关系概况</h3>
        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          {/* 总体评价 */}
          <p>{getOverallDescription(comparison)}</p>

          {/* 差异分析 */}
          <p>
            <strong className="text-slate-800">认知差异：</strong>
            你们的总分差距为 {comparison.totalDifference} 分，
            {comparison.totalDifference <= 10
              ? '说明你们对关系的整体感受比较一致。'
              : comparison.totalDifference <= 20
                ? '存在一定的认知差异，建议针对差异较大的方面进行沟通。'
                : '认知差异较大，这可能意味着你们对关系的感受和期望有较大不同，需要认真沟通。'}
          </p>

          {/* 最大差异维度 */}
          {comparison.sectionDifferences[biggestDiffSection.id] >= 5 && (
            <p>
              <strong className="text-slate-800">主要分歧点：</strong>
              「{biggestDiffSection.name}」是你们看法差异最大的维度
              （A: {comparison.myResults.sectionScores[biggestDiffSection.id]}分,
              B: {comparison.partnerResults.sectionScores[biggestDiffSection.id]}分），
              {getSectionDiffAdvice(biggestDiffSection.id)}
            </p>
          )}

          {/* 最小差异维度 */}
          <p>
            <strong className="text-slate-800">共识领域：</strong>
            「{smallestDiffSection.name}」是你们看法最一致的维度
            （差异仅 {comparison.sectionDifferences[smallestDiffSection.id]} 分），
            这是你们关系的稳固基石。
          </p>

          {/* 共同优势 */}
          {bothHighSections.length > 0 && (
            <p>
              <strong className="text-slate-800">共同优势：</strong>
              你们在{bothHighSections.map((s) => `「${s.name}」`).join('、')}
              方面都表现出色，这是你们关系的亮点所在。
            </p>
          )}

          {/* 共同待改进 */}
          {bothLowSections.length > 0 && (
            <p>
              <strong className="text-slate-800">共同改进空间：</strong>
              你们在{bothLowSections.map((s) => `「${s.name}」`).join('、')}
              方面的得分都较低，这可能是影响关系满意度的关键因素。
            </p>
          )}
        </div>
      </motion.div>

      {/* 讨论建议 */}
      {comparison.discussionItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-slate-200 p-6"
        >
          <h3 className="font-semibold text-slate-800 mb-4">讨论指南</h3>
          <p className="text-sm text-slate-600 mb-4">
            以下是你们分歧较大的 {comparison.discussionItems.length} 个话题，
            建议找个安静的时间，用开放和非评判的态度一起讨论：
          </p>
          <div className="space-y-4">
            {comparison.discussionItems.slice(0, 5).map((item, index) => (
              <div
                key={item.questionId}
                className="bg-slate-50 rounded-xl p-4"
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-sm font-medium text-slate-600">
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-slate-800 font-medium mb-1">
                      {item.questionText}
                    </p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-slate-500">
                        A 评分: <strong>{item.myScore}</strong>
                      </span>
                      <span className="text-slate-500">
                        B 评分: <strong>{item.partnerScore}</strong>
                      </span>
                      <span className="text-amber-600 font-medium">
                        差异 {item.difference} 分
                      </span>
                    </div>
                  </div>
                </div>
                <div className="ml-9 text-sm text-slate-600 bg-white rounded-lg p-3 border border-slate-100">
                  <strong className="text-slate-700">讨论提示：</strong>
                  {getDiscussionTip(item.questionId)}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 改善建议 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-slate-800 text-white rounded-2xl p-6"
      >
        <h3 className="font-semibold mb-4">改善行动建议</h3>
        <div className="space-y-4">
          {getImprovementSuggestions(comparison).map((suggestion, index) => (
            <div key={index} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm">
                {index + 1}
              </span>
              <p className="text-slate-200 text-sm leading-relaxed">
                {suggestion}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* 定期复检提醒 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-violet-50 rounded-2xl border border-violet-200 p-6 text-center"
      >
        <div className="text-2xl mb-2">📅</div>
        <h3 className="font-semibold text-violet-800 mb-2">定期复检</h3>
        <p className="text-sm text-violet-600">
          建议每 3-6 个月重新进行一次测评，
          <br />
          观察关系的变化趋势，及时发现和解决问题。
        </p>
      </motion.div>
    </div>
  )
}

function getOverallDescription(comparison: ComparisonResults): string {
  const avg = comparison.averageScore
  const diff = comparison.totalDifference

  if (avg >= 80) {
    if (diff <= 10) {
      return '你们的关系处于非常健康的状态，双方对关系的感受高度一致且积极。继续保持现有的互动模式，同时不要忽视持续经营关系的重要性。'
    } else {
      return '虽然平均分较高，但你们对关系的感受存在差异。可能一方比另一方更满意，建议了解对方的真实感受，确保双方的需求都被照顾到。'
    }
  } else if (avg >= 60) {
    if (diff <= 10) {
      return '你们的关系整体健康，双方感受比较一致。存在一些可以改进的空间，但基本面是好的。专注于提升低分维度会让关系更加稳固。'
    } else {
      return '你们对关系的整体评价中等，但存在明显的认知差异。这意味着可能有一些未被充分沟通的问题，建议针对差异进行坦诚对话。'
    }
  } else if (avg >= 40) {
    return '你们的关系目前面临一些挑战。无论差异大小，都建议认真审视关系中的问题，可能需要专门的时间和精力来修复和改善。'
  } else {
    return '测评显示你们的关系正处于困难时期。建议认真对待这个信号，考虑是否需要专业的关系咨询帮助。'
  }
}

function getSectionDiffAdvice(sectionId: string): string {
  const advices: Record<string, string> = {
    emotional_foundation:
      '建议双方分享各自对"情感支持"的理解和需求，了解对方期望的支持方式。',
    communication_quality:
      '建议讨论各自对"有效沟通"的定义，以及在沟通中感到不满的具体情况。',
    value_alignment:
      '建议深入讨论各自的人生目标和价值观，寻找共同点和可接受的差异。',
    trust_security:
      '建议坦诚分享各自在安全感方面的担忧，了解对方需要什么来感到安心。',
    growth_future:
      '建议一起讨论对未来的期望和规划，找到共同的愿景。',
  }
  return advices[sectionId] || ''
}

function getDiscussionTip(questionId: number): string {
  const tips: Record<number, string> = {
    1: '可以问对方："当你压力大的时候，你希望我怎么做？"',
    2: '尝试分享："有时候我想表达某些感受，但不确定你会怎么反应..."',
    3: '可以互相问："你现在最看重的三件事是什么？"',
    4: '讨论："什么才算我们俩的高质量相处时间？"',
    5: '分享："当我需要独处时，我希望你能理解这并不是疏远你..."',
    6: '问对方："当我们有分歧时，你觉得怎样处理最好？"',
    7: '尝试："下次讨论敏感话题时，我们可以怎样让气氛更轻松？"',
    8: '反思："有没有哪些问题我们总是吵不出结果？为什么？"',
    9: '问对方："当你说话时，你希望我用什么方式表示在认真听？"',
    10: '讨论："有没有什么我们可以一起发展的新兴趣？"',
    11: '问："你理想中两三年后我们的生活是什么样的？"',
    12: '分享各自的金钱观："对你来说，钱意味着什么？"',
    13: '讨论："我们可以怎样更公平地分担家务？"',
    14: '问："关于双方家人的相处，你有什么期望和底线？"',
    15: '温和地问："在亲密方面，有什么是你想要但不好意思说的？"',
    16: '问："有什么事情让你对我的信任打了折扣吗？"',
    17: '分享："当我们不在一起时，是什么让你感到不安/安心？"',
    18: '问："有没有哪些真实的想法你一直没敢告诉我？"',
    19: '问："在我们的关系中，有什么话题是你觉得不能碰的？为什么？"',
    20: '讨论："当我们犯错时，怎样的道歉方式对你来说是真诚的？"',
    21: '分享："和你在一起后，你觉得我有什么变化？"',
    22: '问："在工作和事业上，你希望我怎样支持你？"',
    23: '讨论："有什么新事物是你一直想尝试，我们可以一起做的？"',
    24: '认真讨论："关于要不要孩子、怎么养孩子，我们的想法一致吗？"',
    25: '分享："想到我们的未来，你有什么期待和担忧？"',
  }
  return tips[questionId] || '尝试用"我觉得..."开头表达感受，而不是指责对方。'
}

function getImprovementSuggestions(comparison: ComparisonResults): string[] {
  const suggestions: string[] = []
  const avg = comparison.averageScore

  // 基于健康度的基础建议
  if (avg < 60) {
    suggestions.push(
      '每周安排一次"关系会议"，专门讨论彼此的感受和需求，时间不少于30分钟。'
    )
  }

  // 基于差异的建议
  if (comparison.totalDifference >= 15) {
    suggestions.push(
      '花时间了解对方的真实感受，不要假设自己知道对方在想什么。可以用"你现在对我们的关系感觉如何？"开启对话。'
    )
  }

  // 基于最弱维度的建议
  const weakestSection = sections.reduce((prev, curr) => {
    const prevAvg =
      (comparison.myResults.sectionScores[prev.id] +
        comparison.partnerResults.sectionScores[prev.id]) /
      2
    const currAvg =
      (comparison.myResults.sectionScores[curr.id] +
        comparison.partnerResults.sectionScores[curr.id]) /
      2
    return currAvg < prevAvg ? curr : prev
  })

  const sectionSuggestions: Record<string, string> = {
    emotional_foundation:
      '每天花10分钟进行不受打扰的对话，分享当天的感受。尝试"每日三件事"：分享一件开心的事、一件担心的事、一件感谢对方的事。',
    communication_quality:
      '学习"非暴力沟通"的方法：观察-感受-需要-请求。当有矛盾时，先深呼吸，用"我感到..."而不是"你总是..."开头。',
    value_alignment:
      '一起做一个"人生愿景板"，讨论各自对未来5年的期望，找到共同目标并制定计划。',
    trust_security:
      '建立透明度：主动分享重要信息，遵守承诺。当感到不安全时，直接表达而不是试探或猜测。',
    growth_future:
      '每月尝试一件新事物，可以是新餐厅、新活动或新技能。设定一个共同的年度目标。',
  }

  suggestions.push(sectionSuggestions[weakestSection.id])

  // 通用建议
  suggestions.push(
    '记住：分数不是判决书，而是帮助你们了解彼此的工具。保持开放和好奇的心态，关系的改善需要双方共同努力。'
  )

  return suggestions
}
