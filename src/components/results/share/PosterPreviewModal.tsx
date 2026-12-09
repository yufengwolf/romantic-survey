import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type { StoryBundle, ShareBranding } from '@/services/story'
import type { PosterTheme } from './PosterThemeTokens'
import { SharePoster } from './SharePoster'
import { usePosterExport } from './usePosterExport'

interface PosterPreviewModalProps {
  open: boolean
  onClose: () => void
  story: StoryBundle
  theme: PosterTheme
  brand: ShareBranding
}

/**
 * 海报预览弹窗：打开即渲染真实海报节点并生成 PNG，
 * 展示所见即所得的成品图（可长按保存），提供分享/下载按钮
 */
export function PosterPreviewModal({
  open,
  onClose,
  story,
  theme,
  brand,
}: PosterPreviewModalProps) {
  const posterRef = useRef<HTMLDivElement>(null)
  const { dataUrl, busy, error, render, save } = usePosterExport(posterRef)

  useEffect(() => {
    if (open) {
      // 等离屏节点完成布局后再截图
      const t = setTimeout(() => render(), 80)
      return () => clearTimeout(t)
    }
  }, [open, render])

  if (!open) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm flex flex-col items-center"
      >
        {/* 离屏真实海报节点（导出源，不能用 display:none） */}
        <div
          style={{
            position: 'fixed',
            left: -10000,
            top: 0,
            pointerEvents: 'none',
          }}
          aria-hidden
        >
          <div ref={posterRef}>
            <SharePoster story={story} theme={theme} brand={brand} />
          </div>
        </div>

        {/* 预览：整张海报完整可见（按 3:4 自适应高度） */}
        <div className="w-full rounded-2xl overflow-hidden bg-black/30 flex items-center justify-center aspect-[3/4] max-h-[62dvh]">
          {busy && (
            <span className="text-white/80 text-sm">海报生成中…</span>
          )}
          {!busy && dataUrl && (
            <img
              src={dataUrl}
              alt="测评海报预览"
              className="w-full h-full object-contain"
              style={{ display: busy ? 'none' : 'block' }}
            />
          )}
          {!busy && !dataUrl && (
            <span className="text-white/80 text-sm px-6 text-center">
              {error ?? '生成失败，请重试'}
            </span>
          )}
        </div>

        {/* 操作 */}
        <div className="mt-4 w-full grid grid-cols-2 gap-3">
          <button
            onClick={save}
            disabled={!dataUrl}
            className="h-12 rounded-2xl bg-white text-slate-900 font-medium disabled:opacity-50"
          >
            分享 / 保存图片
          </button>
          <button
            onClick={onClose}
            className="h-12 rounded-2xl bg-white/15 text-white font-medium"
          >
            返回
          </button>
        </div>
        <p className="mt-3 text-xs text-white/60 text-center">
          手机上可长按上方图片直接保存到相册
        </p>
      </motion.div>
    </motion.div>
  )
}
