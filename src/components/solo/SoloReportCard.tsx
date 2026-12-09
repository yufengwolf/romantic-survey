import { motion } from 'framer-motion'
import type { SoloReport } from '@/services/solo'

interface SoloReportCardProps {
  report: SoloReport
  selfName?: string
}

/** A/B 答完后先看到的个人关系名片：先有「我」，才有动力邀请「我们」。 */
export function SoloReportCard({ report, selfName }: SoloReportCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-rose-100 bg-white/95 p-5 shadow-[0_18px_40px_-24px_rgba(190,24,93,0.45)]"
    >
      <div className="text-[10px] tracking-[0.28em] text-rose-300">
        {selfName ? `${selfName}的` : '你的'}关系名片
      </div>
      <div className="mt-1.5 text-2xl font-bold text-rose-950">
        {report.style.name}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-rose-400">
        {report.style.tagline}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-rose-50 p-3">
          <div className="text-[10px] font-medium text-rose-400">你的超能力</div>
          <div className="mt-1 text-xs leading-relaxed text-rose-900">
            {report.superpower}
          </div>
        </div>
        <div className="rounded-xl bg-amber-50 p-3">
          <div className="text-[10px] font-medium text-amber-500">给 TA 的说明书</div>
          <div className="mt-1 text-xs leading-relaxed text-amber-900">
            {report.needFromPartner}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {report.dimensions.map((d) => (
          <div key={d.id}>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-600">{d.name}</span>
              <span className="text-rose-300">
                {d.score}/{d.max} · {d.tier}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-rose-50">
              <div
                className="h-full rounded-full bg-rose-300"
                style={{ width: `${(d.score / d.max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-center text-[11px] leading-relaxed text-rose-300">
        {report.invitationLine}
      </p>
    </motion.div>
  )
}
