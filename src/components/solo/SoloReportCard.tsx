import { motion } from 'framer-motion'
import type { SoloReport, SoloDimensionTier } from '@/services/solo'

interface SoloReportCardProps {
  report: SoloReport
  selfName?: string
}

const SHORT_NAME: Record<string, string> = {
  emotional_foundation: '情感',
  communication_quality: '沟通',
  value_alignment: '价值',
  trust_security: '信任',
  growth_future: '成长',
}

const TIER_BAR: Record<SoloDimensionTier, string> = {
  发光项: 'bg-rose-400',
  稳定项: 'bg-amber-400',
  可升温: 'bg-sky-400',
  可补一课: 'bg-slate-300',
}

/** 答完后的个人关系名片：字少、信息密度高、一屏放得下。 */
export function SoloReportCard({ report, selfName }: SoloReportCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl border border-rose-100 bg-white/95 p-4 shadow-[0_18px_40px_-24px_rgba(190,24,93,0.45)]"
    >
      {/* 柔光装饰 */}
      <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-rose-100/60 blur-2xl" />

      <div className="relative flex items-center justify-between gap-2">
        <div className="text-[10px] tracking-[0.22em] text-rose-300">
          {selfName ? `${selfName}的` : '你的'}关系名片
        </div>
        <div className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-500 tabular-nums">
          {report.totalScore}<span className="text-[9px] font-normal text-rose-300">/100</span>
        </div>
      </div>

      <div className="relative mt-1 text-xl font-bold leading-tight text-rose-950">
        {report.style.name}
      </div>
      <p className="relative mt-0.5 text-xs leading-snug text-rose-400">
        {report.style.tagline}
      </p>

      {/* 五维可视化：一行五柱，字少但强弱一眼看见 */}
      <div className="relative mt-3 grid grid-cols-5 gap-1.5">
        {report.dimensions.map((d) => (
          <div key={d.id} className="min-w-0">
            <div className="text-center text-[10px] font-semibold tabular-nums text-rose-400">
              {d.score}
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-rose-50">
              <div
                className={`h-full rounded-full ${TIER_BAR[d.tier]}`}
                style={{ width: `${(d.score / d.max) * 100}%` }}
              />
            </div>
            <div className="mt-1 truncate text-center text-[10px] text-slate-500">
              {SHORT_NAME[d.id] ?? d.name}
            </div>
          </div>
        ))}
      </div>

      {/* 两个关键信息：超能力 / 给 TA 的说明书 */}
      <div className="relative mt-3 grid grid-cols-2 gap-2">
        <div className="min-w-0 rounded-xl bg-amber-50 p-2.5">
          <div className="text-[10px] font-medium text-amber-500">✦ 超能力</div>
          <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-amber-900">
            {report.superpower}
          </div>
        </div>
        <div className="min-w-0 rounded-xl bg-sky-50 p-2.5">
          <div className="text-[10px] font-medium text-sky-500">♡ 想被这样爱</div>
          <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-sky-900">
            {report.needFromPartner}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
