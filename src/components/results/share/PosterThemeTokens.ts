import type { PosterThemeId } from '@/store/resultsStore'

// 海报设计 token（纯 JS 对象，海报树 100% inline style，不依赖 Tailwind 类/CSS 变量）
export interface PosterTheme {
  id: PosterThemeId
  bg: string            // 海报背景
  panelBg: string       // 卡片面板底色
  panelBorder: string   // 卡片描边
  textPrimary: string
  textSecondary: string
  accent: string        // 主强调色（昵称A/类型名）
  accentB: string       // 副强调色（昵称B）
  accentSoft: string    // 强调色浅底
  radarA: string
  radarB: string
  radarGrid: string
  chipBg: string
  chipText: string
  divider: string
  qrColor: string
  qrBg: string
  watermark: string
  panelShadow: string   // 海报内卡片投影（inline）
  // 页面主视觉同步用的 Tailwind 类映射
  page: {
    bg: string
    card: string
    cardBorder: string
    cardShadow: string
    text: string
    subtext: string
    chip: string
    primaryBtn: string
  }
}

export const POSTER_THEMES: Record<PosterThemeId, PosterTheme> = {
  cream: {
    id: 'cream',
    bg: 'linear-gradient(160deg, #FFF6F0 0%, #FDE7EC 60%, #FBE0E6 100%)',
    panelBg: 'rgba(255, 255, 255, 0.72)',
    panelBorder: 'rgba(224, 138, 157, 0.28)',
    textPrimary: '#5C4033',
    textSecondary: '#9C7B6B',
    accent: '#D9718C',
    accentB: '#6C8EE4',
    accentSoft: '#FDEDF1',
    radarA: '#D9718C',
    radarB: '#6C8EE4',
    radarGrid: 'rgba(92, 64, 51, 0.12)',
    chipBg: '#FDEDF1',
    chipText: '#C2607A',
    divider: 'rgba(224, 138, 157, 0.25)',
    qrColor: '#5C4033',
    qrBg: '#FFFFFF',
    watermark: 'rgba(92, 64, 51, 0.40)',
    panelShadow: '0 18px 44px -20px rgba(190, 24, 93, 0.35)',
    page: {
      bg: 'bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100',
      card: 'bg-white/85 backdrop-blur-sm',
      cardBorder: 'border border-rose-100',
      cardShadow: 'shadow-[0_18px_40px_-22px_rgba(190,24,93,0.45)]',
      text: 'text-rose-950',
      subtext: 'text-rose-400',
      chip: 'bg-rose-100 text-rose-600',
      primaryBtn:
        'bg-gradient-to-r from-rose-400 to-pink-400 text-white hover:from-rose-500 hover:to-pink-500',
    },
  },
  starry: {
    id: 'starry',
    bg: 'linear-gradient(160deg, #0D1026 0%, #1A1638 55%, #241B45 100%)',
    panelBg: 'rgba(255, 255, 255, 0.06)',
    panelBorder: 'rgba(201, 168, 106, 0.30)',
    textPrimary: '#ECE8FF',
    textSecondary: '#9E97C9',
    accent: '#C9A86A',
    accentB: '#8B7FE8',
    accentSoft: 'rgba(201, 168, 106, 0.16)',
    radarA: '#C9A86A',
    radarB: '#8B7FE8',
    radarGrid: 'rgba(236, 232, 255, 0.14)',
    chipBg: 'rgba(255, 255, 255, 0.08)',
    chipText: '#D8D2F5',
    divider: 'rgba(236, 232, 255, 0.14)',
    qrColor: '#ECE8FF',
    qrBg: '#161230',
    watermark: 'rgba(236, 232, 255, 0.40)',
    panelShadow: '0 20px 50px -24px rgba(0, 0, 0, 0.85)',
    page: {
      bg: 'bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-950',
      card: 'bg-white/5 backdrop-blur-sm',
      cardBorder: 'border border-white/10',
      cardShadow: 'shadow-[0_18px_44px_-20px_rgba(0,0,0,0.85)]',
      text: 'text-indigo-50',
      subtext: 'text-indigo-300',
      chip: 'bg-amber-400/15 text-amber-300',
      primaryBtn:
        'bg-gradient-to-r from-amber-500 to-violet-500 text-white hover:from-amber-400 hover:to-violet-400',
    },
  },
}
