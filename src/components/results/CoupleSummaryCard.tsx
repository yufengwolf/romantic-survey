import { motion } from 'framer-motion'
import type { ComparisonResults, SectionType } from '@/types'
import { sections } from '@/data/questions'

const LESSON_ACTIONS: Record<SectionType, string> = {
  emotional_foundation: '每天留十分钟，只说感受，不解决问题。',
  communication_quality: '争论时先用「我感到…」代替「你总是…」。',
  value_alignment: '各自写下在意的 3 件事，交换着看。',
  trust_security: '把「我需要你怎样做才安心」说具体。',
  growth_future: '一起定一件下个月要做的小事。',
}

/** 把埋在完整报告里的优势/短板前置到结果第一页：先肯定，再给一个可执行的补法。 */
export function CoupleSummaryCard({ comparison }: { comparison: ComparisonResults }) {
  const { myResults, partnerResults } = comparison
  const bothHigh = sections.filter(
    (s) => myResults.sectionScores[s.id] >= 15 && partnerResults.sectionScores[s.id] >= 15
  )
  const bothLow = sections.filter(
    (s) => myResults.sectionScores[s.id] <= 10 && partnerResults.sectionScores[s.id] <= 10
  )
  const biggestDiff = [...sections].sort(
    (a, b) => comparison.sectionDifferences[b.id] - comparison.sectionDifferences[a.id]
  )[0]
  const focus = bothLow[0] ?? (comparison.sectionDifferences[biggestDiff.id] >= 5 ? biggestDiff : undefined)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-5 rounded-2xl border border-rose-100 bg-white/80 p-4"
    >
      <div className="text-center text-[10px] tracking-[0.25em] text-rose-300">
        先记住好的，再补一门课
      </div>

      {bothHigh.length > 0 && (
        <div className="mt-3">
          <div className="text-xs font-medium text-rose-500">你们共同发光的地方</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {bothHigh.map((s) => (
              <span
                key={s.id}
                className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-700"
              >
                {s.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {focus && (
        <div className="mt-4 rounded-xl bg-amber-50 p-3">
          <div className="text-xs font-medium text-amber-700">
            可以一起补的一课 · {focus.name}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-amber-900">
            {LESSON_ACTIONS[focus.id]}
          </p>
        </div>
      )}

      <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-400">
        分数不是判决书，是你们下次好好说话的起点。
      </p>
    </motion.div>
  )
}
