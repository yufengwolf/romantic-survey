import { motion } from 'framer-motion'
import type { ComparisonResults } from '@/types'
import type { PosterTheme } from './PosterThemeTokens'

interface DiffHighlightProps {
  comparison: ComparisonResults
  theme: PosterTheme
  names: { a: string; b: string }
  onOpenReport: () => void
}

// 分差页：大标题 + 总分差 + 逐题双色对比条
export function DiffHighlight({
  comparison,
  theme,
  names,
  onOpenReport,
}: DiffHighlightProps) {
  // 只展示 2 条最值得聊的：完整讨论在报告里。过多卡片在矮屏会挤到与底部链接重叠。
  const items = comparison.discussionItems.slice(0, 2)
  const total = comparison.totalDifference
  // 逐题几乎一致但总分差很大：这是打分尺度差，不是认知分歧
  const scaleGap =
    comparison.discussionItems.length === 0 && total >= 10
  const stricter =
    comparison.myResults.totalScore < comparison.partnerResults.totalScore
      ? names.a
      : names.b

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <div className={`text-xs tracking-[0.3em] mb-2 ${theme.page.subtext}`}>
          认 知 差 异
        </div>
        <h2 className={`text-2xl font-extrabold ${theme.page.text}`}>
          {items.length > 0
            ? '你们看法最不同的地方'
            : scaleGap
              ? '选得一样，打分却不同'
              : '你们几乎完全同频'}
        </h2>
        <p className={`mt-2 text-xs ${theme.page.subtext}`}>
          总分差 {total} 分 · {comparison.discussionItems.length} 个话题值得聊
        </p>
      </div>

      {items.length === 0 ? (
        <div
          className={`${theme.page.card} ${theme.page.cardBorder} ${theme.page.cardShadow} rounded-3xl p-8 text-center`}
        >
          <div className="text-5xl mb-3">🫶</div>
          <p className={`text-sm leading-relaxed ${theme.page.text}`}>
            {scaleGap ? (
              <>
                25 道题你们的选择几乎一致。
                <br />
                分数差更多来自表达尺度：{stricter} 打分更克制。
                <br />
                值得聊的不是分数，而是同样的选择背后，你们是否在说同一件事。
              </>
            ) : (
              <>
                25 道题你们的分差都小于 2 分，
                <br />
                对关系的感受高度一致
              </>
            )}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, i) => (
            <motion.div
              key={item.questionId}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`${theme.page.card} ${theme.page.cardBorder} ${theme.page.cardShadow} rounded-2xl p-4`}
            >
              {/* 题号 + 维度 + 分差徽章 */}
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${theme.page.chip}`}>
                  {item.sectionName}
                </span>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: item.difference >= 3 ? '#fee2e2' : '#fef3c7',
                    color: item.difference >= 3 ? '#dc2626' : '#b45309',
                  }}
                >
                  差 {item.difference} 分
                </span>
              </div>

              <p className={`text-sm leading-relaxed mb-3 line-clamp-2 ${theme.page.text}`}>
                {item.questionText}
              </p>

              {/* 双人分数对比条 */}
              <div className="space-y-1.5">
                <ScoreBar
                  label={names.a}
                  score={item.myScore}
                  color={theme.radarA}
                  theme={theme}
                />
                <ScoreBar
                  label={names.b}
                  score={item.partnerScore}
                  color={theme.radarB}
                  theme={theme}
                />
              </div>
            </motion.div>
          ))}

          <button
            onClick={onOpenReport}
            className={`w-full text-center text-sm underline ${theme.page.subtext} min-h-[44px]`}
          >
            还有 {Math.max(comparison.discussionItems.length - 2, 0)} 个话题，查看完整报告 →
          </button>
        </div>
      )}
    </div>
  )
}

function ScoreBar({
  label,
  score,
  color,
  theme,
}: {
  label: string
  score: number
  color: string
  theme: PosterTheme
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-10 text-[11px] shrink-0 truncate ${theme.page.subtext}`}>
        {label}
      </span>
      <div
        className="flex-1 h-2 rounded-full overflow-hidden"
        style={{ background: theme.divider }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(score / 4) * 100}%` }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className={`w-4 text-right text-xs font-semibold tabular-nums ${theme.page.text}`}>
        {score}
      </span>
    </div>
  )
}
