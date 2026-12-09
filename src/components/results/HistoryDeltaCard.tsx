import { motion } from 'framer-motion'
import type { HistorySummary } from '@/types'
import { formatDelta } from '@/services/history'

interface HistoryDeltaCardProps {
  summary: HistorySummary
}

/** 跨次对比：只在有至少两次测评时出现 */
export function HistoryDeltaCard({ summary }: HistoryDeltaCardProps) {
  const { daysBetween, telepathyDelta, averageScoreDelta, improved, declined, previous, current } =
    summary
  const hasChange =
    Math.abs(telepathyDelta) >= 0.5 ||
    Math.abs(averageScoreDelta) >= 0.5 ||
    improved.length > 0 ||
    declined.length > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full rounded-2xl border border-rose-100 bg-white/80 p-4"
    >
      <div className="text-center text-[10px] tracking-[0.25em] text-rose-300">
        和 上 次 比
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-400">
        距离上次测评 {daysBetween} 天 · 关系会变，也会生长
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <DeltaStat label="默契指数" before={previous.telepathyPercent} after={current.telepathyPercent} unit="%" />
        <DeltaStat label="平均总分" before={previous.averageScore} after={current.averageScore} unit="" />
      </div>

      {hasChange ? (
        <div className="mt-4 space-y-2">
          {improved.slice(0, 2).map((d) => (
            <div key={d.id} className="flex items-center justify-between text-xs">
              <span className="text-slate-600">{d.name}</span>
              <span className="font-medium text-emerald-600">↑ {formatDelta(d.delta)}</span>
            </div>
          ))}
          {declined.slice(0, 2).map((d) => (
            <div key={d.id} className="flex items-center justify-between text-xs">
              <span className="text-slate-600">{d.name}</span>
              <span className="font-medium text-amber-600">↓ {formatDelta(Math.abs(d.delta))}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-center text-xs text-slate-400">
          这几个月你们几乎没变——稳定本身也是一种答案
        </p>
      )}

      <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-400">
        变化不是成绩单，只是提醒你们：有些事值得重新聊一聊。
      </p>
    </motion.div>
  )
}

function DeltaStat({
  label,
  before,
  after,
  unit,
}: {
  label: string
  before: number
  after: number
  unit: string
}) {
  const delta = after - before
  const positive = delta >= 0
  return (
    <div className="rounded-xl bg-rose-50/70 py-3 text-center">
      <div className="text-[10px] text-rose-400">{label}</div>
      <div className="mt-1 text-lg font-bold text-rose-900 tabular-nums">
        {Math.round(after)}
        {unit}
      </div>
      <div className={`text-[11px] font-medium ${positive ? 'text-emerald-600' : 'text-amber-600'}`}>
        {positive ? '↑' : '↓'} {formatDelta(Math.abs(delta))} 比上次
      </div>
    </div>
  )
}
