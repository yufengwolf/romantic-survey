import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  FullReportPanel,
  TipCard,
  CoupleSummaryCard,
  ActionCards,
  HistoryDeltaCard,
  PageDecor,
} from '@/components/results'
import { FitHeight } from '@/components/ui'
import {
  NicknameBar,
  RevealMoment,
  HeroShareCard,
  HighlightCards,
  DiffHighlight,
  PosterPreviewModal,
  POSTER_THEMES,
  shouldPlayReveal,
  useCopyText,
} from '@/components/results/share'
import { useResultsStore, useSurveyStore, useConnectionStore, useHistoryStore } from '@/store'
import { buildStory, buildShareText, SHARE_BRAND } from '@/services/story'
import { buildHistorySummary, snapshotFingerprint } from '@/services/history'
import { buildActionCards } from '@/services/actions'

export default function ResultsPage() {
  const navigate = useNavigate()

  const resultsA = useResultsStore((s) => s.resultsA)
  const resultsB = useResultsStore((s) => s.resultsB)
  const names = useResultsStore((s) => s.names)
  const themeId = useResultsStore((s) => s.theme)
  const setTheme = useResultsStore((s) => s.setTheme)
  const getComparison = useResultsStore((s) => s.getComparison)
  const resetResults = useResultsStore((s) => s.reset)
  const fullReset = useSurveyStore((s) => s.fullReset)
  const resetConnection = useConnectionStore((s) => s.reset)
  const snapshots = useHistoryStore((s) => s.snapshots)
  const recordSnapshot = useHistoryStore((s) => s.recordSnapshot)
  const toggleAction = useHistoryStore((s) => s.toggleAction)

  const comparison = getComparison()

  // 历史/行动卡：用纯指纹定位当前快照，写入放在 effect 里避免渲染期 setState
  const fingerprint =
    resultsA && resultsB ? snapshotFingerprint(resultsA, resultsB) : ''
  const currentSnapshot = snapshots.find((s) => s.id === fingerprint)
  const historySummary = buildHistorySummary(snapshots)
  const actionCards = comparison ? buildActionCards(comparison) : []

  // 派生故事包（纯展示层计算，不影响评分数据）
  const story = useMemo(
    () => (comparison ? buildStory(comparison, names) : null),
    [comparison, names]
  )
  const theme = POSTER_THEMES[themeId]

  const [revealDone, setRevealDone] = useState(() =>
    story ? !shouldPlayReveal(story) : true
  )
  const [posterOpen, setPosterOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const { copied, copy } = useCopyText()

  // 横滑分页
  const trackRef = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)

  const handleScroll = () => {
    const el = trackRef.current
    if (!el) return
    setPage(Math.round(el.scrollLeft / el.clientWidth))
  }

  const scrollToPage = (i: number) => {
    const el = trackRef.current
    if (!el) return
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  // 如果没有结果，重定向
  useEffect(() => {
    if (!resultsA || !resultsB) {
      navigate('/mode')
    }
  }, [resultsA, resultsB, navigate])

  // 双人结果齐全时记录快照（同答案去重）。
  // 刻意不依赖 names：昵称输入是高频操作，不应每次按键都写历史快照。
  // 海报/分享上的昵称由 resultsStore 实时提供，历史里的旧昵称不影响展示。
  useEffect(() => {
    if (resultsA && resultsB) {
      recordSnapshot(names, resultsA, resultsB)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultsA, resultsB, recordSnapshot])

  if (!comparison || !resultsA || !resultsB || !story) {
    return null
  }

  const handleRestart = () => {
    fullReset()
    resetResults()
    resetConnection()
    navigate('/')
  }

  const handleCopy = () => {
    copy(buildShareText(story, SHARE_BRAND))
  }

  const handleToggleTheme = () => {
    setTheme(themeId === 'cream' ? 'starry' : 'cream')
  }

  // 一页一个主题：每页内容精简、字号正常、铺满宽度，不再靠整体缩放硬塞进一屏。
  // 无历史时 6 页，有历史时 7 页（多一页「和上次比」）。
  const pages: { key: string; node: ReactNode }[] = [
    {
      // 第 1 页：类型 + 默契大数字 + 五维条（冲击页，单独成页，字号最大）
      key: 'hero',
      node: <HeroShareCard story={story} theme={theme} />,
    },
    {
      // 第 2 页：共同发光点 + 补一课 + 昵称（先肯定再给方法，顺手填名字）
      key: 'summary',
      node: (
        <div className="space-y-4">
          <CoupleSummaryCard comparison={comparison} />
          <NicknameBar theme={theme} />
        </div>
      ),
    },
    {
      // 第 3 页：高光时刻
      key: 'highlight',
      node: <HighlightCards story={story} theme={theme} />,
    },
    {
      // 第 4 页：认知差异 / 讨论话题
      key: 'diff',
      node: (
        <DiffHighlight
          comparison={comparison}
          theme={theme}
          names={names}
          onOpenReport={() => setReportOpen(true)}
        />
      ),
    },
  ]

  // 复测过才显示「和上次比」独立一页
  if (historySummary) {
    pages.push({
      key: 'history',
      node: <HistoryDeltaCard summary={historySummary} />,
    })
  }

  // 行动卡单独一页：一次只聚焦一件小事，字号正常不压缩
  if (currentSnapshot) {
    pages.push({
      key: 'action',
      node: (
        <ActionCards
          cards={actionCards}
          snapshotId={currentSnapshot.id}
          done={currentSnapshot.actionDone}
          onToggle={toggleAction}
          theme={theme}
        />
      ),
    })
  }

  // 最后一页：分享与操作
  pages.push({
    key: 'share',
    node: (
      <div>
        <div className="text-center mb-4">
          <div className={`text-xs tracking-[0.3em] ${theme.page.subtext}`}>
            把这份结果带走
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full max-w-[280px] rounded-2xl p-5 text-center shadow-lg"
          style={{ background: theme.bg, border: `1px solid ${theme.panelBorder}` }}
        >
          <div className="text-xs" style={{ color: theme.watermark }}>
            {story.date}
          </div>
          <div className="mt-2 text-sm font-medium" style={{ color: theme.textSecondary }}>
            {names.a} <span style={{ color: theme.accent }}>♥</span> {names.b}
          </div>
          <div className="mt-3 text-2xl font-extrabold" style={{ color: theme.accent }}>
            {story.type.name}
          </div>
          <div className="mt-3 flex items-baseline justify-center gap-1">
            <span
              className="text-4xl font-extrabold leading-none tabular-nums"
              style={{ color: theme.textPrimary }}
            >
              {story.telepathy.percent}
            </span>
            <span className="text-base" style={{ color: theme.textSecondary }}>
              % 默契
            </span>
          </div>
          <div className="mt-3 text-xs" style={{ color: theme.textSecondary }}>
            「{story.type.tagline}」
          </div>
        </motion.div>

        <p className={`text-center text-sm mt-5 mb-4 ${theme.page.subtext}`}>
          生成完整海报，或复制文案直接发
        </p>

        <div className="space-y-3 w-full">
          {/* 生成海报 + 复制文案 并列 */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setPosterOpen(true)}
              className={`h-14 rounded-2xl font-semibold text-white ${theme.page.primaryBtn}`}
            >
              生成海报
            </button>
            <button
              onClick={handleCopy}
              className={`h-14 rounded-2xl font-medium ${theme.page.card} ${theme.page.cardBorder} ${theme.page.text}`}
            >
              {copied ? '已复制 ✓' : '复制文案'}
            </button>
          </div>
          <button
            onClick={() => setReportOpen(true)}
            className={`w-full h-12 rounded-2xl font-medium ${theme.page.card} ${theme.page.cardBorder} ${theme.page.text}`}
          >
            📋 查看完整对比报告
          </button>
          <button
            onClick={handleRestart}
            className={`w-full h-12 rounded-2xl font-medium ${theme.page.card} ${theme.page.cardBorder} ${theme.page.text}`}
          >
            重新开始
          </button>
          <TipCard />
        </div>
      </div>
    ),
  })

  const PAGE_COUNT = pages.length

  return (
    <div className={`h-full overflow-hidden ${theme.page.bg} flex flex-col`}>
      {/* 揭晓动画（同一结果只播一次） */}
      <AnimatePresence>
        {!revealDone && (
          <RevealMoment
            story={story}
            theme={theme}
            onDone={() => setRevealDone(true)}
          />
        )}
      </AnimatePresence>

      {/* 顶栏：长昵称截断，保证分享/主题按钮不被挤压变形 */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-5 pt-4">
        <h1 className={`flex-1 min-w-0 truncate font-semibold ${theme.page.text}`}>
          {names.a || 'A'} ♥ {names.b || 'B'}
        </h1>
        <div className="flex items-center gap-1 mr-10 shrink-0">
          <button
            onClick={() => setPosterOpen(true)}
            className={`h-9 px-3 rounded-full text-xs font-medium flex items-center gap-1.5 ${theme.page.primaryBtn}`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342a3 3 0 100-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 9.316a3 3 0 105.368 2.09 3 3 0 00-5.368-2.09zm0-9.316a3 3 0 105.368-2.09 3 3 0 00-5.368 2.09z" />
            </svg>
            分享
          </button>
          <button
            onClick={handleToggleTheme}
            className={`w-10 h-10 flex items-center justify-center text-base ${theme.page.subtext}`}
            aria-label="切换主题"
          >
            🎨
          </button>
        </div>
      </div>

      {/* 横滑分页轨道：一页一个主题，字号正常、内容铺满，不靠缩放硬塞 */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 flex overflow-x-auto snap-x snap-mandatory no-scrollbar overscroll-x-contain"
      >
        {pages.map((p) => (
          <section
            key={p.key}
            className="relative w-full shrink-0 snap-center h-full px-5 py-3"
          >
            <PageDecor theme={theme} />
            <div className="relative z-10 h-full">
              <FitHeight className="h-full">{p.node}</FitHeight>
            </div>
          </section>
        ))}
      </div>

      {/* 底部页码指示 */}
      <div className="shrink-0 flex items-center justify-center gap-2 py-4">
        {Array.from({ length: PAGE_COUNT }).map((_, i) => (
          <button
            key={i}
            onClick={() => scrollToPage(i)}
            aria-label={`第 ${i + 1} 页`}
            className="h-2 rounded-full transition-all"
            style={{
              width: page === i ? 20 : 8,
              background:
                page === i ? theme.accent : theme.id === 'starry' ? 'rgba(236,232,255,0.25)' : 'rgba(225,29,72,0.15)',
            }}
          />
        ))}
        {page < PAGE_COUNT - 1 && (
          <motion.span
            animate={{ x: [0, 6, 0] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className={`ml-3 text-xs ${theme.page.subtext}`}
          >
            左滑继续 →
          </motion.span>
        )}
      </div>

      {/* 完整报告全屏抽屉 */}
      <FullReportPanel
        comparison={comparison}
        resultsA={resultsA}
        resultsB={resultsB}
        names={names}
        open={reportOpen}
        onClose={() => setReportOpen(false)}
      />

      {/* 海报预览 */}
      <PosterPreviewModal
        open={posterOpen}
        onClose={() => setPosterOpen(false)}
        story={story}
        theme={theme}
        brand={SHARE_BRAND}
      />
    </div>
  )
}
