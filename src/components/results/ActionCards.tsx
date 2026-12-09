import { useState } from 'react'
import { motion } from 'framer-motion'
import type { ActionCard } from '@/services/actions'
import type { PosterTheme } from './share/PosterThemeTokens'
import { useCopyText } from './share/useCopyText'

interface ActionCardsProps {
  cards: ActionCard[]
  snapshotId: string
  done: Record<string, boolean>
  onToggle: (snapshotId: string, actionId: string) => void
  theme: PosterTheme
}

/**
 * 本周任务卡：把测评结论落到一句可以直接发给 TA 的话。
 * 完成状态按快照 id + 卡片 id 存，重测后是全新的任务。
 */
export function ActionCards({ cards, snapshotId, done, onToggle, theme }: ActionCardsProps) {
  const { copy } = useCopyText()
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (card: ActionCard) => {
    const ok = await copy(card.script)
    if (ok) {
      setCopiedId(card.id)
      setTimeout(() => setCopiedId(null), 2000)
    }
  }

  const doneCount = cards.filter((c) => done[c.id]).length

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <div className={`text-xs tracking-[0.3em] mb-2 ${theme.page.subtext}`}>
          本 周 任 务
        </div>
        <h2 className={`text-[28px] font-extrabold ${theme.page.text}`}>带走一件小事</h2>
        <p className={`mt-2 text-sm ${theme.page.subtext}`}>
          分数不会自己变好，一次小小的行动会 · {doneCount}/{cards.length} 已完成
        </p>
      </div>

      <div className="space-y-4">
        {cards.map((card, i) => {
          const isDone = !!done[card.id]
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`${theme.page.card} ${theme.page.cardBorder} ${theme.page.cardShadow} rounded-2xl p-5 ${
                isDone ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`text-xs px-2.5 py-1 rounded-full ${theme.page.chip}`}>
                  {card.tag}
                </span>
                <button
                  onClick={() => onToggle(snapshotId, card.id)}
                  className={`flex items-center gap-1.5 text-sm min-h-[36px] px-2 ${
                    isDone ? 'text-emerald-600' : theme.page.subtext
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                      isDone ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-current'
                    }`}
                  >
                    {isDone ? '✓' : ''}
                  </span>
                  {isDone ? '本周已完成' : '标记完成'}
                </button>
              </div>

              <h3 className={`text-xl font-bold ${theme.page.text}`}>{card.title}</h3>
              <p className={`mt-1.5 text-sm leading-relaxed ${theme.page.subtext}`}>
                {card.reason}
              </p>

              <div
                className="mt-4 rounded-xl px-4 py-3 text-sm leading-relaxed"
                style={{ background: theme.accentSoft, color: theme.textPrimary }}
              >
                「{card.script}」
              </div>

              <button
                onClick={() => handleCopy(card)}
                className={`mt-4 w-full h-12 rounded-xl text-sm font-medium ${theme.page.cardBorder} ${theme.page.text}`}
              >
                {copiedId === card.id ? '已复制，发给 TA ✓' : '复制这句话发给 TA'}
              </button>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
