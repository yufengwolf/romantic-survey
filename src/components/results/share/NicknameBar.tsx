import { useResultsStore } from '@/store'
import type { PosterTheme } from './PosterThemeTokens'

interface NicknameBarProps {
  theme: PosterTheme
}

// 结果页顶部就地填写双方昵称（持久化到 resultsStore）
export function NicknameBar({ theme }: NicknameBarProps) {
  const names = useResultsStore((s) => s.names)
  const setNames = useResultsStore((s) => s.setNames)

  const inputCls = `flex-1 min-w-0 h-11 px-3 rounded-xl text-sm outline-none transition-colors ${
    theme.id === 'starry'
      ? 'bg-white/10 text-indigo-50 placeholder:text-indigo-300/60 focus:bg-white/15'
      : 'bg-rose-50 text-rose-950 placeholder:text-rose-300 focus:bg-rose-100/70'
  }`

  return (
    <div className={`${theme.page.card} ${theme.page.cardBorder} ${theme.page.cardShadow} rounded-2xl p-4`}>
      <div className={`text-xs mb-2 ${theme.page.subtext}`}>
        改成你们的名字，海报上会用到
      </div>
      <div className="flex items-center gap-3">
        <input
          className={inputCls}
          value={names.a}
          maxLength={8}
          autoComplete="off"
          placeholder="你的昵称"
          onChange={(e) => setNames({ ...names, a: e.target.value })}
        />
        <span className={theme.id === 'starry' ? 'text-amber-400' : 'text-rose-400'}>
          ♥
        </span>
        <input
          className={inputCls}
          value={names.b}
          maxLength={8}
          autoComplete="off"
          placeholder="TA 的昵称"
          onChange={(e) => setNames({ ...names, b: e.target.value })}
        />
      </div>
    </div>
  )
}
